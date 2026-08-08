const fs = require("fs");
const {
  trim,
  buildEntries,
  parseSimpleColumn,
  parseOfferColumn,
} = require("./family-utils");

const content = fs.readFileSync("my_test.txt", "utf8");

const sections = content.split(/\r?\n---\r?\n/);

if (sections.length !== 5) {
  throw new Error(
    `Expected 5 column sections separated by ---, found ${sections.length}`,
  );
}

const [
  skuSection,
  defaultSkuSection,
  highlightSection,
  offerTextSection,
  offerInfoSection,
] = sections;

const skuLines = parseSimpleColumn(skuSection.split(/\r?\n/));
const defaultSkuLines = parseSimpleColumn(defaultSkuSection.split(/\r?\n/));
const highlightLines = parseSimpleColumn(highlightSection.split(/\r?\n/));
const offerTextLines = parseOfferColumn(
  offerTextSection.split(/\r?\n/),
  skuLines.length,
);
const offerInfoLines = parseOfferColumn(
  offerInfoSection.split(/\r?\n/),
  skuLines.length,
);

if (defaultSkuLines.length !== skuLines.length) {
  throw new Error(
    `defaultSku rows (${defaultSkuLines.length}) do not match sku rows (${skuLines.length})`,
  );
}

if (highlightLines.length !== skuLines.length) {
  throw new Error(
    `highlight rows (${highlightLines.length}) do not match sku rows (${skuLines.length})`,
  );
}

const rows = [];

for (let i = 0; i < skuLines.length; i++) {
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

const entries = buildEntries(rows);

const output = entries
  .map((entry) => JSON.stringify(entry, null, 4))
  .join(",\n");

fs.writeFileSync("output.txt", output);

console.log(`Generated ${entries.length} entries`);
