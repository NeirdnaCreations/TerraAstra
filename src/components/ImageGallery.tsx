import React from "react";
import type { AstroImage } from "../lib/types";
import "./ImageGallery.css";

interface ImageGalleryProps {
  images: AstroImage[];
}

export default function ImageGallery({ images }: ImageGalleryProps) {
  return (
    <div className="image-gallery">
      {images.map((image) => (
        <div key={image.id} className="gallery-card">
          <div className="card-image-wrapper">
            <img
              src={image.imagePath}
              alt={image.title}
              className="card-image"
              loading="lazy"
            />
            <div className="card-overlay">
              <h3 className="card-title">{image.title}</h3>
              <p className="card-object">{image.objectName}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
