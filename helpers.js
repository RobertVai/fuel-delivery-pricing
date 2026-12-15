const dayjs = require("dayjs");
const Decimal = require("decimal.js");
const customParseFormat = require("dayjs/plugin/customParseFormat");

const { DATE_FORMATS } = require("./config");

dayjs.extend(customParseFormat);

Decimal.set({ precision: 1000 });

const normalizeText = (value) => {
  return typeof value === "string" ? value.trim().toUpperCase() : "";
};

const isInvalidObject = (value) => {
  return value === null || typeof value !== "object" || Array.isArray(value);
};

const parseDate = (value) => {
  if (typeof value !== "string") {
    return null;
  }

  const parsedDate = dayjs(value, DATE_FORMATS, true);

  return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : null;
};

const isValidNumber = (value) => {
  return typeof value === "number" && Number.isFinite(value);
};

const roundMoney = (value) => {
  return value.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
};

module.exports = {
  normalizeText,
  isInvalidObject,
  parseDate,
  isValidNumber,
  roundMoney,
};
