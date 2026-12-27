import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

import { Button } from "@/components/ui/button";

const SOUND_EVENT = "strangle:sound-setting";
const SOUND_STORAGE_KEY = "strangle-sound-effects";

export function SiteSoundToggle() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    try {
      setEnabled(window.localStorage.getItem(SOUND_STORAGE_KEY) !== "off");
    } catch {
      // Keep the default session setting when storage is unavailable.
    }
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, next ? "on" : "off");
    } catch {
      // The in-memory setting still applies for this visit.
    }
    window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: { enabled: next } }));
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className="site-sound-toggle"
      onClick={toggle}
      aria-label={enabled ? "Mute website sounds" : "Enable website sounds"}
      aria-pressed={enabled}
      title={enabled ? "Sounds on" : "Sounds off"}
    >
      {enabled ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
      <span className="sr-only">{enabled ? "Sounds on" : "Sounds off"}</span>
    </Button>
  );
}
