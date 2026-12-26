import { useEffect } from "react";

/** Lightweight synthesized UI sounds. Audio unlocks on the first real interaction. */
export function SiteSounds() {
  useEffect(() => {
    let audio: AudioContext | null = null;
    let lastHoverAt = 0;
    let lastTypeAt = 0;

    const unlockAudio = () => {
      if (typeof window === "undefined" || !window.AudioContext) return;
      audio ??= new window.AudioContext();
      if (audio.state === "suspended") void audio.resume();
    };

    const tone = (
      frequency: number,
      duration: number,
      volume: number,
      waveform: OscillatorType = "sine",
      endFrequency = frequency,
      startAt = 0,
    ) => {
      if (!audio || audio.state !== "running") return;
      const start = audio.currentTime + startAt;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = waveform;
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.005);
    };

    const isInteractive = (target: EventTarget | null) =>
      target instanceof Element
        ? target.closest('a, button, [role="button"], [role="link"], summary, select, label, [data-sound]')
        : null;

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !audio || audio.state !== "running") return;
      if (!isInteractive(event.target) || isInteractive(event.relatedTarget)) return;
      const now = performance.now();
      if (now - lastHoverAt < 90) return;
      lastHoverAt = now;
      tone(1050, 0.025, 0.009, "sine", 820);
    };

    const onClick = (event: MouseEvent) => {
      if (!isInteractive(event.target)) return;
      unlockAudio();
      tone(620, 0.045, 0.025, "triangle", 410);
      tone(880, 0.03, 0.012, "sine", 740, 0.022);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const typingField = target.isContentEditable || target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
      if (!typingField || (event.key.length !== 1 && event.key !== "Backspace" && event.key !== "Enter")) return;
      unlockAudio();
      const now = performance.now();
      if (now - lastTypeAt < 28) return;
      lastTypeAt = now;
      const pitch = event.key === "Enter" ? 520 : event.key === "Backspace" ? 340 : 720 + Math.random() * 100;
      tone(pitch, 0.018, 0.009, "square", pitch * 0.84);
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
