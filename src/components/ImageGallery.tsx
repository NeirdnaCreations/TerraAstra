"use client";

import React, { useEffect, useState } from "react";
import type { AstroImage } from "../lib/types";
import { getAllStoredImages } from "../lib/image-retrieval";

export default function ImageGallery() {
  const [images, setImages] = useState<(AstroImage & { apiData?: any })[]>([]);
  const [filteredImages, setFilteredImages] = useState<
    (AstroImage & { apiData?: any })[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<
    "all" | "messier" | "ngc" | "ic" | "other"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadImages();

    // Listen for new uploads and refresh gallery
    const handleImageUploaded = () => {
      loadImages();
    };

    window.addEventListener("image-uploaded", handleImageUploaded);
    return () => {
      window.removeEventListener("image-uploaded", handleImageUploaded);
    };
  }, []);

  const loadImages = async () => {
    setLoading(true);
    try {
      const loadedImages = await getAllStoredImages();
      setImages(loadedImages);
      applyFilters(loadedImages, filterType, searchQuery);
    } catch (error) {
      console.error("Failed to load images:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = async (
    imagesToFilter: (AstroImage & { apiData?: any })[],
    filter: string,
    query: string,
  ) => {
    let result = imagesToFilter;

    // Apply collection filter
    if (filter !== "all") {
      result = result.filter((img) => img.collection === filter);
    }

    // Apply search filter
    if (query.trim()) {
      result = result.filter(
        (img) =>
          img.objectName.toLowerCase().includes(query.toLowerCase()) ||
          img.title.toLowerCase().includes(query.toLowerCase()),
      );
    }

    setFilteredImages(result);
  };

  const handleFilterChange = (newFilter: string) => {
    setFilterType(newFilter as any);
    applyFilters(images, newFilter, searchQuery);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    applyFilters(images, filterType, query);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading gallery...</div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <h2 className="text-3xl font-bold mb-6">Image Gallery</h2>

      {/* Filter and Search Bar */}
      <div className="mb-8 space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-2">Search</label>
          <input
            type="text"
            placeholder="Search by object name or title..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Collection</label>
          <div className="flex gap-2 flex-wrap">
            {(["all", "messier", "ngc", "ic", "other"] as const).map(
              (filter) => (
                <button
                  key={filter}
                  onClick={() => handleFilterChange(filter)}
                  className={`px-4 py-2 rounded font-semibold transition ${
                    filterType === filter
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                  }`}
                >
                  {filter === "all" ? "All" : filter.toUpperCase()}
                </button>
              ),
            )}
          </div>
        </div>
      </div>

      {/* Image Count */}
      <div className="mb-4 text-sm text-gray-600">
        Showing {filteredImages.length} of {images.length} images
      </div>

      {/* Gallery List */}
      {filteredImages.length === 0 ? (
        <div className="py-12 text-center text-gray-600">
          {images.length === 0
            ? "No images uploaded yet."
            : "No images match your filters."}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredImages.map((image) => (
            <div
              key={image.id}
              className="p-4 bg-slate-800 rounded border border-slate-700"
            >
              <h3 className="font-bold">{image.title}</h3>
              <p className="text-sm text-gray-400">{image.objectName}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
