import { useEffect } from "react";

/**
 * Small synthesized UI sounds. Audio is created only after a real user gesture,
 * so the browser's autoplay policy is respected and no external sound files are needed.
 */
export function SiteSounds() {
  useEffect(() => {
    let audio: AudioContext | null = null;
    let lastHoverAt = 0;
    let lastTypeAt = 0;

    const getAudio = () => {
      if (typeof window === "undefined") return null;
      const AudioContextClass = window.AudioContext;
      if (!AudioContextClass) return null;
      audio ??= new AudioContextClass();
      if (audio.state === "suspended") void audio.resume();
      return audio;
    };

    const tone = (
      frequency: number,
      duration: number,
      volume: number,
      waveform: OscillatorType = "sine",
      endFrequency = frequency,
    ) => {
      const context = getAudio();
      if (!context) return;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = waveform;
      oscillator.frequency.setValueAtTime(frequency, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(1, endFrequency),
        context.currentTime + duration,
      );
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(volume, context.currentTime + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + duration + 0.01);
    };

    const isInteractive = (target: EventTarget | null) =>
      target instanceof Element
        ? target.closest('a, button, [role="button"], [role="link"], summary, select, label, [data-sound]')
        : null;

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !isInteractive(event.target)) return;
      if (isInteractive(event.relatedTarget)) return;
      const now = performance.now();
      if (now - lastHoverAt < 75) return;
      lastHoverAt = now;
      tone(1050, 0.035, 0.012, "sine", 780);
    };

    const onClick = (event: MouseEvent) => {
      if (!isInteractive(event.target)) return;
      tone(620, 0.055, 0.035, "triangle", 390);
      window.setTimeout(() => tone(880, 0.04, 0.018, "sine", 720), 28);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const typingField =
        target.isContentEditable ||
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement;
      if (!typingField || event.key.length !== 1 && event.key !== "Backspace" && event.key !== "Enter") return;
      const now = performance.now();
      if (now - lastTypeAt < 22) return;
      lastTypeAt = now;
      const pitch = event.key === "Enter" ? 520 : event.key === "Backspace" ? 340 : 720 + Math.random() * 120;
      tone(pitch, 0.022, 0.012, "square", pitch * 0.82);
    };

    document.addEventListener("pointerover", onPointerOver, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.removeEventListener("pointerover", onPointerOver, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKeyDown, true);
      if (audio) void audio.close();
    };
  }, []);

  return null;
}
