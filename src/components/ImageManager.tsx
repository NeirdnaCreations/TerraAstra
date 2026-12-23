"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { AstroImage } from "../lib/types";
import "./ImageManager.css";

export default function ImageManager() {
  const [images, setImages] = useState<AstroImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmingPath, setConfirmingPath] = useState<string | null>(null);
  const [deletingPath, setDeletingPath] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadImages = useCallback(async () => {
    try {
      const response = await fetch("/images/index.json", {
        cache: "no-store",
      });
      if (response.status === 404) {
        setImages([]);
      } else if (response.ok) {
        setImages(await response.json());
      } else {
        throw new Error(`Failed to load images (${response.status})`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load images");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadImages();
    window.addEventListener("image-uploaded", loadImages);
    return () => window.removeEventListener("image-uploaded", loadImages);
  }, [loadImages]);

  const handleDelete = async (image: AstroImage) => {
    setDeletingPath(image.imagePath);
    setError(null);

    try {
      const response = await fetch("/api/delete-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imagePath: image.imagePath }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.message || `Delete failed (${response.status})`);
      }

      setImages((prev) =>
        prev.filter((img) => img.imagePath !== image.imagePath),
      );
      setConfirmingPath(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingPath(null);
    }
  };

  return (
    <section className="image-manager">
      <h2 className="image-manager-title">Manage images</h2>

      {error && <div className="image-manager-error">{error}</div>}

      {loading ? (
        <p className="image-manager-status">Loading images...</p>
      ) : images.length === 0 ? (
        <p className="image-manager-status">No images uploaded yet.</p>
      ) : (
        <ul className="image-manager-list">
          {images.map((image) => {
            const isConfirming = confirmingPath === image.imagePath;
            const isDeleting = deletingPath === image.imagePath;

            return (
              <li key={image.imagePath} className="image-manager-item">
                <img
                  src={image.imagePath}
                  alt={image.title}
                  loading="lazy"
                  decoding="async"
                  className="image-manager-thumb"
                />
                <div className="image-manager-info">
                  <span className="image-manager-name">{image.title}</span>
                  <span className="image-manager-meta">
                    {image.objectName}
                  </span>
                </div>
                <div className="image-manager-actions">
                  {isConfirming ? (
                    <>
                      <button
                        type="button"
                        className="image-manager-btn image-manager-btn-danger"
                        onClick={() => handleDelete(image)}
                        disabled={isDeleting}
                      >
                        {isDeleting ? "Deleting..." : "Confirm"}
                      </button>
                      <button
                        type="button"
                        className="image-manager-btn"
                        onClick={() => setConfirmingPath(null)}
                        disabled={isDeleting}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="image-manager-btn"
                      onClick={() => setConfirmingPath(image.imagePath)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
