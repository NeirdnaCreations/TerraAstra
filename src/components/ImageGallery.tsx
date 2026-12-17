import React, { useState } from "react";
import type { AstroImage } from "../lib/types";
import ImageModal from "./ImageModal";
import "./ImageGallery.css";

interface ImageGalleryProps {
  images: (AstroImage & { apiData?: any })[];
}

export default function ImageGallery({ images }: ImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<
    (AstroImage & { apiData?: any }) | null
  >(null);

  return (
    <>
      <div className="image-gallery">
        {images.map((image) => (
          <div
            key={image.id}
            className="gallery-card"
            onClick={() => setSelectedImage(image)}
          >
            <div className="card-image-wrapper">
              <img
                src={image.imagePath}
                alt={image.title}
                className="card-image"
                loading="lazy"
                decoding="async"
              />
              <div className="card-overlay">
                <h3 className="card-title">{image.title}</h3>
                <p className="card-object">{image.objectName}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedImage && (
        <ImageModal
          image={selectedImage}
          onClose={() => setSelectedImage(null)}
        />
      )}
    </>
  );
}
