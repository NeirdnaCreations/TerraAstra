import React from "react";
import GalleryTabs from "./GalleryTabs";
import Footer from "./Footer";
import "./MainContent.css";

export default function MainContent() {
  return (
    <>
      <div className="main-content-wrapper">
        <section className="gallery-section">
          <h2
            className="gallery-title"
          >
            Image Gallery
          </h2>
          <div className="gallery-container">
            <GalleryTabs />
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
