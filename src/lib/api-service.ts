import type { CelestialObject } from "./types";
import { NO_SIMBAD_DATA, NO_SIMBAD_TYPE, UNKNOWN_TYPE_ID } from "./simbad-fallbacks";
import { fetchObjectInfoFromSimbadTAP } from "./simbad-tap-service";
import { getCachedObject, cacheObject } from "./cache-service";

const CATALOG_URL = "/data/object-catalog.json";

function getAuthHeader(): string {
  const API_ID = process.env.API_ID;
  const API_SECRET = process.env.API_SECRET;

  if (!API_ID || !API_SECRET) {
    throw new Error(
      "Astronomy API credentials not set. Please set API_ID and API_SECRET environment variables in .env",
    );
  }

  const credentials = btoa(`${API_ID}:${API_SECRET}`);
  return `Basic ${credentials}`;
}

async function loadCatalog(): Promise<Record<string, CelestialObject>> {
  try {
    const response = await fetch(CATALOG_URL);
    if (!response.ok) {
      console.warn("Could not load object catalog");
      return {};
    }
    return await response.json();
  } catch (error) {
    console.warn("Error loading catalog:", error);
    return {};
  }
}

async function fetchFromCatalog(
  objectName: string,
): Promise<CelestialObject | null> {
  try {
    console.log("Checking local catalog for:", objectName);
    const catalog = await loadCatalog();

    if (catalog[objectName]) {
      console.log("Found in catalog:", objectName);
      return catalog[objectName];
    }

    const normalized = objectName.toUpperCase().replace(/[\s-]/g, "");
    for (const [key, value] of Object.entries(catalog)) {
      if (key.toUpperCase().replace(/[\s-]/g, "") === normalized) {
        console.log("Found in catalog (normalized):", objectName);
        return value;
      }
    }

    console.log("Not found in local catalog:", objectName);
    return null;
  } catch (error) {
    console.error("Error checking catalog:", error);
    return null;
  }
}

async function fetchFromSIMBAD(
  objectName: string,
): Promise<CelestialObject | null> {
  try {
    console.log("Attempting SIMBAD REST lookup for:", objectName);

    // Use SIMBAD REST endpoint
    const url = `https://simbad.cds.unistra.fr/simbad/sim-id?Ident=${encodeURIComponent(objectName)}&output=json&all=on`;
    console.log("SIMBAD URL:", url);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "User-Agent": "TerraAstra/1.0",
      },
    });

    if (!response.ok) {
      console.error(`SIMBAD error: ${response.status}`);
      return null;
    }

    const text = await response.text();
    console.log("SIMBAD response preview:", text.substring(0, 200));

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.warn("SIMBAD REST response is not JSON - likely HTML error page");
      return null;
    }

    // Handle JSON response
    if (!data.result || !data.result.main_id) {
      console.warn(`No results from SIMBAD for "${objectName}"`);
      return null;
    }

    const result = data.result;
    const coo = result.coo || {};

    const objectData: CelestialObject = {
      id: result.main_id,
      oid: result.main_id,
      name: result.main_id,
      type: {
        id: result.otype || UNKNOWN_TYPE_ID,
        name: result.otype_txt || NO_SIMBAD_TYPE,
      },
      subType: {
        id: result.otype || UNKNOWN_TYPE_ID,
      },
      crossIdentification: result.id
        ? result.id.map((id: any) => ({ name: id, catalogId: null }))
        : [],
      otherNames: result.id ? result.id : [],
      position: {
        equatorial: {
          rightAscension: {
            hours: "",
            string: coo.ra || NO_SIMBAD_DATA,
          },
          declination: {
            degrees: "",
            string: coo.dec || NO_SIMBAD_DATA,
          },
        },
        constellation: {
          id: coo.constellation || UNKNOWN_TYPE_ID,
          short: coo.constellation
            ? coo.constellation.substring(0, 3).toUpperCase()
            : "",
          name: coo.constellation || NO_SIMBAD_DATA,
        },
      },
    };

    console.log("Successfully fetched from SIMBAD REST:", objectName);
    return objectData;
  } catch (error) {
    console.error(`Failed to fetch from SIMBAD REST for "${objectName}":`, error);
    return null;
  }
}

function createMinimalObject(objectName: string): CelestialObject {
  return {
    id: objectName,
    oid: objectName,
    name: objectName,
    type: { id: UNKNOWN_TYPE_ID, name: NO_SIMBAD_TYPE },
    subType: { id: UNKNOWN_TYPE_ID },
    crossIdentification: [{ name: objectName, catalogId: null }],
    otherNames: [],
    position: {
      equatorial: {
        rightAscension: { hours: "", string: NO_SIMBAD_DATA },
        declination: { degrees: "", string: NO_SIMBAD_DATA },
      },
      constellation: { id: UNKNOWN_TYPE_ID, short: "", name: NO_SIMBAD_DATA },
    },
  };
}

export async function fetchObjectInfo(
  objectName: string,
): Promise<CelestialObject | null> {
  try {
    console.log("Fetching object info:", objectName);

    // 🚀 PRIMARY: Check cache first
    console.log("Checking cache...");
    let cached = await getCachedObject(objectName);
    if (cached) {
      return cached;
    }

    // Primary source: Simbad TAP service
    console.log("Attempting Simbad TAP lookup...");
    let result = await fetchObjectInfoFromSimbadTAP(objectName);
    if (result) {
      // 🚀 Cache the result
      await cacheObject(objectName, result);
      return result;
    }

    // Fallback 1: Check local catalog
    console.log("Attempting local catalog lookup...");
    result = await fetchFromCatalog(objectName);
    if (result) {
      // 🚀 Cache the result
      await cacheObject(objectName, result);
      return result;
    }

    // Fallback 2: Try SIMBAD REST API (legacy)
    console.log("Attempting SIMBAD REST lookup...");
    result = await fetchFromSIMBAD(objectName);
    if (result) {
      // 🚀 Cache the result
      await cacheObject(objectName, result);
      return result;
    }

    // Last resort: Return minimal object with just the name
    console.warn(
      `Could not find "${objectName}" in any source. Returning minimal object.`,
    );
    return createMinimalObject(objectName);
  } catch (error) {
    console.error(`Failed to fetch info for "${objectName}":`, error);

    // On error, still try fallbacks
    let result = await fetchFromCatalog(objectName);
    if (result) {
      return result;
    }

    result = await fetchFromSIMBAD(objectName);
    if (result) {
      return result;
    }

    return createMinimalObject(objectName);
  }
}

export async function searchCelestialObjects(
  query: string,
): Promise<CelestialObject[]> {
  try {
    console.log("Searching for celestial objects:", query);

    // For now, attempt to fetch single object
    // In the future, this could be expanded to query multiple objects
    const result = await fetchObjectInfo(query);
    if (result) {
      return [result];
    }

    return [];
  } catch (error) {
    console.error("Failed to search objects:", error);
    return [];
  }
}

export interface MoonPhaseData {
  phase: {
    angle: number;
    fraction: number;
    stage: number;
    name: string;
  };
  coordinates: {
    rightAscension: {
      hours: number;
      minutes: number;
      seconds: number;
      string: string;
    };
    declination: {
      degrees: number;
      arcminutes: number;
      arcseconds: number;
      string: string;
    };
  };
  distance: {
    km: number;
    miles: number;
  };
  illumination: number;
  observer: {
    location: {
      longitude: number;
      latitude: number;
    };
    date: string;
  };
}

export async function fetchMoonPhase(
  latitude: number,
  longitude: number,
  date: string,
): Promise<MoonPhaseData | null> {
  try {
    console.log("Fetching moon phase data:", { latitude, longitude, date });
    const authHeader = getAuthHeader();

    const response = await fetch("https://api.astronomyapi.com/api/v2/studio/moon-phase", {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
        "User-Agent": "TerraAstra/1.0",
      },
      body: JSON.stringify({
        observer: {
          latitude,
          longitude,
          date,
        },
        view: {
          type: "portrait-simple",
          orientation: "north-up",
        },
        style: {
          moonStyle: "default",
          backgroundStyle: "stars",
          backgroundColor: "#000000",
          headingColor: "#ffffff",
          textColor: "#ffffff",
        },
        format: "svg",
      }),
    });

    console.log("Response status:", response.status);
    const data = await response.json();
    console.log("Moon phase response:", JSON.stringify(data, null, 2));

    if (!response.ok) {
      console.error(`Astronomy API error: ${response.status}`);
      console.error("Error response:", data);
      return null;
    }

    console.log("Successfully fetched moon phase data");
    return data;
  } catch (error) {
    console.error("Failed to fetch moon phase:", error);
    return null;
  }
}
