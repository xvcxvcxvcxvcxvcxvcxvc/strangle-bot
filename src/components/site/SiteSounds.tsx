import { useEffect } from "react";

const SOUND_EVENT = "strangle:sound-setting";
const SOUND_STORAGE_KEY = "strangle-sound-effects";

/** Opt-in-on-first-gesture interface sounds with a persistent mute control. */
export function SiteSounds() {
  useEffect(() => {
    let audio: AudioContext | null = null;
    let noiseBuffer: AudioBuffer | null = null;
    let enabled = true;
    let lastHoverAt = 0;
    let lastTypeAt = 0;

    try {
      enabled = window.localStorage.getItem(SOUND_STORAGE_KEY) !== "off";
    } catch {
      // Storage can be unavailable in private browsing; sounds still work for this session.
    }

    const unlockAudio = async () => {
      if (!enabled || typeof window === "undefined" || !window.AudioContext) return;
      audio ??= new window.AudioContext();
      if (!noiseBuffer) {
        noiseBuffer = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.045), audio.sampleRate);
        const samples = noiseBuffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) {
          const decay = 1 - i / samples.length;
          samples[i] = (Math.random() * 2 - 1) * decay * decay * 0.72;
        }
      }
      if (audio.state === "suspended") {
        try {
          await audio.resume();
        } catch {
          // The browser may still require another direct user gesture.
        }
      }
    };

    const mechanicalKey = (kind: "normal" | "backspace" | "enter") => {
      if (!enabled || !audio || audio.state !== "running" || !noiseBuffer) return;
      const now = audio.currentTime;
      const isEnter = kind === "enter";
      const isBackspace = kind === "backspace";

      const source = audio.createBufferSource();
      const highpass = audio.createBiquadFilter();
      const lowpass = audio.createBiquadFilter();
      const clickGain = audio.createGain();
      source.buffer = noiseBuffer;
      highpass.type = "highpass";
      highpass.frequency.setValueAtTime(isEnter ? 520 : 720, now);
      lowpass.type = "lowpass";
      lowpass.frequency.setValueAtTime(isEnter ? 3400 : 3900, now);
      clickGain.gain.setValueAtTime(0.0001, now);
      clickGain.gain.exponentialRampToValueAtTime(isEnter ? 0.075 : isBackspace ? 0.048 : 0.058, now + 0.003);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, now + (isEnter ? 0.052 : 0.042));
      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(clickGain);
      clickGain.connect(audio.destination);
      source.start(now);
      source.stop(now + 0.045);

      const body = audio.createOscillator();
      const bodyGain = audio.createGain();
      body.type = "sine";
      body.frequency.setValueAtTime(isEnter ? 118 : isBackspace ? 148 : 158 + Math.random() * 18, now);
      body.frequency.exponentialRampToValueAtTime(isEnter ? 62 : 76, now + 0.055);
      bodyGain.gain.setValueAtTime(0.0001, now);
      bodyGain.gain.exponentialRampToValueAtTime(isEnter ? 0.038 : 0.027, now + 0.004);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.062);
      body.connect(bodyGain);
      bodyGain.connect(audio.destination);
      body.start(now);
      body.stop(now + 0.066);
    };

    const softTone = (frequency: number, endFrequency: number, duration: number, volume: number) => {
      if (!enabled || !audio || audio.state !== "running") return;
      const now = audio.currentTime;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, now);
      oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.005);
    };

    const isInteractive = (target: EventTarget | null) =>
      target instanceof Element
        ? target.closest('a, button, [role="button"], [role="link"], summary, select, label, [data-sound]')
        : null;

    const onPointerOver = (event: PointerEvent) => {
      if (!enabled || event.pointerType === "touch" || !audio || audio.state !== "running") return;
      if (!isInteractive(event.target) || isInteractive(event.relatedTarget)) return;
      const now = performance.now();
      if (now - lastHoverAt < 110) return;
      lastHoverAt = now;
      softTone(1180, 900, 0.032, 0.006);
    };

    const onClick = (event: MouseEvent) => {
      if (!enabled || !isInteractive(event.target)) return;
      void unlockAudio().then(() => {
        softTone(560, 390, 0.048, 0.022);
        softTone(920, 720, 0.026, 0.008);
      });
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (!enabled || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const typingField =
        target.isContentEditable ||
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement;
      if (!typingField || (event.key.length !== 1 && event.key !== "Backspace" && event.key !== "Enter")) return;
      const now = performance.now();
      if (now - lastTypeAt < 24) return;
      lastTypeAt = now;
      void unlockAudio().then(() =>
        mechanicalKey(event.key === "Enter" ? "enter" : event.key === "Backspace" ? "backspace" : "normal"),
      );
    };

    const onSoundSetting = (event: Event) => {
      const detail = (event as CustomEvent<{ enabled?: boolean }>).detail;
      enabled = Boolean(detail?.enabled);
      if (!enabled && audio?.state === "running") {
        void audio.suspend();
      } else if (enabled) {
        void unlockAudio();
      }
    };

    const onPointerDown = () => void unlockAudio();
    document.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerover", onPointerOver, true);
    document.addEventListener("click", onClick, true);
    window.addEventListener(SOUND_EVENT, onSoundSetting);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerover", onPointerOver, true);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(SOUND_EVENT, onSoundSetting);
      if (audio) void audio.close();
    };
  }, []);

  return null;
}
