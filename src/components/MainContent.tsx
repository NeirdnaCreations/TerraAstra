import React, { useState } from "react";
import GalleryTabs from "./GalleryTabs";
import About from "./About";
import Footer from "./Footer";
import "./MainContent.css";

export default function MainContent() {
  const [showAbout, setShowAbout] = useState(false);

  return (
    <>
      <div className="main-content-wrapper">
        {showAbout ? (
          <About onBack={() => setShowAbout(false)} />
        ) : (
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
        )}
      </div>
      <Footer onAboutClick={() => setShowAbout(true)} />
    </>
  );
}
