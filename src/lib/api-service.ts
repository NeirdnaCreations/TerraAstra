import type { CelestialObject } from "./types";

const ASTRONOMY_API = "https://api.astronomyapi.com/api/v2";

function getAuthHeader(): string {
  // Use the correct env variable names from .env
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

export async function fetchObjectInfo(
  objectName: string,
): Promise<CelestialObject | null> {
  try {
    console.log("Fetching from Astronomy API:", objectName);
    const authHeader = getAuthHeader();

    // Query the search endpoint with correct parameters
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
      console.error("Error response:", data);
      return null;
    }

    // API returns data array, not results
    if (!data.data || data.data.length === 0) {
      console.warn(`Object "${objectName}" not found in Astronomy API`);
      return null;
    }

    // Return the first result as-is (matches CelestialObject type)
    console.log("Successfully fetched from Astronomy API:", objectName);
    console.log("First result:", JSON.stringify(data.data[0], null, 2));
    return data.data[0];
  } catch (error) {
    console.error(`Failed to fetch info for "${objectName}":`, error);
    return null;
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

    // API returns data array, not results
    if (!data.data) {
      return [];
    }

    // Return results as-is (matches CelestialObject type)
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
