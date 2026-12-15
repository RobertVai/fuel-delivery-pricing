const fs = require("node:fs");

const { PRICING_RULES } = require("./config");

const { validateShipments } = require("./validation");

const {
  prepareShipments,
  calculateShipments,
  createCustomPricingRules,
} = require("./calculations");

const { createInput, readRate, readDateRange } = require("./input");

const { calculateBonus1, calculateBonus2 } = require("./bonuses");

const {
  writePricingCsv,
  writeErrorsCsv,
  writeBonus1Csv,
  writeBonus2Csv,
} = require("./csv");

const readJsonFile = (fileName) => {
  const content = fs.readFileSync(fileName, "utf8");
  const data = JSON.parse(content);

  if (!Array.isArray(data)) {
    throw new Error(`${fileName} must contain an array`);
  }

  return data;
};

const main = async () => {
  const shipments = readJsonFile("shipments.json");

  const { validShipments, errors } = validateShipments(shipments);

  const preparedShipments = prepareShipments(validShipments);

  console.log("Valid shipments:", validShipments.length);
  console.log("Invalid shipments:", errors.length);

  writeErrorsCsv(errors);

  // TASK 1

  const task1Results = calculateShipments(preparedShipments, PRICING_RULES);

  writePricingCsv("task1.csv", task1Results);

  console.log("Task 1 completed.");

  const { rl, input } = createInput();

  try {
    // TASK 2

    const customVatRate = await readRate(
      input,
      "Enter custom VAT rate for Private clients (%):",
    );

    const customExciseRate = await readRate(
      input,
      "Enter custom Excise rate for Gasoline:",
    );

    const customPricingRules = createCustomPricingRules(
      customVatRate,
      customExciseRate,
    );

    const task2Results = calculateShipments(
      preparedShipments,
      customPricingRules,
    );

    writePricingCsv("task2.csv", task2Results);

    console.log("Task 2 completed.");

    // BONUS 1

    const { startDate, endDate } = await readDateRange(input);

    const bonus1Result = calculateBonus1(task2Results, startDate, endDate);

    writeBonus1Csv(bonus1Result);

    console.log("Bonus 1 completed.");
  } finally {
    rl.close();
  }

  // BONUS 2

  const payments = readJsonFile("payments.json");

  const bonus2Results = calculateBonus2(task1Results, payments);

  writeBonus2Csv(bonus2Results);

  console.log("Bonus 2 completed.");
  console.log("All results saved to output folder.");
};

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
