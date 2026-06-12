const fs = require('fs');

const content = fs.readFileSync('2.txt', 'utf8');

const rows = content
  .split(/\r?\n/)
  .map(line => line.trim())
  .filter(Boolean);

const output = rows
  .map(line => {
    const [sku, defaultSku, highlight, offerText, offerInfo] = line.split('|');

    return JSON.stringify(
      {
        skus: sku ? [sku.trim()] : [],
        defaultSku: defaultSku ? defaultSku.trim() : "",
        highlight: highlight ? highlight.trim() : "",
        offers: [
          {
            text: offerText ? offerText.trim() : "",
            info: offerInfo ? offerInfo.trim() : ""
          }
        ]
      },
      null,
      4
    );
  })
  .join(',\n');

fs.writeFileSync('output.txt', output);

console.log(`Generated ${rows.length} entries`);