import React from "react";
import type { AstroImage } from "../lib/types";
import "./CatalogCards.css";

type Collection =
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
  | "star";

interface CatalogCardsProps {
  images: (AstroImage & { apiData?: any })[];
  onSelectCatalog: (collection: Collection) => void;
}

interface CatalogInfo {
  id: Collection;
  label: string;
}

const CATALOGS: CatalogInfo[] = [
  { id: "messier", label: "Messier" },
  { id: "ngc", label: "NGC" },
  { id: "ic", label: "IC" },
  { id: "barnard", label: "Barnard" },
  { id: "caldwell", label: "Caldwell" },
  { id: "lbn", label: "LBN" },
  { id: "ldn", label: "LDN" },
  { id: "rcw", label: "RCW" },
  { id: "sh2", label: "SH2" },
  { id: "vdb", label: "VdB" },
  { id: "planetary", label: "Planetary" },
  { id: "star", label: "Star" },
];

export default function CatalogCards({
  images,
  onSelectCatalog,
}: CatalogCardsProps) {
  // Get count for each catalog
  const getCount = (collection: Collection): number => {
    return images.filter((img) => img.collections.includes(collection)).length;
  };

  // Get first image for a catalog
  const getFirstImage = (collection: Collection): string | null => {
    const image = images.find((img) => img.collections.includes(collection));
    return image ? image.imagePath : null;
  };

  // Filter only catalogs with images
  const visibleCatalogs = CATALOGS.filter((cat) => getCount(cat.id) > 0);

  return (
    <div className="catalog-grid">
      {visibleCatalogs.map((catalog) => {
        const count = getCount(catalog.id);
        const firstImage = getFirstImage(catalog.id);

        return (
          <div
            key={catalog.id}
            className="catalog-card"
            onClick={() => onSelectCatalog(catalog.id)}
            style={{
              backgroundImage: firstImage ? `url('${firstImage}')` : undefined,
            }}
          >
            <div className="catalog-overlay">
              <div className="catalog-content">
                <span className="catalog-name">{catalog.label}</span>
                <span className="catalog-count">
                  ({count} {count === 1 ? "picture" : "pictures"})
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
