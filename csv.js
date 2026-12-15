const fs = require("node:fs");
const path = require("node:path");

const { AUTHOR_NAME } = require("./config");

const OUTPUT_DIRECTORY = "output";

const escapeCsvValue = (value) => {
  const text = String(value);

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
};

const writeCsv = (fileName, headers, rows) => {
  fs.mkdirSync(OUTPUT_DIRECTORY, {
    recursive: true,
  });

  const content = [
    AUTHOR_NAME,
    headers.join(","),
    ...rows.map((row) => row.map(escapeCsvValue).join(",")),
  ].join("\n");

  const filePath = path.join(OUTPUT_DIRECTORY, fileName);

  fs.writeFileSync(filePath, content + "\n", "utf8");
};

const writePricingCsv = (fileName, shipments) => {
  const headers = [
    "ShipmentID",
    "NetFuelPrice",
    "LogisticsCost",
    "TotalTax",
    "GrandTotal",
  ];

  const rows = shipments.map((shipment) => [
    shipment.id,
    shipment.netPrice.toFixed(2),
    shipment.deliveryPrice.toFixed(2),
    shipment.totalTax.toFixed(2),
    shipment.grandTotal.toFixed(2),
  ]);

  writeCsv(fileName, headers, rows);
};

const writeErrorsCsv = (errors) => {
  const headers = ["ShipmentID", "ErrorCode"];

  const rows = errors.map((error) => [error.id, error.errorCode]);

  writeCsv("errors.csv", headers, rows);
};

const writeBonus1Csv = (result) => {
  const headers = ["ShipmentCount", "MostExpensiveID", "TotalVAT"];

  const rows = [
    [result.shipmentCount, result.mostExpensiveId, result.totalVat.toFixed(2)],
  ];

  writeCsv("bonus1.csv", headers, rows);
};

const writeBonus2Csv = (shipments) => {
  const headers = ["ShipmentID", "DueDate", "DaysLate", "LateInterest"];

  const rows = shipments.map((shipment) => [
    shipment.id,
    shipment.dueDate,
    shipment.daysLate,
    shipment.lateInterest.toFixed(2),
  ]);

  writeCsv("bonus2.csv", headers, rows);
};

module.exports = {
  writeCsv,
  writePricingCsv,
  writeErrorsCsv,
  writeBonus1Csv,
  writeBonus2Csv,
};
