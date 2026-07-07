import React, { useEffect, useState } from "react";
import type { AstroImage } from "../lib/types";
import "./ImageModal.css";

interface ImageModalProps {
  image: AstroImage & { apiData?: any };
  onClose: () => void;
}

export default function ImageModal({ image, onClose }: ImageModalProps) {
  const [apiData, setApiData] = useState(image.apiData);
  const [loadingApi, setLoadingApi] = useState(!image.apiData);

  // Fetch API data using the first catalog designation from objectName
  useEffect(() => {
    if (!image.apiData && image.objectName) {
      setLoadingApi(true);
      // Extract first designation (e.g., "M31" from "M31, NGC224")
      const firstDesignation = image.objectName.split(",")[0].trim();
      fetch(`/api/object-info?name=${encodeURIComponent(firstDesignation)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.error) {
            console.error("API error:", data.error);
            setApiData(null);
          } else {
            setApiData(data);
          }
        })
        .catch((err) => {
          console.error("Failed to fetch API data:", err);
          setApiData(null);
        })
        .finally(() => {
          setLoadingApi(false);
        });
    }
  }, [image.objectName, image.apiData]);

  // Close modal on ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  // Prevent scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Close modal when clicking on backdrop
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Download image
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = image.imagePath;
    link.download = `${image.objectName || image.title}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Format date for display
  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Format file size for display
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "Unknown";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  // Get first name from API data
  const getFirstName = () => {
    if (apiData?.name) {
      return apiData.name;
    }
    if (
      apiData?.crossIdentification &&
      apiData.crossIdentification.length > 0
    ) {
      return apiData.crossIdentification[0].name;
    }
    return image.title;
  };

  return (
    <div className="image-modal-backdrop" onClick={handleBackdropClick}>
      <div className="image-modal-content">
        <button
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>

        {/* Left side - Image */}
        <div className="modal-image-section">
          <div className="modal-image-wrapper">
            <img
              src={image.imagePath}
              alt={image.title}
              className="modal-image"
            />
          </div>
        </div>

        {/* Right side - Information Card */}
        <div className="modal-info-section">
          <div className="info-card">
            <h2 className="info-title">{image.title}</h2>
            <p className="info-subtitle">{image.objectName}</p>

            {loadingApi && !apiData ? (
              <div className="info-loading">Loading object information...</div>
            ) : null}

            {apiData ? (
              <>
                {/* Main Name from API */}
                {apiData.name && (
                  <div className="info-group">
                    <h3 className="info-label">Object Name</h3>
                    <p className="info-value">{getFirstName()}</p>
                  </div>
                )}

                {/* Object Type */}
                {apiData.type && (
                  <div className="info-group">
                    <h3 className="info-label">Type</h3>
                    <p className="info-value">{apiData.type.name}</p>
                  </div>
                )}

                {/* Constellation */}
                {apiData.position?.constellation && (
                  <div className="info-group">
                    <h3 className="info-label">Constellation</h3>
                    <p className="info-value">
                      {apiData.position.constellation.name}{" "}
                      <span className="constellation-abbr">
                        ({apiData.position.constellation.short})
                      </span>
                    </p>
                  </div>
                )}

                {/* Right Ascension */}
                {apiData.position?.equatorial?.rightAscension && (
                  <div className="info-group">
                    <h3 className="info-label">Right Ascension</h3>
                    <p className="info-value">
                      {apiData.position.equatorial.rightAscension.string}
                    </p>
                  </div>
                )}

                {/* Declination */}
                {apiData.position?.equatorial?.declination && (
                  <div className="info-group">
                    <h3 className="info-label">Declination</h3>
                    <p className="info-value">
                      {apiData.position.equatorial.declination.string}
                    </p>
                  </div>
                )}

                {/* Divider */}
                <div className="info-divider" />
              </>
            ) : null}

            {/* Image Metadata */}
            <div className="info-group">
              <h3 className="info-label">Image Information</h3>
              <div className="info-metadata">
                {image.width && image.height ? (
                  <div className="metadata-item">
                    <span className="metadata-label">Resolution:</span>
                    <span className="metadata-value">
                      {image.width} × {image.height}px
                    </span>
                  </div>
                ) : null}
                {image.fileSize ? (
                  <div className="metadata-item">
                    <span className="metadata-label">Size:</span>
                    <span className="metadata-value">
                      {formatFileSize(image.fileSize)}
                    </span>
                  </div>
                ) : null}
                <div className="metadata-item">
                  <span className="metadata-label">Uploaded:</span>
                  <span className="metadata-value">
                    {formatDate(image.uploadedAt)}
                  </span>
                </div>
              </div>

              {/* Download Button - Inside Image Information */}
              <button
                className="modal-download-btn"
                onClick={handleDownload}
                aria-label="Download image"
              >
                ⬇ Download
              </button>
            </div>

            {/* Collections */}
            {image.collections && image.collections.length > 0 ? (
              <div className="info-group">
                <h3 className="info-label">Collections</h3>
                <div className="collections-tags">
                  {image.collections.map((collection) => (
                    <span key={collection} className="collection-tag">
                      {collection.toUpperCase()}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
