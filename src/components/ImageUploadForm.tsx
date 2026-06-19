"use client";

import React, { useState } from "react";
import type { ImageUploadData, AstroImage } from "../lib/image-storage";
import { validateImageUpload } from "../lib/image-storage";
import "./FormStyles.css";

export default function ImageUploadForm({
  onUploadComplete,
}: {
  onUploadComplete?: () => void;
}) {
  const [formData, setFormData] = useState<Partial<ImageUploadData>>({
    collection: "messier",
  });
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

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
    setSuccess(false);

    try {
      // Create FormData for multipart upload
      const uploadFormData = new FormData();
      uploadFormData.append("title", formData.title!);
      uploadFormData.append("objectName", formData.objectName!);
      uploadFormData.append("collection", formData.collection!);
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
      setFormData({ collection: "messier" });
      setPreview(null);
      setSuccess(true);

      // Close modal after success
      setTimeout(() => {
        setSuccess(false);
        onUploadComplete?.();
      }, 2000);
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
      {success && (
        <div className="upload-success">Image uploaded successfully!</div>
      )}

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

      <form onSubmit={handleSubmit} className="upload-form-container">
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

        {/* Collection */}
        <div className="upload-form-group">
          <label htmlFor="collection">Collection *</label>
          <select
            id="collection"
            name="collection"
            value={formData.collection || ""}
            onChange={handleInputChange}
          >
            <option value="messier">Messier</option>
            <option value="ngc">NGC (New General Catalogue)</option>
            <option value="ic">IC (Index Catalogue)</option>
            <option value="other">Other</option>
          </select>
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
    </div>
  );
}
