/**
 * Type descriptions cache
 */
let typeDescriptionsCache: Map<string, string> | null = null;

/**
 * Parse CSV line (simple parser for this specific format)
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

/**
 * Load and cache type descriptions from CSV
 */
async function loadTypeDescriptions(): Promise<Map<string, string>> {
  if (typeDescriptionsCache) {
    return typeDescriptionsCache;
  }

  try {
    const response = await fetch("/data/otypes_nodes.csv");
    if (!response.ok) {
      console.warn("Could not load type descriptions CSV");
      return new Map();
    }

    const csv = await response.text();
    const lines = csv.split("\n");
    const map = new Map<string, string>();

    // Skip header row
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const parts = parseCSVLine(line);
      const id = parts[0];
      const description = parts[3]; // Description is in column index 3

      if (id && description) {
        map.set(id, description);
      }
    }

    typeDescriptionsCache = map;
    return map;
  } catch (error) {
    console.error("Error loading type descriptions:", error);
    return new Map();
  }
}

/**
 * Get human-readable type description
 */
export async function getTypeDescription(typeId: string): Promise<string> {
  if (!typeId) return "";

  const descriptions = await loadTypeDescriptions();
  return descriptions.get(typeId) || typeId;
}
