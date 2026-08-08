const fs = require("fs");
const XLSX = require("xlsx");
const { trim, buildEntries } = require("./family-utils");

const workbook = XLSX.readFile("Book2_test.xlsx");
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

const rows = rawRows
  .map((row) => ({
    sku: trim(row.sku),
    defaultSku: trim(row.defaultSku),
    highlight: trim(row.highlight),
    offerText: trim(row.offerText),
    offerInfo: trim(row.offerInfo),
  }))
  .filter((row) => Object.values(row).some((cell) => cell !== ""));

const entries = buildEntries(rows);

const output = entries
  .map((entry) => JSON.stringify(entry, null, 4))
  .join(",\n");

fs.writeFileSync("output.txt", output);

console.log(`Generated ${entries.length} entries`);
