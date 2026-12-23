"use client";

import React, { useEffect, useState } from "react";
import ImageUploadForm from "./ImageUploadForm";
import ImageManager from "./ImageManager";
import PasswordProtect from "./PasswordProtect";

type AuthState = "checking" | "locked" | "unlocked";

export default function UploadPanel() {
  const [authState, setAuthState] = useState<AuthState>("checking");

  useEffect(() => {
    let cancelled = false;

    fetch("/api/session", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        if (!cancelled) {
          setAuthState(body?.authenticated ? "unlocked" : "locked");
        }
      })
      .catch(() => {
        if (!cancelled) setAuthState("locked");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (authState === "checking") {
    return <p>Checking access...</p>;
  }

  if (authState === "locked") {
    return <PasswordProtect onUnlock={() => setAuthState("unlocked")} />;
  }

  return (
    <>
      <ImageUploadForm />
      <ImageManager />
    </>
  );
}
