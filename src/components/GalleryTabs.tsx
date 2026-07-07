import React, { useState, useEffect } from "react";
import type { AstroImage } from "../lib/types";
import ImageGallery from "./ImageGallery";
import "./GalleryTabs.css";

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
  | "other";

interface TabConfig {
  id: Collection;
  label: string;
  icon: string;
}

const TABS: TabConfig[] = [
  { id: "messier", label: "Messier", icon: "🌟" },
  { id: "ngc", label: "NGC", icon: "⭐" },
  { id: "ic", label: "IC", icon: "✨" },
  { id: "barnard", label: "Barnard", icon: "☁️" },
  { id: "caldwell", label: "Caldwell", icon: "🌌" },
  { id: "lbn", label: "LBN", icon: "💫" },
  { id: "ldn", label: "LDN", icon: "🌑" },
  { id: "rcw", label: "RCW", icon: "🔴" },
  { id: "sh2", label: "SH2", icon: "🟠" },
  { id: "vdb", label: "VdB", icon: "🟡" },
  { id: "other", label: "Other", icon: "🔭" },
];

/**
 * Normalize image to new collections format
 * Handles both old (collection) and new (collections) formats
 */
function normalizeImage(img: any): AstroImage {
  // If already has collections array, use it
  if (Array.isArray(img.collections)) {
    return img;
  }
  // If has old collection field, convert to array
  if (img.collection) {
    return {
      ...img,
      collections: [img.collection],
    };
  }
  // Default to empty array (shouldn't happen)
  return {
    ...img,
    collections: [],
  };
}

export default function GalleryTabs() {
  const [activeTab, setActiveTab] = useState<Collection>("messier");
  const [images, setImages] = useState<(AstroImage & { apiData?: any })[]>([]);
  const [loading, setLoading] = useState(true);

  // Load images on mount
  useEffect(() => {
    const loadImages = async () => {
      try {
        const response = await fetch("/images/index.json");
        if (response.ok) {
          const data = await response.json();
          // Normalize all images to new format
          const normalized = (data as any[]).map(normalizeImage);
          setImages(normalized);
        }
      } catch (error) {
        console.error("Failed to load images:", error);
      } finally {
        setLoading(false);
      }
    };

    loadImages();

    // Listen for new uploads
    const handleImageUploaded = () => {
      loadImages();
    };
    window.addEventListener("image-uploaded", handleImageUploaded);
    return () =>
      window.removeEventListener("image-uploaded", handleImageUploaded);
  }, []);

  // Filter images by active tab - images can belong to multiple collections
  const filteredImages = images.filter((img) =>
    img.collections.includes(activeTab),
  );

  // Count images per collection
  const getCollectionCount = (collection: Collection): number => {
    return images.filter((img) => img.collections.includes(collection)).length;
  };

  // Get only collections that have at least one image
  const visibleTabs = TABS.filter((tab) => getCollectionCount(tab.id) > 0);

  // If active tab is not visible anymore, switch to the first visible tab
  useEffect(() => {
    if (
      visibleTabs.length > 0 &&
      !visibleTabs.find((tab) => tab.id === activeTab)
    ) {
      setActiveTab(visibleTabs[0].id);
    }
  }, [visibleTabs, activeTab]);

  return (
    <div className="gallery-tabs-container">
      {/* Tab Navigation */}
      <div className="gallery-tabs-nav">
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            className={`gallery-tab ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
            <span className="tab-count">({getCollectionCount(tab.id)})</span>
          </button>
        ))}
      </div>

      {/* Gallery Content */}
      <div className="gallery-content">
        {loading ? (
          <div className="gallery-loading">Loading gallery...</div>
        ) : filteredImages.length === 0 ? (
          <div className="gallery-empty">
            <p>
              No images in {TABS.find((t) => t.id === activeTab)?.label}{" "}
              collection yet.
            </p>
          </div>
        ) : (
          <ImageGallery images={filteredImages} />
        )}
      </div>
    </div>
  );
}
