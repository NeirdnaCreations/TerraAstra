import React from "react";
import "./About.css";

interface AboutProps {
  onBack: () => void;
}

export default function About({ onBack }: AboutProps) {
  return (
    <div className="about-container">
      <button className="about-back-btn" onClick={onBack}>
        ← Back
      </button>
      
      <div className="about-content">
        <h1 className="about-title">About TerraAstra</h1>
        
        <section className="about-section">
          <h2>Project Overview</h2>
          <p>
            TerraAstra is an astrophotography gallery and discovery platform that brings the wonders
            of the cosmos to your fingertips. Explore stunning astronomical images and discover detailed
            information about celestial objects.
          </p>
        </section>

        <section className="about-section">
          <h2>Features</h2>
          <ul className="features-list">
            <li>Browse astrophotography images organized by catalog (Messier, NGC, IC, and more)</li>
            <li>Automatic object identification and metadata enrichment</li>
            <li>Detailed astronomical information including positions, parallax, morphology, and physical properties</li>
            <li>Image upload and gallery management</li>
            <li>Beautiful, intuitive user interface with smooth animations</li>
          </ul>
        </section>

        <section className="about-section">
          <h2>Data & Technology</h2>
          <p>
            TerraAstra leverages the <strong>SIMBAD Astronomical Database</strong> for accurate astronomical
            information about celestial objects. SIMBAD is the reference database for astronomical objects outside
            the solar system, maintained by the Centre de Données astronomiques de Strasbourg.
          </p>
          <p>
            The application is built with modern web technologies including React, TypeScript, and Astro,
            utilizing the SIMBAD TAP (Table Access Protocol) service for real-time data queries with
            efficient caching for optimal performance.
          </p>
        </section>

        <section className="about-section about-credits">
          <h2>Credits</h2>
          <p>
            <strong>Astronomical Data:</strong>
            <a href="https://simbad.cds.unistra.fr/" target="_blank" rel="noopener noreferrer"> SIMBAD Astronomical Database</a> maintained by the Centre de Données astronomiques de Strasbourg
          </p>
          <p>
            <strong>Galaxy Background Animation:</strong> Original design by
            <a href="https://codepen.io/stack-findover" target="_blank" rel="noopener noreferrer"> @stack-findover</a> on CodePen
          </p>
        </section>

        <section className="about-section about-footer">
          <p className="about-copyright">
            &copy; 2024 TerraAstra. All rights reserved.
          </p>
          <p className="about-disclaimer">
            All astronomical data is sourced from the SIMBAD database and is subject to their usage terms.
          </p>
        </section>
      </div>
    </div>
  );
}
