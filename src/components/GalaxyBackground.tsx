import React from "react";
import "./GalaxyBackground.css";

export default function GalaxyBackground() {
  return (
    <div className="galaxy-background-container">
      <div className="galaxy-bg"></div>
      <div className="galaxy-star-field">
        <div className="galaxy-layer"></div>
        <div className="galaxy-layer"></div>
        <div className="galaxy-layer"></div>
      </div>
    </div>
  );
}
