"use client";

import { useEffect } from "react";
import { usePreferences } from "./preferences";

export function SettingsAppearance() {
  const { largeText } = usePreferences();

  useEffect(() => {
    document.documentElement.classList.toggle("safety-large-text", largeText);
    return () => document.documentElement.classList.remove("safety-large-text");
  }, [largeText]);

  return null;
}
