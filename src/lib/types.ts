export interface AstroImage {
  id: string;
  title: string; // Common name (e.g., "The Pillars of Creation")
  objectName: string; // Scientific name (e.g., "M16")
  collections: (
    | "messier"
    | "ngc"
    | "ic"
    | "barnard"
    | "caldwell"
    | "lbn"
    | "ldn"
    | "rcw"
    | "sh2"
    | "vdb"
    | "other"
  )[]; // Multiple catalogs (e.g., ["messier", "ngc"])
  imagePath: string; // Path to the edited image
  uploadedAt: string; // ISO timestamp
  width?: number;
  height?: number;
  fileSize?: number; // Bytes
}

export interface CelestialObject {
  id: string;
  name: string;
  type: {
    id: string;
    name: string;
  };
  subType: {
    id: string;
  };
  crossIdentification: {
    name: string;
    catalogId: string | null;
  }[];
  position: {
    equatorial: {
      rightAscension: {
        hours: string;
        string: string;
      };
      declination: {
        degrees: string;
        string: string;
      };
    };
    constellation: {
      id: string;
      short: string;
      name: string;
    };
  };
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
