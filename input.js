const readline = require("node:readline");
const Decimal = require("decimal.js");

const { parseDate } = require("./helpers");

const createInput = () => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const input = rl[Symbol.asyncIterator]();

  return { rl, input };
};

const readAnswer = async (input, message) => {
  console.log(message);

  const answer = await input.next();

  if (answer.done) {
    throw new Error("Missing user input");
  }

  return answer.value.trim();
};

const readRate = async (input, message) => {
  while (true) {
    const value = await readAnswer(input, message);

    if (value === "") {
      console.log("Invalid value. Please try again.");
      continue;
    }

    try {
      const rate = new Decimal(value);

      if (rate.isFinite() && rate.gte(0)) {
        return rate;
      }
    } catch {
      // Invalid decimal value
    }

    console.log("Invalid value. Please try again.");
  }
};

const readDate = async (input, message) => {
  while (true) {
    const value = await readAnswer(input, message);

    const date = parseDate(value);

    if (date !== null) {
      return date;
    }

    console.log("Invalid date. Please try again.");
  }
};

const readDateRange = async (input) => {
  const startDate = await readDate(input, "Enter Start Date:");

  while (true) {
    const endDate = await readDate(input, "Enter End Date:");

    if (endDate >= startDate) {
      return { startDate, endDate };
    }

    console.log("End Date cannot be before Start Date.");
  }
};

module.exports = {
  createInput,
  readAnswer,
  readRate,
  readDate,
  readDateRange,
};
