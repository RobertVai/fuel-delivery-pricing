const REQUIRED_FIELDS = [
  "id",
  "type",
  "client",
  "date",
  "volume",
  "distance",
  "basePrice",
];

const FUEL_TYPES = ["GASOLINE", "DIESEL", "LPG"];

const CLIENT_TYPES = ["PRIVATE", "EXEMPT"];

const DATE_FORMATS = ["YYYY-MM-DD", "DD/MM/YYYY"];

const PRICING_RULES = {
  mediumThreshold: 5000,
  highThreshold: 20000,
  mediumDiscount: "0.05",
  highDiscount: "0.10",

  distanceCost: "1.80",
  smallLoad: 1000,
  smallLoadFee: "150.00",

  excise: {
    GASOLINE: "0.47",
    DIESEL: "0.33",
    LPG: "0.18",
  },

  vat: {
    EXEMPT: "0",
    beforeChange: "0.21",
    afterChange: "0.23",
    changeDate: "2024-01-01",
  },
};

const PAYMENT_RULES = {
  paymentTerm: 30,
  reportDate: "2024-07-20",
  interestChangeDate: "2024-07-01",
  interestBeforeChange: "0.12",
  interestAfterChange: "0.09",
  daysInYear: 365,
};

const AUTHOR_NAME = "Robert_Vaitechovskij";

module.exports = {
  REQUIRED_FIELDS,
  FUEL_TYPES,
  CLIENT_TYPES,
  DATE_FORMATS,
  PRICING_RULES,
  PAYMENT_RULES,
  AUTHOR_NAME,
};
