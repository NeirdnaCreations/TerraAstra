import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { AstroImage } from "../lib/types";
import { getTypeDescription } from "../lib/type-descriptions";
import { UNKNOWN_TYPE_ID, withCurrentFallbackText } from "../lib/simbad-fallbacks";
import { notifyModalOpen, notifyModalClose } from "../lib/modal-events";
import "./ImageModal.css";

interface ImageModalProps {
  image: AstroImage & { apiData?: any };
  onClose: () => void;
}

/**
 * Truncate "NAME " prefix from object names
 */
function truncateName(name: string): string {
  return name.replace(/^NAME\s+/i, "");
}

/**
 * Parse SIMBAD morphology type and return human-readable description
 */
function getMorphologyDescription(morphType: string): string {
  if (!morphType) return "";

  const type = morphType.trim().toUpperCase();
  const parts: string[] = [];

  // Handle multiple types separated by /
  if (type.includes("/")) {
    return type
      .split("/")
      .map((t) => getMorphologyDescription(t))
      .join(" or ");
  }

  // Check for peculiarities
  if (type.includes("C")) parts.push("Compact");
  if (type.includes("D")) parts.push("Dwarf");
  if (type.includes("R")) parts.push("Ringed");
  if (type.includes("S") && !type.includes("SB")) parts.push("Open spiral");
  if (type.includes("P")) parts.push("Peculiar");

  // Main morphology
  if (type.startsWith("E")) {
    const num = type.match(/E(\d)/)?.[1];
    const desc = num ? `Elliptical (E${num})` : "Elliptical";
    parts.push(desc);
  } else if (type.startsWith("SB")) {
    const sub = type.replace(/SB\:?/, "").trim();
    const subtype = sub ? ` ${sub}` : "";
    parts.push(`Barred Spiral${subtype}`);
  } else if (type.startsWith("S")) {
    const sub = type.replace(/S\:?/, "").trim();
    const subtype = sub ? ` ${sub}` : "";
    parts.push(`Spiral${subtype}`);
  } else if (type.startsWith("I")) {
    parts.push("Irregular");
  }

  return parts.join(", ");
}

export default function ImageModal({ image, onClose }: ImageModalProps) {
  const [apiData, setApiData] = useState(() => withCurrentFallbackText(image.apiData));
  const [loadingApi, setLoadingApi] = useState(!image.apiData);
  const [typeDescription, setTypeDescription] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [isFullSize, setIsFullSize] = useState(false);
  const [isActualSize, setIsActualSize] = useState(false);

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

  // Fetch type description when apiData loads
  useEffect(() => {
    if (apiData?.type?.id && apiData.type.id !== UNKNOWN_TYPE_ID) {
      getTypeDescription(apiData.type.id).then((desc) => {
        setTypeDescription(desc);
      });
    }
  }, [apiData?.type?.id]);

  // Close modal on ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (isFullSize) {
        setIsFullSize(false);
      } else {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose, isFullSize]);

  // Prevent scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Set mounted state for portal rendering
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Let the background animation pause while the modal is visible
  useEffect(() => {
    notifyModalOpen();
    return () => notifyModalClose();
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
      return truncateName(apiData.name);
    }
    if (
      apiData?.crossIdentification &&
      apiData.crossIdentification.length > 0
    ) {
      return truncateName(apiData.crossIdentification[0].name);
    }
    return image.title;
  };

  return isMounted ? createPortal(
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
              className="modal-image modal-image-zoomable"
              decoding="async"
              onClick={() => {
                setIsActualSize(false);
                setIsFullSize(true);
              }}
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

                {/* Radial Velocity */}
                {apiData.physicalProperties?.radialVelocity?.value !== null &&
                  apiData.physicalProperties?.radialVelocity?.value !==
                    undefined && (
                    <div className="info-group">
                      <h3 className="info-label">Radial Velocity</h3>
                      <p className="info-value">
                        {apiData.physicalProperties.radialVelocity.value.toFixed(
                          2
                        )}{" "}
                        {apiData.physicalProperties.radialVelocity.unit}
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

                {/* Parallax */}
                {apiData.physicalProperties?.parallax?.value !== null &&
                  apiData.physicalProperties?.parallax?.value !== undefined && (
                    <div className="info-group">
                      <h3 className="info-label">Parallax</h3>
                      <p className="info-value">
                        {apiData.physicalProperties.parallax.value.toFixed(2)}{" "}
                        {apiData.physicalProperties.parallax.unit}
                      </p>
                    </div>
                  )}

                {/* Object Type */}
                {apiData.type && (
                  <div className="info-group">
                    <h3 className="info-label">Type</h3>
                    <p className="info-value">{apiData.type.name}</p>
                    {typeDescription && (
                      <p className="morphology-description">{typeDescription}</p>
                    )}
                  </div>
                )}

                {/* Morphology Type */}
                {apiData.physicalProperties?.morphologyType && (
                  <div className="info-group">
                    <h3 className="info-label">Morphology Type</h3>
                    <p className="info-value">
                      {apiData.physicalProperties.morphologyType}
                    </p>
                    <p className="morphology-description">
                      {getMorphologyDescription(
                        apiData.physicalProperties.morphologyType
                      )}
                    </p>
                  </div>
                )}

                {/* Angular Dimensions */}
                {(apiData.angularDimensions?.majorAxis ||
                  apiData.angularDimensions?.minorAxis) && (
                  <div className="info-group">
                    <h3 className="info-label">Angular Dimensions</h3>
                    <div className="dimension-values">
                      {apiData.angularDimensions?.majorAxis && (
                        <p>
                          Major axis: {apiData.angularDimensions.majorAxis.toFixed(2)}"
                        </p>
                      )}
                      {apiData.angularDimensions?.minorAxis && (
                        <p>
                          Minor axis: {apiData.angularDimensions.minorAxis.toFixed(2)}"
                        </p>
                      )}
                      {apiData.angularDimensions?.positionAngle && (
                        <p>
                          Position angle:{" "}
                          {apiData.angularDimensions.positionAngle.toFixed(2)}°
                        </p>
                      )}
                    </div>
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

      {isFullSize && (
        <div
          className="image-fullsize-layer"
          onClick={() => setIsFullSize(false)}
        >
          <img
            src={image.imagePath}
            alt={image.title}
            className={`image-fullsize${isActualSize ? " is-actual-size" : ""}`}
            title={isActualSize ? "Click to fit screen" : "Click for actual size"}
            decoding="async"
            onClick={(e) => {
              e.stopPropagation();
              setIsActualSize((value) => !value);
            }}
          />
        </div>
      )}
    </div>,
    document.body
  ) : null;
}
