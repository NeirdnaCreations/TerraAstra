import type { CelestialObject } from "./types";

const ASTRONOMY_API = "https://api.astronomyapi.com/api/v2";
const CATALOG_URL = "/data/object-catalog.json";

function getAuthHeader(): string {
  const API_ID = import.meta.env.API_ID;
  const API_SECRET = import.meta.env.API_SECRET;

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
    console.log("Attempting SIMBAD lookup for:", objectName);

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
      console.warn("SIMBAD response is not JSON, trying text parsing");

      // Extract using regex from HTML/text response
      const nameMatch = text.match(/main_id[^>]*?[>:]\s*([^<\n]+)/i);
      const typeMatch = text.match(/otype_txt[^>]*?[>:]\s*([^<\n]+)/i);
      const raMatch = text.match(/ra[^>]*?[>:]\s*([^<\n]+)/i);
      const decMatch = text.match(/dec[^>]*?[>:]\s*([^<\n]+)/i);

      if (nameMatch && raMatch && decMatch) {
        const objectData: CelestialObject = {
          id: nameMatch[1].trim(),
          name: nameMatch[1].trim(),
          type: {
            id: typeMatch ? typeMatch[1].trim() : "unknown",
            name: typeMatch ? typeMatch[1].trim() : "Unknown Type",
          },
          subType: {
            id: typeMatch ? typeMatch[1].trim() : "unknown",
          },
          crossIdentification: [{ name: objectName, catalogId: null }],
          position: {
            equatorial: {
              rightAscension: { hours: "", string: raMatch[1].trim() },
              declination: { degrees: "", string: decMatch[1].trim() },
            },
            constellation: { id: "unknown", short: "UNK", name: "Unknown" },
          },
        };
        console.log("Successfully parsed SIMBAD text response:", objectName);
        return objectData;
      }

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
      name: result.main_id,
      type: {
        id: result.otype || "unknown",
        name: result.otype_txt || "Unknown Type",
      },
      subType: {
        id: result.otype || "unknown",
      },
      crossIdentification: result.id
        ? result.id.map((id: any) => ({ name: id, catalogId: null }))
        : [],
      position: {
        equatorial: {
          rightAscension: {
            hours: "",
            string: coo.ra || "Unknown",
          },
          declination: {
            degrees: "",
            string: coo.dec || "Unknown",
          },
        },
        constellation: {
          id: coo.constellation || "unknown",
          short: coo.constellation
            ? coo.constellation.substring(0, 3).toUpperCase()
            : "UNK",
          name: coo.constellation || "Unknown",
        },
      },
    };

    console.log("Successfully fetched from SIMBAD:", objectName);
    return objectData;
  } catch (error) {
    console.error(`Failed to fetch from SIMBAD for "${objectName}":`, error);
    return null;
  }
}

function createMinimalObject(objectName: string): CelestialObject {
  return {
    id: objectName,
    name: objectName,
    type: { id: "unknown", name: "Unknown Type" },
    subType: { id: "unknown" },
    crossIdentification: [{ name: objectName, catalogId: null }],
    position: {
      equatorial: {
        rightAscension: { hours: "", string: "Unknown" },
        declination: { degrees: "", string: "Unknown" },
      },
      constellation: { id: "unknown", short: "UNK", name: "Unknown" },
    },
  };
}

export async function fetchObjectInfo(
  objectName: string,
): Promise<CelestialObject | null> {
  try {
    console.log("Fetching from Astronomy API:", objectName);
    const authHeader = getAuthHeader();

    const params = new URLSearchParams({
      term: objectName,
      match_type: "fuzzy",
    });

    const url = `${ASTRONOMY_API}/search?${params.toString()}`;
    console.log("Request URL:", url);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: authHeader,
        "User-Agent": "TerraAstra/1.0",
      },
    });

    console.log("Response status:", response.status);
    const data = await response.json();

    if (!response.ok) {
      console.error(`Astronomy API error: ${response.status}`);
    } else if (data.data && data.data.length > 0) {
      console.log("Successfully fetched from Astronomy API:", objectName);
      return data.data[0];
    } else {
      console.warn(`Object "${objectName}" not found in Astronomy API`);
    }

    // Fallback 1: Check local catalog
    console.log("Attempting local catalog lookup...");
    let result = await fetchFromCatalog(objectName);
    if (result) {
      return result;
    }

    // Fallback 2: Check SIMBAD
    console.log("Attempting SIMBAD lookup...");
    result = await fetchFromSIMBAD(objectName);
    if (result) {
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
    console.log("Searching Astronomy API:", query);
    const authHeader = getAuthHeader();

    const params = new URLSearchParams({
      term: query,
      match_type: "fuzzy",
    });

    const response = await fetch(
      `${ASTRONOMY_API}/search?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: authHeader,
          "User-Agent": "TerraAstra/1.0",
        },
      },
    );

    if (!response.ok) {
      console.error(`Astronomy API error: ${response.status}`);
      return [];
    }

    const data = await response.json();

    if (!data.data) {
      return [];
    }

    return data.data;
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

    const response = await fetch(`${ASTRONOMY_API}/studio/moon-phase`, {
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
