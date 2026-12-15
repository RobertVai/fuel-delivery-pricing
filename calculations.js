const Decimal = require("decimal.js");

const { PRICING_RULES } = require("./config");

const { normalizeText, parseDate, roundMoney } = require("./helpers");

const prepareShipments = (shipments) => {
  return shipments.map((shipment) => ({
    ...shipment,
    type: normalizeText(shipment.type),
    client: normalizeText(shipment.client),
    date: parseDate(shipment.date),
    volume: new Decimal(shipment.volume),
    distance: new Decimal(shipment.distance),
    basePrice: new Decimal(shipment.basePrice),
  }));
};

const getDiscount = (shipment, pricingRules) => {
  if (shipment.volume.gt(pricingRules.highThreshold)) {
    return pricingRules.highDiscount;
  }

  if (shipment.volume.gt(pricingRules.mediumThreshold)) {
    return pricingRules.mediumDiscount;
  }

  return "0";
};

const calculateNetPrice = (shipment, pricingRules) => {
  const discount = getDiscount(shipment, pricingRules);

  const discountMultiplier = new Decimal(1).minus(discount);

  const netPrice = shipment.volume
    .mul(shipment.basePrice)
    .mul(discountMultiplier);

  return roundMoney(netPrice);
};

const getDeliveryPrice = (shipment, pricingRules) => {
  const smallLoad = shipment.volume.lt(pricingRules.smallLoad)
    ? pricingRules.smallLoadFee
    : "0";

  const deliveryPrice = shipment.distance
    .mul(pricingRules.distanceCost)
    .plus(smallLoad);

  return roundMoney(deliveryPrice);
};

const getExcise = (shipment, pricingRules) => {
  const exciseRate = pricingRules.excise[shipment.type];

  const excisePrice = shipment.volume.mul(exciseRate);

  return roundMoney(excisePrice);
};

const getVatRate = (shipment, pricingRules) => {
  if (shipment.client === "EXEMPT") {
    return pricingRules.vat.EXEMPT;
  }

  if (shipment.date < pricingRules.vat.changeDate) {
    return pricingRules.vat.beforeChange;
  }

  return pricingRules.vat.afterChange;
};

const getVatPrice = (netPrice, deliveryPrice, excisePrice, vatRate) => {
  const vatPrice = netPrice.plus(deliveryPrice).plus(excisePrice).mul(vatRate);

  return roundMoney(vatPrice);
};

const getTotalTax = (excisePrice, vatPrice) => {
  const totalTax = excisePrice.plus(vatPrice);

  return roundMoney(totalTax);
};

const getGrandTotal = (netPrice, deliveryPrice, totalTax) => {
  const grandTotal = netPrice.plus(deliveryPrice).plus(totalTax);

  return roundMoney(grandTotal);
};

const calculateShipment = (shipment, pricingRules) => {
  const netPrice = calculateNetPrice(shipment, pricingRules);
  const deliveryPrice = getDeliveryPrice(shipment, pricingRules);
  const excisePrice = getExcise(shipment, pricingRules);
  const vatRate = getVatRate(shipment, pricingRules);

  const vatPrice = getVatPrice(netPrice, deliveryPrice, excisePrice, vatRate);

  const totalTax = getTotalTax(excisePrice, vatPrice);

  const grandTotal = getGrandTotal(netPrice, deliveryPrice, totalTax);

  return {
    id: shipment.id,
    date: shipment.date,
    netPrice,
    deliveryPrice,
    excisePrice,
    vatPrice,
    totalTax,
    grandTotal,
  };
};

const calculateShipments = (shipments, pricingRules) => {
  return shipments.map((shipment) => calculateShipment(shipment, pricingRules));
};

const createCustomPricingRules = (customVatRate, customExciseRate) => {
  const vatRate = customVatRate.div(100).toString();

  return {
    ...PRICING_RULES,

    excise: {
      ...PRICING_RULES.excise,
      GASOLINE: customExciseRate.toString(),
    },

    vat: {
      ...PRICING_RULES.vat,
      beforeChange: vatRate,
      afterChange: vatRate,
    },
  };
};

module.exports = {
  prepareShipments,
  getDiscount,
  calculateNetPrice,
  getDeliveryPrice,
  getExcise,
  getVatRate,
  getVatPrice,
  getTotalTax,
  getGrandTotal,
  calculateShipment,
  calculateShipments,
  createCustomPricingRules,
};
