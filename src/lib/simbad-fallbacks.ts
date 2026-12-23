// Display text used when SIMBAD returns no value for a field.
export const NO_SIMBAD_DATA = "No data available on SIMBAD";
export const NO_SIMBAD_TYPE = "No type data available on SIMBAD";

// Type id used when SIMBAD returns no object type.
export const UNKNOWN_TYPE_ID = "unknown";

// Placeholders saved in index.json before the wording change.
const LEGACY_FALLBACK_TEXT = new Map<string, string>([
  ["Unknown", NO_SIMBAD_DATA],
  ["Unknown Type", NO_SIMBAD_TYPE],
]);

/**
 * Maps old placeholder text in stored SIMBAD data to the current wording.
 * Images keep their apiData from upload time, so this runs when it is read.
 */
export function withCurrentFallbackText<T>(data: T): T {
  if (!data) return data;
  return JSON.parse(JSON.stringify(data), (key, value) => {
    if (typeof value !== "string") return value;
    if (key === "short" && value === "UNK") return "";
    return LEGACY_FALLBACK_TEXT.get(value) ?? value;
  });
}
