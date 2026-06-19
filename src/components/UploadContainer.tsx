"use client";

import React, { useState } from "react";
import UploadModal from "./UploadModal";
import PasswordProtect from "./PasswordProtect";
import ImageUploadForm from "./ImageUploadForm";
import Toast from "./Toast";
import type { ToastType } from "./Toast";
import "./UploadContainer.css";

export default function UploadContainer() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const handleClose = () => {
    setIsModalOpen(false);
    setIsUnlocked(false);
  };

  const handleUnlock = () => {
    setIsUnlocked(true);
  };

  const handleUploadComplete = () => {
    // Show success toast
    setToast({
      message: "Image uploaded successfully! 🎉",
      type: "success",
    });

    // Close modal
    setTimeout(() => {
      handleClose();
    }, 500);
  };

  const handleUploadError = (error: string) => {
    setToast({
      message: error,
      type: "error",
    });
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
          <ImageUploadForm onUploadComplete={handleUploadComplete} />
        ) : (
          <PasswordProtect onUnlock={handleUnlock} />
        )}
      </UploadModal>

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          duration={4000}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
}
