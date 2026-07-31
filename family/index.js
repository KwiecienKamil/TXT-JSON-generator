const fs = require("fs");
const XLSX = require("xlsx");

const workbook = XLSX.readFile("Book2_test.xlsx");
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

const trim = (value) => (value == null ? "" : String(value).trim());

const rows = rawRows
  .map((row) => ({
    sku: trim(row.sku),
    defaultSku: trim(row.defaultSku),
    highlight: trim(row.highlight),
    offerText: trim(row.offerText),
    offerInfo: trim(row.offerInfo),
  }))
  .filter((row) => Object.values(row).some((cell) => cell !== ""));

const familyKey = (sku) =>
  sku.length > 4 ? sku.slice(0, 2) + sku.slice(4) : sku;

const groups = new Map();
for (const row of rows) {
  if (!row.sku) continue;

  const key = familyKey(row.sku);
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(row);
}

const isDefaultSku = (row) => row.defaultSku.toLowerCase() === "x";

const toEntry = (group) => {
  const defaultRow = group.find(isDefaultSku) ?? group[0];

  return {
    skus: group.map((row) => row.sku).filter(Boolean),
    defaultSku: isDefaultSku(defaultRow) ? defaultRow.sku : "",
    highlight: defaultRow.highlight || "",
    offers: [
      {
        text: defaultRow.offerText || "",
        info: defaultRow.offerInfo || "",
      },
    ],
  };
};

const entries = [...groups.values()].map(toEntry);

const output = entries
  .map((entry) => JSON.stringify(entry, null, 4))
  .join(",\n");

fs.writeFileSync("output.txt", output);

console.log(`Generated ${entries.length} entries`);
