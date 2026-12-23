import React, { useState, useEffect } from "react";
import type { AstroImage } from "../lib/types";
import ImageGallery from "./ImageGallery";
import CatalogCards from "./CatalogCards";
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
  | "planetary"
  | "star";

// Entries saved before "other" was renamed to "planetary"
function renameLegacyCollection(img: AstroImage): AstroImage {
  return {
    ...img,
    collections: img.collections.map((c) =>
      (c as string) === "other" ? "planetary" : c,
    ),
  };
}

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
  const [activeTab, setActiveTab] = useState<Collection | null>(null);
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
          const normalized = (data as any[]).map((img) => renameLegacyCollection(normalizeImage(img)));
          setImages(normalized);
        } else {
          console.error("Failed to fetch images: " + response.status);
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

  // Filter images by active tab
  const filteredImages = activeTab
    ? images.filter((img) => img.collections.includes(activeTab))
    : images;

  const handleSelectCatalog = (collection: Collection) => {
    setActiveTab(collection);
  };

  const handleBack = () => {
    setActiveTab(null);
  };

  return (
    <div className="gallery-tabs-container">
      {/* Gallery Content */}
      <div className="gallery-content">
        {loading ? (
          <div className="gallery-loading">Loading gallery...</div>
        ) : activeTab === null ? (
          // Show catalog cards
          <CatalogCards images={images} onSelectCatalog={handleSelectCatalog} />
        ) : filteredImages.length === 0 ? (
          <div className="gallery-empty">
            <p>No images in this collection.</p>
          </div>
        ) : (
          <div className="gallery-view">
            {/* Back Button */}
            <button className="back-button" onClick={handleBack}>
              ← Back
            </button>
            {/* Image Gallery */}
            <ImageGallery images={filteredImages} />
          </div>
        )}
      </div>
    </div>
  );
}
