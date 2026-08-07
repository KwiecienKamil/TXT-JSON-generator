const fs = require("fs");

const content = fs.readFileSync("Book2_test.txt", "utf8");

const trim = (value) => (value == null ? "" : String(value).trim());

const parseSection = (text) => text.split(/\r?\n/).map((line) => trim(line));

const sections = content.split(/\r?\n---\r?\n/).map(parseSection);

if (sections.length !== 5) {
  throw new Error(
    `Expected 5 column sections separated by ---, found ${sections.length}`,
  );
}

const [skuLines, defaultSkuLines, highlightLines, offerTextLines, offerInfoLines] =
  sections;

const rowCount = Math.max(
  skuLines.length,
  defaultSkuLines.length,
  highlightLines.length,
  offerTextLines.length,
  offerInfoLines.length,
);

const rows = [];

for (let i = 0; i < rowCount; i++) {
  const row = {
    sku: skuLines[i] ?? "",
    defaultSku: defaultSkuLines[i] ?? "",
    highlight: highlightLines[i] ?? "",
    offerText: offerTextLines[i] ?? "",
    offerInfo: offerInfoLines[i] ?? "",
  };

  if (Object.values(row).some((cell) => cell !== "")) {
    rows.push(row);
  }
}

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
