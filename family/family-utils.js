const trim = (value) => (value == null ? "" : String(value).trim());

const parseOfferValues = (value) => {
  const trimmed = trim(value);
  if (!trimmed) return [];

  return trimmed
    .split(/\r?\n/)
    .map((line) => trim(line).replace(/^-\s*/, ""))
    .filter(Boolean);
};

const parseOffers = (offerText, offerInfo) => {
  const texts = parseOfferValues(offerText);
  const infos = parseOfferValues(offerInfo);
  const count = Math.max(texts.length, infos.length);

  if (count === 0) {
    return [{ text: "", info: "" }];
  }

  return Array.from({ length: count }, (_, i) => ({
    text: texts[i] ?? "",
    info: infos[i] ?? "",
  }));
};

const familyKey = (sku) =>
  sku.length > 4 ? sku.slice(0, 2) + sku.slice(4) : sku;

const isDefaultSku = (row) => row.defaultSku.toLowerCase() === "x";

const buildEntries = (rows) => {
  const groups = new Map();

  for (const row of rows) {
    if (!row.sku) continue;

    const key = familyKey(row.sku);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }

  return [...groups.values()].map((group) => {
    const defaultRow = group.find(isDefaultSku) ?? group[0];

    return {
      skus: group.map((row) => row.sku).filter(Boolean),
      defaultSku: isDefaultSku(defaultRow) ? defaultRow.sku : "",
      highlight: defaultRow.highlight || "",
      offers: parseOffers(defaultRow.offerText, defaultRow.offerInfo),
    };
  });
};

const parseSimpleColumn = (lines) => {
  const result = lines.map((line) => trim(line));

  while (result.length > 0 && result[result.length - 1] === "") {
    result.pop();
  }

  return result;
};

const parseOfferColumn = (lines, expectedCount) => {
  const rows = [];
  let current = [];

  for (const line of lines.map((value) => trim(value))) {
    if (line === "") {
      if (current.length > 0) {
        rows.push(current.join("\n"));
        current = [];
      }

      continue;
    }

    current.push(line);
  }

  if (current.length > 0) {
    rows.push(current.join("\n"));
  }

  if (rows.length < expectedCount) {
    while (rows.length < expectedCount) {
      rows.push("");
    }
  }

  if (rows.length !== expectedCount) {
    throw new Error(
      `Expected ${expectedCount} offer rows, found ${rows.length}. Add a blank line between each Excel row when pasting offerText/offerInfo columns.`,
    );
  }

  return rows;
};

module.exports = {
  trim,
  buildEntries,
  parseSimpleColumn,
  parseOfferColumn,
};
