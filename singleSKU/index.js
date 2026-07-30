const fs = require("fs");
const XLSX = require("xlsx");

const workbook = XLSX.readFile("2.xlsx");
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

const trim = (value) => (value == null ? "" : String(value).trim());

const rows = rawRows.filter((row) =>
  Object.values(row).some((cell) => trim(cell) !== ""),
);

const output = rows
  .map((row) => {
    const sku = trim(row.sku);
    const defaultSku = trim(row.defaultSku);
    const highlight = trim(row.highlight);
    const offerText = trim(row.offerText);
    const offerInfo = trim(row.offerInfo);

    return JSON.stringify(
      {
        skus: sku ? [sku] : [],
        defaultSku: defaultSku || "",
        highlight: highlight || "",
        offers: [
          {
            text: offerText || "",
            info: offerInfo || "",
          },
        ],
      },
      null,
      4,
    );
  })
  .join(",\n");

fs.writeFileSync("output.txt", output);

console.log(`Generated ${rows.length} entries`);
