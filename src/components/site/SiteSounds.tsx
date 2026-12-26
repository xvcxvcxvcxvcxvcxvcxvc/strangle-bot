import { useEffect } from "react";

/** Soft mechanical-keyboard typing and restrained interface feedback sounds. */
export function SiteSounds() {
  useEffect(() => {
    let audio: AudioContext | null = null;
    let noiseBuffer: AudioBuffer | null = null;
    let lastHoverAt = 0;
    let lastTypeAt = 0;

    const unlockAudio = () => {
      if (typeof window === "undefined" || !window.AudioContext) return;
      audio ??= new window.AudioContext();
      if (!noiseBuffer) {
        noiseBuffer = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.045), audio.sampleRate);
        const samples = noiseBuffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) {
          // Short, naturally decaying noise burst — the crisp part of a key switch.
          const decay = 1 - i / samples.length;
          // Softer, less fizzy noise for a muted creamy switch sound.
          samples[i] = (Math.random() * 2 - 1) * decay * decay * 0.72;
        }
      }
      if (audio.state === "suspended") void audio.resume();
    };

    const mechanicalKey = (kind: "normal" | "backspace" | "enter") => {
      if (!audio || audio.state !== "running" || !noiseBuffer) return;
      const now = audio.currentTime;
      const isEnter = kind === "enter";
      const isBackspace = kind === "backspace";

      // Crisp switch click, shaped to avoid the harsh square-wave sound.
      const source = audio.createBufferSource();
      const highpass = audio.createBiquadFilter();
      const lowpass = audio.createBiquadFilter();
      const clickGain = audio.createGain();
      source.buffer = noiseBuffer;
      highpass.type = "highpass";
      highpass.frequency.setValueAtTime(isEnter ? 520 : 720, now);
      lowpass.type = "lowpass";
      lowpass.frequency.setValueAtTime(isEnter ? 3400 : 3900, now);
      clickGain.gain.setValueAtTime(isEnter ? 0.0001 : 0.0001, now);
      clickGain.gain.exponentialRampToValueAtTime(isEnter ? 0.075 : isBackspace ? 0.048 : 0.058, now + 0.003);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, now + (isEnter ? 0.052 : 0.042));
      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(clickGain);
      clickGain.connect(audio.destination);
      source.start(now);
      source.stop(now + 0.045);

      // A quiet, rounded low-frequency tap gives the click a physical keycap feel.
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
      if (!audio || audio.state !== "running") return;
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
      if (event.pointerType === "touch" || !audio || audio.state !== "running") return;
      if (!isInteractive(event.target) || isInteractive(event.relatedTarget)) return;
      const now = performance.now();
      if (now - lastHoverAt < 100) return;
      lastHoverAt = now;
      softTone(1180, 900, 0.032, 0.007);
    };

    const onClick = (event: MouseEvent) => {
      if (!isInteractive(event.target)) return;
      unlockAudio();
      softTone(560, 390, 0.048, 0.022);
      softTone(920, 720, 0.026, 0.008);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const typingField =
        target.isContentEditable ||
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement;
      if (!typingField || (event.key.length !== 1 && event.key !== "Backspace" && event.key !== "Enter")) return;
      unlockAudio();
      const now = performance.now();
      if (now - lastTypeAt < 18) return;
      lastTypeAt = now;
      mechanicalKey(event.key === "Enter" ? "enter" : event.key === "Backspace" ? "backspace" : "normal");
    };

    document.addEventListener("pointerdown", unlockAudio, { capture: true, passive: true });
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerover", onPointerOver, true);
    document.addEventListener("click", onClick, true);

    return () => {
      document.removeEventListener("pointerdown", unlockAudio, true);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerover", onPointerOver, true);
      document.removeEventListener("click", onClick, true);
      if (audio) void audio.close();
    };
  }, []);

  return null;
}
