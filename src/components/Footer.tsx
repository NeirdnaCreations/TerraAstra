import React from "react";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p className="footer-text">&copy; 2026 TerraAstra. All rights reserved.</p>
        <a className="footer-about-btn" href="/about">
          About
        </a>
      </div>
    </footer>
  );
}
