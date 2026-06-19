"use client";

import React, { useState } from "react";
import UploadModal from "./UploadModal";
import PasswordProtect from "./PasswordProtect";
import ImageUploadForm from "./ImageUploadForm";
import "./UploadContainer.css";

export default function UploadContainer() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  const handleClose = () => {
    setIsModalOpen(false);
    setIsUnlocked(false);
  };

  const handleUnlock = () => {
    setIsUnlocked(true);
  };

  return (
    <>
      {/* Upload Button */}
      <button onClick={() => setIsModalOpen(true)} className="upload-button">
        <span className="upload-button-icon">✨</span>
        <span>Upload Image</span>
      </button>

      {/* Upload Modal */}
      <UploadModal isOpen={isModalOpen} onClose={handleClose}>
        {isUnlocked ? (
          <ImageUploadForm onUploadComplete={handleClose} />
        ) : (
          <PasswordProtect onUnlock={handleUnlock} />
        )}
      </UploadModal>
    </>
  );
}
