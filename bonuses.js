const dayjs = require("dayjs");
const Decimal = require("decimal.js");

const { PAYMENT_RULES } = require("./config");

const { parseDate, isInvalidObject, roundMoney } = require("./helpers");

// BONUS 1

const getShipmentsByDate = (shipments, startDate, endDate) => {
  return shipments.filter((shipment) => {
    return shipment.date >= startDate && shipment.date <= endDate;
  });
};

const getMostExpensiveShipment = (shipments) => {
  if (shipments.length === 0) {
    return null;
  }

  return shipments.reduce((max, shipment) => {
    return shipment.grandTotal.gt(max.grandTotal) ? shipment : max;
  });
};

const calculateTotalVat = (shipments) => {
  return shipments.reduce((total, shipment) => {
    return total.plus(shipment.vatPrice);
  }, new Decimal(0));
};

const calculateBonus1 = (shipments, startDate, endDate) => {
  const filteredShipments = getShipmentsByDate(shipments, startDate, endDate);

  const mostExpensive = getMostExpensiveShipment(filteredShipments);

  const totalVat = calculateTotalVat(filteredShipments);

  return {
    shipmentCount: filteredShipments.length,
    mostExpensiveId: mostExpensive?.id ?? "N/A",
    totalVat: roundMoney(totalVat),
  };
};

// BONUS 2

const preparePayments = (payments, shipments) => {
  const validIds = new Set(shipments.map((shipment) => shipment.id));

  const preparedPayments = new Map();

  for (const payment of payments) {
    if (isInvalidObject(payment)) {
      continue;
    }

    if (!validIds.has(payment.id)) {
      continue;
    }

    if (preparedPayments.has(payment.id)) {
      continue;
    }

    const paidDate = parseDate(payment.paidDate);

    if (paidDate === null) {
      continue;
    }

    preparedPayments.set(payment.id, paidDate);
  }

  return preparedPayments;
};

const getDueDate = (shipmentDate) => {
  return dayjs(shipmentDate)
    .add(PAYMENT_RULES.paymentTerm, "day")
    .format("YYYY-MM-DD");
};

const getLateDays = (dueDate, endDate) => {
  const lateDays = dayjs(endDate).diff(dayjs(dueDate), "day");

  return Math.max(0, lateDays);
};

const countInclusiveDays = (startDate, endDate) => {
  if (endDate < startDate) {
    return 0;
  }

  return dayjs(endDate).diff(dayjs(startDate), "day") + 1;
};

const getInterestPeriods = (dueDate, endDate) => {
  const firstLateDate = dayjs(dueDate).add(1, "day").format("YYYY-MM-DD");

  const changeDate = PAYMENT_RULES.interestChangeDate;

  const dayBeforeChange = dayjs(changeDate)
    .subtract(1, "day")
    .format("YYYY-MM-DD");

  const oldPeriodEnd = endDate < dayBeforeChange ? endDate : dayBeforeChange;

  const newPeriodStart =
    firstLateDate > changeDate ? firstLateDate : changeDate;

  const daysBeforeChange = countInclusiveDays(firstLateDate, oldPeriodEnd);

  const daysAfterChange = countInclusiveDays(newPeriodStart, endDate);

  return {
    daysBeforeChange,
    daysAfterChange,
  };
};

const calculateLateInterest = (grandTotal, dueDate, endDate) => {
  if (endDate <= dueDate) {
    return new Decimal(0);
  }

  const { daysBeforeChange, daysAfterChange } = getInterestPeriods(
    dueDate,
    endDate,
  );

  const interestBeforeChange = grandTotal
    .mul(PAYMENT_RULES.interestBeforeChange)
    .mul(daysBeforeChange);

  const interestAfterChange = grandTotal
    .mul(PAYMENT_RULES.interestAfterChange)
    .mul(daysAfterChange);

  const lateInterest = interestBeforeChange
    .plus(interestAfterChange)
    .div(PAYMENT_RULES.daysInYear);

  return roundMoney(lateInterest);
};

const calculateBonus2 = (shipments, payments) => {
  const preparedPayments = preparePayments(payments, shipments);

  return shipments.map((shipment) => {
    const dueDate = getDueDate(shipment.date);

    const endDate =
      preparedPayments.get(shipment.id) ?? PAYMENT_RULES.reportDate;

    const daysLate = getLateDays(dueDate, endDate);

    const lateInterest = calculateLateInterest(
      shipment.grandTotal,
      dueDate,
      endDate,
    );

    return {
      id: shipment.id,
      dueDate,
      daysLate,
      lateInterest,
    };
  });
};

module.exports = {
  getShipmentsByDate,
  getMostExpensiveShipment,
  calculateTotalVat,
  calculateBonus1,
  preparePayments,
  getDueDate,
  getLateDays,
  countInclusiveDays,
  getInterestPeriods,
  calculateLateInterest,
  calculateBonus2,
};
