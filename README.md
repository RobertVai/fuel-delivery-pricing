# Fuel Delivery Pricing Task

A Node.js application for validating fuel shipments, calculating delivery prices, taxes and late payment interest, and exporting results to CSV files.

## Requirements

- Node.js 22 or compatible version
- npm

## Installation

```bash
npm install
```

## Running the application

```bash
npm start
```

The application reads `shipments.json` and `payments.json` from the current working directory.

## Implemented tasks

- Task 1 — Standard fuel delivery pricing
- Task 2 — Custom VAT and gasoline excise rates
- Bonus 1 — Shipment statistics within a date range
- Bonus 2 — Late payment interest calculation

## User input

The application requests the following values:

1. Custom VAT rate for private clients (%)
2. Custom excise rate for gasoline
3. Start date
4. End date

Invalid values are rejected and requested again.

## Date handling

Dates are parsed using Day.js with the CustomParseFormat plugin and strict validation.

Supported formats:

- YYYY-MM-DD
- DD/MM/YYYY

Valid dates are normalized to YYYY-MM-DD before comparison and calculation.

## Monetary calculations

Decimal.js is used for monetary calculations to avoid native JavaScript floating-point arithmetic errors.

Monetary calculation stages are rounded to two decimal places using ROUND_HALF_UP. Intermediate discount amounts and daily interest amounts are not rounded separately.

## Data validation

Invalid shipments are excluded from calculations and written to errors.csv.

Duplicate shipment IDs are detected using a Set. The first occurrence of an ID is registered even if the corresponding shipment is invalid.

Fuel and client types are normalized by removing surrounding spaces and converting text to uppercase.

## Output files

The application creates the output directory automatically and generates:

- task1.csv
- task2.csv
- errors.csv
- bonus1.csv
- bonus2.csv

## AI Usage

ChatGPT was used to assist with CSV file generation, discuss implementation approaches, review my decisions, and verify calculation results. It also helped with code refactoring to improve readability and code structure. The main area where I relied on AI assistance was the implementation of Bonus Task 2. Additionally, AI was used to identify potential edge cases and generate this README file.

## Author

Robert Vaitechovskij