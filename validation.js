const { REQUIRED_FIELDS, FUEL_TYPES, CLIENT_TYPES } = require("./config");

const {
  normalizeText,
  isInvalidObject,
  parseDate,
  isValidNumber,
} = require("./helpers");

const validateMissingFields = (shipment) => {
  if (isInvalidObject(shipment)) {
    return "MISSING_FIELD";
  }

  for (const field of REQUIRED_FIELDS) {
    if (shipment[field] == null) {
      return "MISSING_FIELD";
    }
  }

  return null;
};

const validateFuelType = (shipment) => {
  if (FUEL_TYPES.includes(normalizeText(shipment.type))) {
    return null;
  }

  return "UNKNOWN_TYPE";
};

const validateClientType = (shipment) => {
  if (CLIENT_TYPES.includes(normalizeText(shipment.client))) {
    return null;
  }

  return "UNKNOWN_CLIENT";
};

const validateDate = (shipment) => {
  if (parseDate(shipment.date) === null) {
    return "INVALID_DATE";
  }

  return null;
};

const validateNumericValues = (shipment) => {
  const { volume, distance, basePrice } = shipment;

  if (
    !isValidNumber(volume) ||
    volume <= 0 ||
    !isValidNumber(distance) ||
    distance < 0 ||
    !isValidNumber(basePrice) ||
    basePrice < 0
  ) {
    return "INVALID_VALUE";
  }

  return null;
};

const validateDuplicateId = (shipment, seenIds) => {
  const { id } = shipment;

  if (id == null) {
    return null;
  }

  if (seenIds.has(id)) {
    return "DUPLICATE_ID";
  }

  seenIds.add(id);

  return null;
};

const validateShipment = (shipment, seenIds) => {
  if (isInvalidObject(shipment)) {
    return "MISSING_FIELD";
  }

  const duplicateError = validateDuplicateId(shipment, seenIds);

  if (duplicateError !== null) {
    return duplicateError;
  }

  const missingError = validateMissingFields(shipment);

  if (missingError !== null) {
    return missingError;
  }

  const fuelError = validateFuelType(shipment);

  if (fuelError !== null) {
    return fuelError;
  }

  const clientError = validateClientType(shipment);

  if (clientError !== null) {
    return clientError;
  }

  const dateError = validateDate(shipment);

  if (dateError !== null) {
    return dateError;
  }

  const numericError = validateNumericValues(shipment);

  if (numericError !== null) {
    return numericError;
  }

  return null;
};

const validateShipments = (shipments) => {
  const validShipments = [];
  const errors = [];
  const seenIds = new Set();

  for (const shipment of shipments) {
    const errorCode = validateShipment(shipment, seenIds);

    if (errorCode !== null) {
      errors.push({
        id: shipment?.id ?? "",
        errorCode,
      });

      continue;
    }

    validShipments.push(shipment);
  }

  return { validShipments, errors };
};

module.exports = {
  validateMissingFields,
  validateFuelType,
  validateClientType,
  validateDate,
  validateNumericValues,
  validateDuplicateId,
  validateShipment,
  validateShipments,
};
