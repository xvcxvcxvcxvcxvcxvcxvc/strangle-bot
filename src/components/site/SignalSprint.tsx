import { useEffect, useRef, useState } from "react";
import { Gamepad2, RotateCcw, Target, Trophy, Zap } from "lucide-react";

const ROUND_SECONDS = 20;

export function SignalSprint() {
  const [playing, setPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [target, setTarget] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [finished, setFinished] = useState(false);
  const startedAt = useRef(0);

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem("strangle-signal-sprint-best") || 0);
      setBest(Number.isFinite(saved) && saved >= 0 ? saved : 0);
    } catch {
      // The game still works when browser storage is unavailable.
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, ROUND_SECONDS - Math.floor((Date.now() - startedAt.current) / 1000));
      setTimeLeft((current) => (current === remaining ? current : remaining));
      if (remaining <= 0) {
        setPlaying(false);
        setFinished(true);
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [playing]);

  function startGame() {
    startedAt.current = Date.now();
    setScore(0);
    setStreak(0);
    setHits(0);
    setMisses(0);
    setTimeLeft(ROUND_SECONDS);
    setTarget(Math.floor(Math.random() * 9));
    setFinished(false);
    setPlaying(true);
  }

  function hitTarget(index: number) {
    if (!playing) return;
    if (index !== target) {
      setMisses((value) => value + 1);
      setStreak(0);
      return;
    }
    setHits((value) => value + 1);
    setStreak((value) => {
      const next = value + 1;
      setScore((points) => points + 10 + Math.min(next - 1, 10) * 2);
      return next;
    });
    setTarget((current) => {
      let next = Math.floor(Math.random() * 9);
      while (next === current) next = Math.floor(Math.random() * 9);
      return next;
    });
  }

  useEffect(() => {
    if (!finished) return;
    setBest((current) => {
      const next = Math.max(current, score);
      try {
        window.localStorage.setItem("strangle-signal-sprint-best", String(next));
      } catch {
        // Keep the in-memory best even if storage is blocked.
      }
      return next;
    });
  }, [finished, score]);

  return (
    <section id="play" data-reveal="up" className="mx-auto max-w-[1440px] scroll-mt-20 px-6 py-24 sm:px-8 sm:py-28">
      <div className="overflow-hidden rounded-[2rem] border border-white/[0.1] bg-[#0b0b0c] shadow-[0_30px_100px_rgba(0,0,0,0.45)]">
        <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col justify-center border-b border-white/[0.07] p-7 sm:p-10 lg:border-b-0 lg:border-r">
            <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-zinc-500"><Gamepad2 className="size-4"/> STRANGLE ARCADE / 001</p>
            <h2 className="mt-5 text-4xl font-black tracking-[-0.06em] text-white sm:text-5xl">Signal Sprint.</h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-zinc-400">A quick reaction challenge. Hit the glowing target, build a streak and beat your personal best before the timer runs out.</p>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"><p className="flex items-center gap-2 text-xs text-zinc-500"><Trophy className="size-3.5"/> Personal best</p><p className="mt-2 text-2xl font-bold tabular-nums text-white">{best}</p></div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"><p className="flex items-center gap-2 text-xs text-zinc-500"><Zap className="size-3.5"/> Current streak</p><p className="mt-2 text-2xl font-bold tabular-nums text-white">{streak}</p></div>
            </div>
            <p className="mt-5 text-[11px] text-zinc-600">Your best score is saved on this device only.</p>
          </div>

          <div className="p-5 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Live round</p><p className="mt-1 text-sm text-zinc-300">{playing ? "Find the target. Stay sharp." : finished ? "Round complete." : "Ready when you are."}</p></div>
              <div className={`rounded-xl border px-4 py-2 text-right ${timeLeft <= 5 && playing ? "border-white/30 bg-white/10" : "border-white/10 bg-white/[0.035]"}`}><p className="text-[10px] uppercase tracking-widest text-zinc-500">Time</p><p className="font-mono text-xl font-bold tabular-nums text-white">{String(timeLeft).padStart(2, "0")}s</p></div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {[["SCORE", score], ["HITS", hits], ["MISSES", misses]].map(([label, value]) => <div key={label} className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"><p className="text-[9px] font-bold tracking-[0.18em] text-zinc-600">{label}</p><p className="mt-1 text-lg font-bold tabular-nums text-white">{value}</p></div>)}
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-white/[0.07] bg-black/40 p-3 sm:gap-3 sm:p-4">
              {Array.from({ length: 9 }, (_, index) => (
                <button key={index} type="button" disabled={!playing} onClick={() => hitTarget(index)} aria-label={playing && target === index ? "Hit glowing target" : "Target slot"} className={`aspect-square rounded-xl border transition-all duration-150 ${playing && target === index ? "scale-[0.96] border-white bg-white text-black shadow-[0_0_35px_rgba(255,255,255,0.35)]" : "border-white/[0.06] bg-white/[0.025] text-zinc-700"} ${playing ? "cursor-crosshair hover:border-white/30" : "cursor-default"}`}>
                  {playing && target === index ? <Target className="mx-auto size-7 sm:size-8"/> : <span className="text-xs font-mono">{String(index + 1).padStart(2, "0")}</span>}
                </button>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-zinc-600">{finished ? `You scored ${score} points in 20 seconds.` : playing ? "Wrong slot? No points — your streak resets." : "20 seconds · +10 points per hit · streak bonus"}</p>
              <button type="button" onClick={startGame} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-black transition hover:bg-zinc-200"><RotateCcw className="size-4"/>{playing ? "Restart round" : finished ? "Play again" : "Start game"}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
