"use client";

import React, { useEffect } from "react";
import "./UploadModal.css";
import { notifyModalOpen, notifyModalClose } from "../lib/modal-events";

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export default function UploadModal({
  isOpen,
  onClose,
  children,
}: UploadModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    notifyModalOpen();
    return () => notifyModalClose();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    // Only close if clicking directly on the backdrop, not the modal itself
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content">
        {/* Close Button */}
        <div className="modal-header">
          <button onClick={onClose} className="modal-close" aria-label="Close">
            ×
          </button>
        </div>

        {/* Modal Content */}
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
