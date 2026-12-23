"use client";

import React, { useRef, useState } from "react";
import type { ImageUploadData, AstroImage } from "../lib/image-storage";
import { validateImageUpload } from "../lib/image-storage";
import UploadModal from "./UploadModal";
import "./FormStyles.css";

const COLLECTION_OPTIONS = [
  { value: "messier", label: "Messier" },
  { value: "ngc", label: "NGC (New General Catalogue)" },
  { value: "ic", label: "IC (Index Catalogue)" },
  { value: "barnard", label: "Barnard (Barnard Catalog)" },
  { value: "caldwell", label: "Caldwell (Caldwell Catalog)" },
  { value: "lbn", label: "LBN (Lynd's Bright Nebulae)" },
  { value: "ldn", label: "LDN (Lynd's Dark Nebulae)" },
  { value: "rcw", label: "RCW (Rodgers, Campbell, Whiteoak)" },
  { value: "sh2", label: "SH2 (Sharpless)" },
  { value: "vdb", label: "VdB (Van den Bergh)" },
  { value: "planetary", label: "Planetary" },
  { value: "star", label: "Star" },
] as const;

export default function ImageUploadForm() {
  const [formData, setFormData] = useState<Partial<ImageUploadData>>({
    collections: [],
  });
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors([]);
  };

  const handleCollectionChange = (collection: string, isChecked: boolean) => {
    setFormData((prev) => {
      const collections = prev.collections || [];
      if (isChecked) {
        return {
          ...prev,
          collections: [...collections, collection] as typeof collections,
        };
      } else {
        return {
          ...prev,
          collections: collections.filter(
            (c) => c !== collection,
          ) as typeof collections,
        };
      }
    });
    setErrors([]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormData((prev) => ({
      ...prev,
      imageFile: file,
    }));

    // Show preview - resize it for display
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Create canvas and resize to max 300x300 for preview
        const canvas = document.createElement("canvas");
        const maxSize = 300;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d")?.drawImage(img, 0, 0, width, height);
        setPreview(canvas.toDataURL("image/webp", 0.8));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    setErrors([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate
    const validation = validateImageUpload(formData);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);

    try {
      // Create FormData for multipart upload
      const uploadFormData = new FormData();
      uploadFormData.append("title", formData.title!);
      uploadFormData.append("objectName", formData.objectName!);
      uploadFormData.append(
        "collections",
        JSON.stringify(formData.collections!),
      );
      uploadFormData.append("imageFile", formData.imageFile!);

      const response = await fetch("/api/upload-image", {
        method: "POST",
        body: uploadFormData,
      });

      if (!response.ok) {
        const error = await response.json();
        setErrors([error.message || "Upload failed"]);
        return;
      }

      const result = await response.json();
      console.log("Upload successful:", result);

      // Dispatch custom event to notify gallery of new image
      window.dispatchEvent(new Event("image-uploaded"));

      // Reset form
      setFormData({ collections: [] });
      setPreview(null);
      formRef.current?.reset();
      setShowPrompt(true);
    } catch (error) {
      setErrors([
        error instanceof Error
          ? error.message
          : "An error occurred during upload",
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-form-container">

      {errors.length > 0 && (
        <div
          style={{
            padding: "0.875rem 1rem",
            background: "rgba(239, 68, 68, 0.15)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            borderRadius: "0.625rem",
            color: "#fca5a5",
            fontSize: "0.9rem",
          }}
        >
          <ul style={{ margin: 0, paddingLeft: "1.5rem" }}>
            {errors.map((error, i) => (
              <li key={i}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="upload-form-container"
      >
        {/* Image Preview */}
        {preview && (
          <div className="upload-preview-container">
            <label className="upload-preview-label">Preview</label>
            <img src={preview} alt="Preview" className="upload-preview-img" />
          </div>
        )}

        {/* Image File Upload */}
        <div className="upload-form-group">
          <label htmlFor="imageFile">Image File *</label>
          <input
            type="file"
            id="imageFile"
            name="imageFile"
            accept="image/webp,image/png,image/jpeg,image/tiff"
            onChange={handleFileChange}
          />
          <p>Accepted formats: WebP, PNG, JPEG, TIFF (max 50MB)</p>
        </div>

        {/* Common Name */}
        <div className="upload-form-group">
          <label htmlFor="title">Common Name *</label>
          <input
            type="text"
            id="title"
            name="title"
            placeholder="e.g., The Pillars of Creation"
            value={formData.title || ""}
            onChange={handleInputChange}
          />
          <p>The popular or descriptive name for this object</p>
        </div>

        {/* Scientific Name */}
        <div className="upload-form-group">
          <label htmlFor="objectName">Scientific Name *</label>
          <input
            type="text"
            id="objectName"
            name="objectName"
            placeholder="e.g., M16, NGC224, or IC 4703"
            value={formData.objectName || ""}
            onChange={handleInputChange}
          />
          <p>
            Messier (M), New General Catalogue (NGC), or Index Catalogue (IC)
            designation
          </p>
        </div>

        {/* Collections (Multiple) */}
        <div className="upload-form-group">
          <label>Collections *</label>
          <p>Select all catalogs this object belongs to</p>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
          >
            {COLLECTION_OPTIONS.map((option) => (
              <label
                key={option.value}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  cursor: "pointer",
                  padding: "0.5rem",
                  borderRadius: "0.375rem",
                  background: "rgba(51, 65, 85, 0.3)",
                  transition: "background 0.2s",
                }}
              >
                <input
                  type="checkbox"
                  value={option.value}
                  checked={(formData.collections || []).includes(
                    option.value as any,
                  )}
                  onChange={(e) =>
                    handleCollectionChange(option.value, e.target.checked)
                  }
                  style={{ width: "1.125rem", height: "1.125rem" }}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="upload-submit-btn"
          style={{ width: "100%" }}
        >
          {loading ? "Uploading..." : "Upload Image"}
        </button>
      </form>

      <UploadModal isOpen={showPrompt} onClose={() => setShowPrompt(false)}>
        <div className="upload-prompt">
          <h2>Image uploaded!</h2>
          <p>Do you want to upload another image?</p>
          <div className="upload-prompt-actions">
            <button
              type="button"
              className="upload-submit-btn"
              onClick={() => setShowPrompt(false)}
            >
              Upload another
            </button>
            <button
              type="button"
              className="upload-secondary-btn"
              onClick={() => window.location.assign("/")}
            >
              Back to home
            </button>
          </div>
        </div>
      </UploadModal>
    </div>
  );
}
