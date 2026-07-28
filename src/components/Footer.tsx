import React, { useState } from "react";
import "./Footer.css";

interface FooterProps {
  onAboutClick: () => void;
}

export default function Footer({ onAboutClick }: FooterProps) {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p className="footer-text">&copy; 2024 TerraAstra. All rights reserved.</p>
        <button className="footer-about-btn" onClick={onAboutClick}>
          About
        </button>
      </div>
    </footer>
  );
}
