"use client";

import React, { useState } from "react";
import "./FormStyles.css";

interface PasswordProtectProps {
  onUnlock: () => void;
  isLoading?: boolean;
}

export default function PasswordProtect({
  onUnlock,
  isLoading = false,
}: PasswordProtectProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitted(true);

    try {
      const response = await fetch("/api/verify-upload-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const error = await response.json();
        setError(error.message || "Invalid password");
        setSubmitted(false);
        return;
      }

      // Password correct, unlock upload
      onUnlock();
    } catch (err) {
      setError("An error occurred");
      setSubmitted(false);
    }
  };

  return (
    <div className="password-protect-container">
      <div className="password-protect-header">
        <h2>Upload Image</h2>
        <p>
          This upload form is password protected. Please enter the password to
          continue.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="password-protect-form">
        <div className="password-input-group">
          <label htmlFor="password">Password *</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter upload password"
            disabled={submitted}
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
            data-lpignore="true"
            data-form-type="other"
          />
        </div>

        {error && <div className="password-error">{error}</div>}

        <button
          type="submit"
          disabled={submitted || !password.trim()}
          className="password-submit-btn"
        >
          {submitted ? "Verifying..." : "Unlock Upload"}
        </button>
      </form>
    </div>
  );
}
