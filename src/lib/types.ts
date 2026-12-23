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
    | "planetary"
    | "star"
  )[]; // Multiple catalogs (e.g., ["messier", "ngc"])
  imagePath: string; // Path to the edited image
  uploadedAt: string; // ISO timestamp
  width?: number;
  height?: number;
  fileSize?: number; // Bytes
}

export interface CelestialObject {
  id: string;
  oid: string; // Simbad OID - unique identifier
  name: string; // Main identifier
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
  otherNames: string[]; // Other identifiers from SIMBAD
  position: {
    equatorial: {
      rightAscension: {
        hours: string;
        string: string;
        decimal?: number; // Raw RA in decimal degrees
      };
      declination: {
        degrees: string;
        string: string;
        decimal?: number; // Raw DEC in decimal degrees
      };
    };
    constellation: {
      id: string;
      short: string;
      name: string;
    };
  };
  physicalProperties?: {
    parallax?: {
      value: number | null;
      unit: string; // mas (milliarcseconds)
    };
    radialVelocity?: {
      value: number | null;
      unit: string; // km/s
    };
    morphologyType?: string; // Galaxy morphology type
  };
  angularDimensions?: {
    majorAxis?: number; // arcminutes
    minorAxis?: number; // arcminutes
    positionAngle?: number; // degrees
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
