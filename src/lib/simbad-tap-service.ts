import type { CelestialObject } from "./types";
import { NO_SIMBAD_DATA, NO_SIMBAD_TYPE, UNKNOWN_TYPE_ID } from "./simbad-fallbacks";

// Tried in order. CDS is last because it has been offline during its incident.
const SIMBAD_TAP_URLS = [
  "https://simbad.cfa.harvard.edu/simbad/sim-tap/sync",
  "https://simbad.idia.ac.za/simbad/sim-tap/sync",
  "https://simbad.cds.unistra.fr/simbad/sim-tap/sync",
];

/**
 * Converts decimal degrees to hours:minutes:seconds format for RA
 */
function decimalToDMS(decimal: number, isRA: boolean = false): string {
  const absValue = Math.abs(decimal);

  if (isRA) {
    const hours = Math.floor(absValue / 15);
    const minutes = Math.floor((absValue / 15 - hours) * 60);
    const seconds = (((absValue / 15 - hours) * 60 - minutes) * 60).toFixed(2);
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${seconds}`;
  } else {
    const sign = decimal < 0 ? "-" : "+";
    const degrees = Math.floor(absValue);
    const arcminutes = Math.floor((absValue - degrees) * 60);
    const arcseconds = (((absValue - degrees) * 60 - arcminutes) * 60).toFixed(2);
    return `${sign}${String(degrees).padStart(2, "0")}:${String(arcminutes).padStart(2, "0")}:${arcseconds}`;
  }
}

/**
 * Parses a SIMBAD TAP result row into a CelestialObject
 * Handles both array (from TAP service) and object (from other sources) formats
 */
function parseSimbadResult(row: any, metadata?: any[]): CelestialObject {
  let getValue = (key: string) => {
    if (typeof row === "object" && !Array.isArray(row)) {
      return row[key] || null;
    }
    return null;
  };

  // If row is an array and metadata is provided, map by column index
  if (Array.isArray(row) && metadata) {
    const indexMap = new Map();
    metadata.forEach((col, idx) => {
      indexMap.set(col.name.toLowerCase(), idx);
    });
    getValue = (key: string) => {
      const idx = indexMap.get(key.toLowerCase());
      return idx !== undefined ? row[idx] : null;
    };
  }

  const oid = getValue("oid") || getValue("OID") || getValue("oidref") || UNKNOWN_TYPE_ID;
  const ra = getValue("ra") || getValue("RA");
  const dec = getValue("dec") || getValue("DEC");
  const mainId = getValue("main_id") || getValue("MAIN_ID") || NO_SIMBAD_DATA;
  const otype = getValue("otype") || getValue("OTYPE") || UNKNOWN_TYPE_ID;
  const otypeTxt = getValue("otype_txt") || getValue("OTYPE_TXT") || NO_SIMBAD_TYPE;
  const otherNamesStr = getValue("other_names") || getValue("OTHER_NAMES") || "";
  const otherNames = otherNamesStr
    ? otherNamesStr
        .toString()
        .split("|")
        .map((n: string) => n.trim())
        .filter((n: string) => n)
    : [];
  const parallax = getValue("plx_value") || getValue("PLX_VALUE");
  const radialVelocity = getValue("rvz_radvel") || getValue("RVZ_RADVEL");
  const majorAxis = getValue("galdim_majaxis") || getValue("GALDIM_MAJAXIS");
  const minorAxis = getValue("galdim_minaxis") || getValue("GALDIM_MINAXIS");
  const positionAngle = getValue("galdim_angle") || getValue("GALDIM_ANGLE");
  const morphologyType = getValue("morph_type") || getValue("MORPH_TYPE");

  const raNum = ra ? parseFloat(ra) : null;
  const decNum = dec ? parseFloat(dec) : null;

  const raString = raNum !== null ? decimalToDMS(raNum, true) : NO_SIMBAD_DATA;
  const decString = decNum !== null ? decimalToDMS(decNum, false) : NO_SIMBAD_DATA;

  const celestialObject: CelestialObject = {
    id: mainId,
    oid: oid,
    name: mainId,
    type: {
      id: otype,
      name: otypeTxt,
    },
    subType: {
      id: otype,
    },
    crossIdentification: [
      { name: mainId, catalogId: null },
      ...otherNames.map((nameStr: string) => ({ name: nameStr, catalogId: null })),
    ],
    otherNames: otherNames,
    position: {
      equatorial: {
        rightAscension: {
          hours: "",
          string: raString,
          decimal: raNum || undefined,
        },
        declination: {
          degrees: "",
          string: decString,
          decimal: decNum || undefined,
        },
      },
      constellation: {
        id: UNKNOWN_TYPE_ID,
        short: "",
        name: NO_SIMBAD_DATA,
      },
    },
  };

  if (parallax !== null || radialVelocity !== null || morphologyType) {
    const parallelValue = parallax ? parseFloat(parallax) : null;
    const radVelValue = radialVelocity ? parseFloat(radialVelocity) : null;

    celestialObject.physicalProperties = {
      parallax:
        parallelValue !== null
          ? { value: parallelValue, unit: "mas" }
          : { value: null, unit: "mas" },
      radialVelocity:
        radVelValue !== null
          ? { value: radVelValue, unit: "km/s" }
          : { value: null, unit: "km/s" },
      morphologyType: morphologyType ? morphologyType.toString() : undefined,
    };
  }

  const majorAxisNum = majorAxis ? parseFloat(majorAxis) : undefined;
  const minorAxisNum = minorAxis ? parseFloat(minorAxis) : undefined;
  const posAngleNum = positionAngle ? parseFloat(positionAngle) : undefined;

  if (majorAxisNum || minorAxisNum || posAngleNum) {
    celestialObject.angularDimensions = {
      majorAxis: majorAxisNum,
      minorAxis: minorAxisNum,
      positionAngle: posAngleNum,
    };
  }

  return celestialObject;
}

/**
 * Gets the correct spacing for a catalog identifier
 * Catalog spacing standards:
 * - IC, LDN: 1 space (IC 443, LDN 56)
 * - LBN: 3 spaces (LBN   123)
 * - SH2: 2 spaces (SH  2-35)
 * - All others: 2 spaces (M  31, NGC  224, Caldwell  1, etc.)
 */
function getCorrectSpacing(prefix: string): number {
  const upper = prefix.toUpperCase();
  if (upper === "IC" || upper === "LDN") {
    return 1;
  } else if (upper === "LBN") {
    return 3;
  } else if (upper === "SH") {
    return 2;
  }
  // All others default to 2 spaces
  return 2;
}

/**
 * Generates the correctly spaced identifier for Simbad lookup
 */
function getCorrectIdentifier(name: string): string {
  const match = name.match(/^([A-Za-z]+)\s*([\d\-]+)$/i);
  if (!match) {
    return name; // Can't parse, return as-is
  }

  const [, prefix, identifier] = match;
  const spaces = getCorrectSpacing(prefix);
  return `${prefix.toUpperCase()}${" ".repeat(spaces)}${identifier}`;
}

/**
 * Generates common variations to try if exact match fails
 */
function generateVariations(name: string): string[] {
  const variations: Set<string> = new Set();

  // Original
  variations.add(name);

  // Try the correctly spaced version
  const correct = getCorrectIdentifier(name);
  if (correct !== name) {
    variations.add(correct);
  }

  // Try some common variations (no space, 1 space, 2 spaces)
  const match = name.match(/^([A-Za-z]+)\s*([\d\-]+)$/i);
  if (match) {
    const [, prefix, identifier] = match;
    const upper = prefix.toUpperCase();
    variations.add(`${upper}${identifier}`);
    variations.add(`${upper} ${identifier}`);
    variations.add(`${upper}  ${identifier}`);
  }

  return Array.from(variations);
}

/**
 * Sends an ADQL query to the first SIMBAD TAP mirror that responds successfully
 */
async function postTapQuery(adqlQuery: string): Promise<Response | null> {
  for (const url of SIMBAD_TAP_URLS) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "TerraAstra/1.0",
        },
        body: new URLSearchParams({
          request: "doQuery",
          lang: "adql",
          format: "json",
          query: adqlQuery,
        }).toString(),
        signal: AbortSignal.timeout(15000),
      });

      console.log(`[TAP] ${url} response status: ${response.status}`);

      if (response.ok) {
        return response;
      }

      const errorText = await response.text();
      console.warn(`[TAP] HTTP ${response.status}: ${errorText.substring(0, 150)}`);
    } catch (error) {
      console.warn(`[TAP] Request to ${url} failed:`, error);
    }
  }

  return null;
}

/**
 * Queries Simbad TAP service using ADQL
 * Searches the ident table for exact identifier matches
 */
async function querySimbadTAP(objectName: string): Promise<CelestialObject | null> {
  // Get correctly spaced identifier and variations
  const correctIdentifier = getCorrectIdentifier(objectName);
  let queries = generateVariations(correctIdentifier);

  // Add Caldwell variations if applicable
  if (objectName.toLowerCase().includes("caldwell") || objectName.toLowerCase().match(/^c\s*\d+/i)) {
    const caldwellMatch = objectName.match(/c\s*(\d+)/i);
    if (caldwellMatch) {
      const caldNum = caldwellMatch[1];
      queries.push(`Caldwell  ${caldNum}`);
      queries.push(`C  ${caldNum}`);
    }
  }

  console.log(`[TAP] Query variations for "${objectName}":`, queries);

  for (const query of queries) {
    try {
      console.log(`[TAP] Trying ident.id = '${query}'`);

      // Search ident table with exact identifier match
      // Note: Column names in ADQL are case-insensitive but lowercase in JSON response
      const escapedQuery = query.replace(/'/g, "''");
      const adqlQuery = `SELECT b.OID, b.RA, b.DEC, b.MAIN_ID, b.OTYPE, b.OTYPE_TXT, b.PLX_VALUE, b.RVZ_RADVEL, b.GALDIM_MAJAXIS, b.GALDIM_MINAXIS, b.GALDIM_ANGLE, b.MORPH_TYPE FROM basic AS b JOIN ident AS i ON b.OID = i.oidref WHERE i.id = '${escapedQuery}'`;

      console.log(`[TAP] ADQL Query: ${adqlQuery.substring(0, 150)}...`);

      const response = await postTapQuery(adqlQuery);
      if (!response) {
        continue;
      }

      const data = await response.json();
      console.log(`[TAP] Response metadata:`, data.metadata);
      console.log(`[TAP] Response data rows:`, data.data ? data.data.length : 0);

      // TAP service returns data as arrays, not objects
      if (data.data && data.data.length > 0) {
        console.log(`[TAP] Found ${data.data.length} result(s) for: ${query}`);
        return parseSimbadResult(data.data[0], data.metadata);
      } else if (data.results && data.results.length > 0) {
        // Fallback for different response format
        console.log(`[TAP] Found ${data.results.length} result(s) for: ${query}`);
        return parseSimbadResult(data.results[0]);
      } else {
        console.log(`[TAP] No results for: ${query}`);
      }
    } catch (error) {
      console.error(`[TAP] Error:`, error);
    }
  }

  console.log(`[TAP] All variations exhausted`);
  return null;
}

/**
 * Fetches object information from Simbad TAP service
 */
export async function fetchObjectInfoFromSimbadTAP(
  objectName: string
): Promise<CelestialObject | null> {
  try {
    console.log("[TAP] ========== STARTING SIMBAD TAP LOOKUP ==========");
    console.log(`[TAP] Looking for: ${objectName}`);

    const result = await querySimbadTAP(objectName);

    if (!result) {
      console.log("[TAP] ========== TAP LOOKUP COMPLETE (FAILED) ==========");
      return null;
    }

    console.log("[TAP] ========== TAP LOOKUP COMPLETE (SUCCESS) ==========");
    return result;
  } catch (error) {
    console.error(`[TAP] Exception:`, error);
    console.log("[TAP] ========== TAP LOOKUP COMPLETE (ERROR) ==========");
    return null;
  }
}
