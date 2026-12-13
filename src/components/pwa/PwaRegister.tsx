"use client";

import * as React from "react";

export function PwaRegister() {
  React.useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Registrasi SW gagal diam-diam di lingkungan non-HTTPS non-localhost
      });
    }
  }, []);

  return null;
}
