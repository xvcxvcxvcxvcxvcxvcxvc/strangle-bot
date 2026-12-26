import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft, ArrowRight, Brain, Calculator, Clock3, Dices, Gamepad2,
  Grid3X3, Keyboard, MousePointer2, Puzzle, RotateCcw, Search, Sparkles,
  Target, Trophy, Zap,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export const Route = createFileRoute("/arcade")({
  head: () => ({
    meta: [
      { title: "Arcade — Strangle" },
      { name: "description", content: "Play free browser mini-games in the Strangle Arcade." },
    ],
  }),
  component: Arcade,
});

type GameId = "reaction" | "clicker" | "memory" | "tictactoe" | "rps" | "number" | "2048" | "mines" | "typing" | "sequence";
type GameInfo = { id: GameId; name: string; description: string; category: string; icon: typeof Gamepad2; tag: string };

const GAMES: GameInfo[] = [
  { id: "reaction", name: "Reaction Test", description: "Wait for the signal. Hit it as fast as you can.", category: "Reflex", icon: Zap, tag: "Quick play" },
  { id: "clicker", name: "Click Rush", description: "How many clicks can you land in ten seconds?", category: "Reflex", icon: MousePointer2, tag: "10 seconds" },
  { id: "memory", name: "Memory Match", description: "Flip the cards and find every matching pair.", category: "Puzzle", icon: Brain, tag: "Brain game" },
  { id: "tictactoe", name: "Tic-Tac-Toe", description: "Take on the computer in a classic three-in-a-row.", category: "Classic", icon: Grid3X3, tag: "Vs computer" },
  { id: "rps", name: "Rock Paper Scissors", description: "Pick your move and see if you can beat the house.", category: "Classic", icon: Dices, tag: "Best of luck" },
  { id: "number", name: "Number Hunt", description: "Find the hidden number in as few guesses as possible.", category: "Puzzle", icon: Search, tag: "Guessing" },
  { id: "2048", name: "2048", description: "Slide, combine and build your way to 2048.", category: "Puzzle", icon: Calculator, tag: "Number puzzle" },
  { id: "mines", name: "Minesweeper", description: "Clear the board without hitting a mine.", category: "Classic", icon: Target, tag: "Careful" },
  { id: "typing", name: "Typing Sprint", description: "Race the clock and test your typing speed.", category: "Reflex", icon: Keyboard, tag: "WPM test" },
  { id: "sequence", name: "Sequence", description: "Remember the pattern and repeat it back.", category: "Brain", icon: Puzzle, tag: "Memory test" },
];

const panel = "rounded-2xl border border-white/[0.09] bg-[#101011]";
const button = "inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-white/25 hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-40";
const primary = "inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40";

function Arcade() {
  const [active, setActive] = useState<GameId | null>(null);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const categories = ["All", "Reflex", "Puzzle", "Classic", "Brain"];
  const filtered = GAMES.filter((game) => (filter === "All" || game.category === filter) && game.name.toLowerCase().includes(query.toLowerCase()));
  const selected = GAMES.find((game) => game.id === active);

  return (
    <main className="min-h-screen bg-[#080809] text-white">
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-black/85 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="flex items-center gap-3 text-lg font-extrabold tracking-tight"><span className="grid size-9 place-items-center rounded-xl border border-white/15 bg-white/[0.06]"><Gamepad2 className="size-5" /></span>strangle<span className="text-zinc-500">/ arcade</span></Link>
          <Link to="/" className={button}><ArrowLeft className="size-4" /> Back to site</Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        {active && selected ? (
          <section>
            <button onClick={() => setActive(null)} className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-zinc-400 transition hover:text-white"><ArrowLeft className="size-4" /> All games</button>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div><p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-zinc-500">STRANGLE ARCADE / {selected.category.toUpperCase()}</p><h1 className="text-4xl font-black tracking-[-0.06em] sm:text-5xl">{selected.name}</h1><p className="mt-2 text-sm text-zinc-400">{selected.description}</p></div>
              <button onClick={() => setActive(null)} className={button}>Switch game <ArrowRight className="size-4" /></button>
            </div>
            <div className={panel + " min-h-[430px] p-5 sm:p-8"}><GameStage id={active} /></div>
          </section>
        ) : (
          <>
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#171719] via-[#101011] to-[#09090a] p-7 sm:p-12">
              <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-36 size-[26rem] rounded-full border border-white/[0.06]"><div className="absolute inset-10 rounded-full border border-white/[0.06]"><div className="absolute inset-10 rounded-full border border-white/[0.06]" /></div></div>
              <div className="relative max-w-2xl">
                <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300"><Sparkles className="size-3.5" /> The Strangle Arcade</p>
                <h1 className="text-5xl font-black leading-[0.95] tracking-[-0.075em] sm:text-7xl">Take a break.<br /><span className="text-zinc-500">Play something.</span></h1>
                <p className="mt-6 max-w-lg text-sm leading-7 text-zinc-400 sm:text-base">A collection of quick games, brain teasers and friendly challenges. No downloads, no Discord connection — just pick a game and play.</p>
                <div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold text-zinc-400"><span className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">10 mini-games</span><span className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">Free to play</span><span className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">Works in browser</span></div>
              </div>
            </div>

            <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div><p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-zinc-600">THE GAME LIBRARY</p><h2 className="mt-2 text-2xl font-bold tracking-tight">Choose your game <span className="ml-2 text-sm font-medium text-zinc-600">{filtered.length} available</span></h2></div>
              <label className="flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3 text-zinc-500 sm:w-64"><Search className="size-4" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a game..." className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-600" /></label>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">{categories.map((item) => <button key={item} onClick={() => setFilter(item)} className={"rounded-full px-4 py-2 text-xs font-semibold transition " + (filter === item ? "bg-white text-black" : "border border-white/10 bg-white/[0.025] text-zinc-400 hover:text-white")}>{item}</button>)}</div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((game, index) => { const Icon = game.icon; return <button key={game.id} onClick={() => setActive(game.id)} className="group relative flex min-h-[205px] flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101011] p-6 text-left transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-[#151516]">
                <div className="flex items-start justify-between"><span className="grid size-11 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-zinc-200 transition group-hover:bg-white group-hover:text-black"><Icon className="size-5" /></span><span className="font-mono text-[10px] text-zinc-700">0{index + 1}</span></div>
                <div className="mt-7"><div className="flex items-center gap-2"><h3 className="text-lg font-bold tracking-tight">{game.name}</h3><span className="rounded-md border border-white/[0.08] px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-zinc-500">{game.tag}</span></div><p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500">{game.description}</p></div>
                <span className="absolute bottom-6 right-6 grid size-8 translate-y-2 place-items-center rounded-full bg-white text-black opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100"><ArrowRight className="size-4" /></span>
              </button>; })}
            </div>
            {filtered.length === 0 && <div className={panel + " mt-6 p-10 text-center text-sm text-zinc-500"}>No games match that search.</div>}
          </>
        )}
      </div>
      <footer className="border-t border-white/[0.07] px-5 py-7 text-center text-xs text-zinc-600">STRANGLE ARCADE <span className="mx-2 text-zinc-800">/</span> A little break from the usual.</footer>
    </main>
  );
}

function GameStage({ id }: { id: GameId }) {
  switch (id) {
    case "reaction": return <ReactionGame />;
    case "clicker": return <ClickerGame />;
    case "memory": return <MemoryGame />;
    case "tictactoe": return <TicTacToeGame />;
    case "rps": return <RpsGame />;
    case "number": return <NumberGame />;
    case "2048": return <TwentyFortyEight />;
    case "mines": return <Minesweeper />;
    case "typing": return <TypingGame />;
    case "sequence": return <SequenceGame />;
  }
}

function GameHeading({ title, subtitle, onReset }: { title: string; subtitle: string; onReset: () => void }) {
  return <div className="mb-7 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">{title}</h2><p className="mt-1 text-sm text-zinc-500">{subtitle}</p></div><button onClick={onReset} className={button}><RotateCcw className="size-4" /> Restart</button></div>;
}
function Result({ children }: { children: React.ReactNode }) { return <p className="mt-5 text-center text-sm font-semibold text-zinc-300">{children}</p>; }

function ReactionGame() {
  const [phase, setPhase] = useState<"ready" | "wait" | "go" | "done" | "early">("ready");
  const [start, setStart] = useState(0); const [score, setScore] = useState<number | null>(null);
  const reset = () => { setPhase("ready"); setScore(null); };
  useEffect(() => { if (phase !== "wait") return; const timer = window.setTimeout(() => { setStart(performance.now()); setPhase("go"); }, 1500 + Math.random() * 3000); return () => window.clearTimeout(timer); }, [phase]);
  const hit = () => { if (phase === "ready") { setPhase("wait"); return; } if (phase === "wait") { setPhase("early"); return; } if (phase === "go") { setScore(Math.round(performance.now() - start)); setPhase("done"); } };
  return <div className="mx-auto max-w-2xl"><GameHeading title="Reaction Test" subtitle="Tap the panel as soon as it turns white." onReset={reset} /><button onClick={hit} className={"grid min-h-[270px] w-full place-items-center rounded-2xl border text-center transition " + (phase === "go" ? "border-white bg-white text-black" : phase === "early" ? "border-rose-400/30 bg-rose-400/10 text-white" : "border-white/10 bg-[#080809] text-white hover:border-white/25")}><span><span className="block text-3xl font-black tracking-tight">{phase === "ready" ? "Start test" : phase === "wait" ? "Wait for it..." : phase === "go" ? "CLICK NOW" : phase === "early" ? "Too early!" : score + " ms"}</span><span className={"mt-2 block text-sm " + (phase === "go" ? "text-black/60" : "text-zinc-500")}>{phase === "ready" ? "Click to begin" : phase === "wait" ? "Don't click yet" : phase === "go" ? "As fast as you can" : phase === "early" ? "You jumped the gun. Try again." : "Your reaction time"}</span></span></button>{score !== null && <Result>{score < 220 ? "Lightning fast." : score < 300 ? "Nice reflexes." : "Keep practicing."}</Result>}</div>;
}

function ClickerGame() {
  const [running, setRunning] = useState(false); const [left, setLeft] = useState(10); const [count, setCount] = useState(0);
  useEffect(() => { if (!running) return; const t = window.setInterval(() => setLeft((v) => { if (v <= 1) { window.clearInterval(t); setRunning(false); return 0; } return v - 1; }), 1000); return () => window.clearInterval(t); }, [running]);
  const reset = () => { setRunning(false); setLeft(10); setCount(0); };
  return <div className="mx-auto max-w-xl"><GameHeading title="Click Rush" subtitle="Rack up as many clicks as possible in ten seconds." onReset={reset} /><div className={panel + " p-7 text-center"}><p className="text-sm text-zinc-500">TIME LEFT</p><p className="my-2 text-5xl font-black tabular-nums">{left}s</p><p className="mb-6 text-sm text-zinc-500">Clicks: <b className="text-white">{count}</b></p><button disabled={left === 0} onClick={() => { if (!running) setRunning(true); setCount((v) => v + 1); }} className={primary + " min-h-32 w-full text-xl"}>{left === 0 ? "Time's up" : running ? "CLICK!" : count ? "Keep going" : "Start clicking"}</button>{left === 0 && <Result>{count} clicks · {(count / 10).toFixed(1)} clicks per second</Result>}</div></div>;
}

function MemoryGame() {
  const symbols = ["◆","●","▲","✦","■","⬟","☾","✚"];
  const make = () => [...symbols, ...symbols].sort(() => Math.random() - 0.5);
  const [cards, setCards] = useState(make); const [open, setOpen] = useState<number[]>([]); const [matched, setMatched] = useState<number[]>([]); const [moves, setMoves] = useState(0);
  const reset = () => { setCards(make()); setOpen([]); setMatched([]); setMoves(0); };
  const flip = (i: number) => { if (open.length === 2 || open.includes(i) || matched.includes(i)) return; const next = [...open, i]; setOpen(next); if (next.length === 2) { setMoves((v) => v + 1); if (cards[next[0]] === cards[next[1]]) { setMatched((v) => [...v, ...next]); setOpen([]); } else window.setTimeout(() => setOpen([]), 700); } };
  return <div className="mx-auto max-w-lg"><GameHeading title="Memory Match" subtitle={matched.length === 16 ? "Every pair found. Nicely done!" : "Find all eight matching pairs."} onReset={reset} /><p className="mb-4 text-sm text-zinc-500">Moves <b className="text-white">{moves}</b> <span className="mx-2">·</span> Pairs <b className="text-white">{matched.length / 2}/8</b></p><div className="grid grid-cols-4 gap-3">{cards.map((symbol, i) => <button key={i} onClick={() => flip(i)} className={"grid aspect-square place-items-center rounded-xl border text-2xl font-bold transition " + (open.includes(i) || matched.includes(i) ? "border-white/25 bg-white text-black" : "border-white/10 bg-[#080809] text-zinc-600 hover:border-white/30")}>{open.includes(i) || matched.includes(i) ? symbol : "?"}</button>)}</div></div>;
}

function TicTacToeGame() {
  const [cells, setCells] = useState<(string | null)[]>(Array(9).fill(null)); const [turn, setTurn] = useState("X");
  const winner = getWinner(cells);
  const reset = () => { setCells(Array(9).fill(null)); setTurn("X"); };
  useEffect(() => { if (turn !== "O" || winner) return; const timer = window.setTimeout(() => { const empty = cells.map((v, i) => v === null ? i : -1).filter((i) => i >= 0); if (empty.length) { const pick = empty[Math.floor(Math.random() * empty.length)]; setCells((v) => v.map((cell, i) => i === pick ? "O" : cell)); setTurn("X"); } }, 450); return () => window.clearTimeout(timer); }, [turn, winner, cells]);
  return <div className="mx-auto max-w-sm"><GameHeading title="Tic-Tac-Toe" subtitle="You're X. The computer is O." onReset={reset} /><div className="grid grid-cols-3 gap-2">{cells.map((v, i) => <button key={i} disabled={!!v || !!winner || turn !== "X"} onClick={() => { setCells((old) => old.map((c, n) => n === i ? "X" : c)); setTurn("O"); }} className="grid aspect-square place-items-center rounded-xl border border-white/10 bg-[#080809] text-4xl font-black transition hover:border-white/30 disabled:cursor-default">{v}</button>)}</div><Result>{winner ? winner === "Draw" ? "It's a draw." : winner + " wins!" : turn === "X" ? "Your turn" : "Computer is thinking..."}</Result></div>;
}
function getWinner(c: (string | null)[]) { const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]; for (const [a,b,d] of lines) if (c[a] && c[a] === c[b] && c[a] === c[d]) return c[a]; return c.every(Boolean) ? "Draw" : null; }

function RpsGame() {
  const [choice, setChoice] = useState(""); const [cpu, setCpu] = useState(""); const [wins, setWins] = useState(0); const [losses, setLosses] = useState(0);
  const moves = ["Rock","Paper","Scissors"]; const play = (v: string) => { const c = moves[Math.floor(Math.random() * 3)]; setChoice(v); setCpu(c); if (v !== c) { if ((v === "Rock" && c === "Scissors") || (v === "Paper" && c === "Rock") || (v === "Scissors" && c === "Paper")) setWins((n) => n + 1); else setLosses((n) => n + 1); } };
  const outcome = choice === cpu ? "It's a tie." : ((choice === "Rock" && cpu === "Scissors") || (choice === "Paper" && cpu === "Rock") || (choice === "Scissors" && cpu === "Paper")) ? "You win this round!" : "Computer takes this one.";
  return <div className="mx-auto max-w-xl text-center"><GameHeading title="Rock Paper Scissors" subtitle="Choose your move. First to five wins takes the match." onReset={() => { setChoice(""); setCpu(""); setWins(0); setLosses(0); }} /><div className="mb-8 flex justify-center gap-8 text-sm"><span className="text-zinc-400">You <b className="ml-1 text-white">{wins}</b></span><span className="text-zinc-400">Computer <b className="ml-1 text-white">{losses}</b></span></div><div className="grid grid-cols-3 gap-3">{moves.map((m) => <button key={m} onClick={() => play(m)} className={button + " min-h-24 flex-col text-base"}><span className="text-2xl">{m === "Rock" ? "✊" : m === "Paper" ? "✋" : "✌️"}</span>{m}</button>)}</div>{choice && <div className={panel + " mt-6 p-5"}><p className="text-sm text-zinc-500">You picked <b className="text-white">{choice}</b> · Computer picked <b className="text-white">{cpu}</b></p><Result>{outcome}</Result></div>}</div>;
}

function NumberGame() {
  const [target, setTarget] = useState(() => 1 + Math.floor(Math.random() * 100)); const [guess, setGuess] = useState(""); const [tries, setTries] = useState(0); const [hint, setHint] = useState("Pick a number between 1 and 100.");
  const reset = () => { setTarget(1 + Math.floor(Math.random() * 100)); setGuess(""); setTries(0); setHint("Pick a number between 1 and 100."); };
  const submit = () => { const n = Number(guess); if (!Number.isInteger(n) || n < 1 || n > 100) { setHint("Enter a whole number from 1 to 100."); return; } setTries((v) => v + 1); setHint(n === target ? "You got it! New round?" : n < target ? "Too low. Go higher." : "Too high. Go lower."); setGuess(""); };
  return <div className="mx-auto max-w-md"><GameHeading title="Number Hunt" subtitle="The computer has picked a number from 1 to 100." onReset={reset} /><div className={panel + " p-7 text-center"}><p className="text-sm text-zinc-500">GUESSES</p><p className="my-2 text-5xl font-black">{tries}</p><p className="mb-6 text-sm text-zinc-400">{hint}</p><form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex gap-2"><input type="number" min="1" max="100" value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Your guess" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black px-4 py-3 text-white outline-none focus:border-white/30" /><button className={primary}>Guess</button></form></div></div>;
}

type Board = number[];
const initialBoard = (): Board => Array.from({ length: 16 }, () => 0);
function addTile(b: Board) { const empty = b.map((v,i) => v === 0 ? i : -1).filter((i) => i >= 0); if (!empty.length) return b; const n = [...b]; n[empty[Math.floor(Math.random()*empty.length)]] = Math.random() < .9 ? 2 : 4; return n; }
function slideLine(line: number[]) { const values = line.filter(Boolean); for (let i=0;i<values.length-1;i++) if (values[i] === values[i+1]) { values[i] *= 2; values.splice(i+1,1); } return [...values, ...Array(4-values.length).fill(0)]; }
function TwentyFortyEight() {
  const [board,setBoard] = useState<Board>(() => addTile(addTile(initialBoard()))); const [score,setScore] = useState(0);
  const reset = () => { setBoard(addTile(addTile(initialBoard()))); setScore(0); };
  const move = useCallback((dir: string) => { setBoard((old) => { const next = [...old]; let gained = 0; for (let line=0;line<4;line++) { let ids = Array.from({length:4},(_,i) => dir==="left" ? line*4+i : dir==="right" ? line*4+3-i : dir==="up" ? i*4+line : (3-i)*4+line); const before = ids.map((i)=>old[i]); const after = slideLine(before); after.forEach((v,j)=>{ next[ids[j]]=v; if(v>before.filter(Boolean)[j] && v>0) gained += v; }); } if (next.every((v,i)=>v===old[i])) return old; setScore((v)=>v+gained); return addTile(next); }); }, []);
  useEffect(() => { const key=(e: KeyboardEvent)=>{ const map: Record<string,string>={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"}; if(map[e.key]){e.preventDefault();move(map[e.key]);}}; window.addEventListener("keydown",key); return ()=>window.removeEventListener("keydown",key); },[move]);
  return <div className="mx-auto max-w-sm"><GameHeading title="2048" subtitle="Use your arrow keys to slide matching tiles together." onReset={reset} /><div className="mb-3 text-right text-sm text-zinc-500">Score <b className="text-white">{score}</b></div><div className="grid grid-cols-4 gap-2 rounded-xl bg-[#050506] p-2">{board.map((v,i)=><div key={i} className={"grid aspect-square place-items-center rounded-lg text-xl font-black " + (v ? "bg-white text-black" : "bg-white/[0.045] text-white")}>{v || ""}</div>)}</div><div className="mt-4 grid grid-cols-3 gap-2 sm:hidden"><span /><button className={button} onClick={()=>move("up")}>↑</button><span /><button className={button} onClick={()=>move("left")}>←</button><button className={button} onClick={()=>move("down")}>↓</button><button className={button} onClick={()=>move("right")}>→</button></div></div>;
}

function Minesweeper() {
  const [mines,setMines] = useState<number[]>([]); const [revealed,setRevealed] = useState<number[]>([]); const [flags,setFlags] = useState<number[]>([]); const [lost,setLost] = useState(false); const [won,setWon] = useState(false);
  const reset = () => { const all=Array.from({length:64},(_,i)=>i).sort(()=>Math.random()-.5); setMines(all.slice(0,10)); setRevealed([]); setFlags([]); setLost(false); setWon(false); };
  useEffect(()=>{reset();},[]);
  const adjacent = (i:number) => { const x=i%8,y=Math.floor(i/8); let n=0; for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&nx<8&&ny>=0&&ny<8&&mines.includes(ny*8+nx))n++;} return n; };
  const reveal=(i:number)=>{if(lost||won||revealed.includes(i)||flags.includes(i))return; if(mines.includes(i)){setLost(true);setRevealed(Array.from({length:64},(_,n)=>n));return;} const next=[...revealed,i];setRevealed(next);if(next.length===54)setWon(true);};
  const toggleFlag=(e:React.MouseEvent,i:number)=>{e.preventDefault();if(revealed.includes(i)||lost||won)return;setFlags((v)=>v.includes(i)?v.filter(x=>x!==i):[...v,i]);};
  return <div className="mx-auto max-w-md"><GameHeading title="Minesweeper" subtitle="Left click to reveal. Right click to flag a suspected mine." onReset={reset} /><div className="mb-3 flex justify-between text-xs text-zinc-500"><span>Mines: 10</span><span>Flags: {flags.length}</span></div><div className="grid grid-cols-8 gap-1">{Array.from({length:64},(_,i)=>{const open=revealed.includes(i),mine=mines.includes(i);return <button key={i} onClick={()=>reveal(i)} onContextMenu={(e)=>toggleFlag(e,i)} className={"aspect-square rounded-md border text-xs font-bold " +(open?"border-white/5 bg-white/[0.08] text-white":"border-white/10 bg-[#080809] text-zinc-400 hover:border-white/30")}>{open?(mine?"✹":adjacent(i)||""):(flags.includes(i)?"⚑":"")}</button>;})}</div>{lost&&<Result>Mine hit. Better luck next time.</Result>}{won&&<Result>Board cleared. You win!</Result>}</div>;
}

const SENTENCES = ["Small steps every day lead to big changes over time.","The best way to learn is to build something yourself.","Stay focused, keep moving, and enjoy the process.","Great things take time, patience, and a little curiosity."];
function TypingGame() {
  const [text,setText]=useState(""); const [started,setStarted]=useState(0); const [done,setDone]=useState(false); const [round,setRound]=useState(0);
  const target=SENTENCES[round%SENTENCES.length]; const elapsed=started?Math.max(1,(Date.now()-started)/60000):0; const wpm=started?Math.round((text.trim().split(/\s+/).filter(Boolean).length/elapsed)||0):0;
  const reset=()=>{setText("");setStarted(0);setDone(false);setRound(v=>v+1);};
  return <div className="mx-auto max-w-2xl"><GameHeading title="Typing Sprint" subtitle="Type the sentence below as quickly and accurately as you can." onReset={reset} /><div className={panel+" p-6"}><p className="text-lg leading-8 text-zinc-400">{target.split("").map((ch,i)=><span key={i} className={i<text.length?(text[i]===ch?"text-white":"rounded bg-white/20 text-white"):""}>{ch}</span>)}</p><textarea autoFocus value={text} disabled={done} onChange={e=>{if(!started)setStarted(Date.now());setText(e.target.value);if(e.target.value===target)setDone(true);}} placeholder="Start typing here..." className="mt-6 min-h-28 w-full resize-none rounded-xl border border-white/10 bg-black/40 p-4 text-sm leading-7 text-white outline-none placeholder:text-zinc-700 focus:border-white/30" /><div className="mt-4 flex justify-between text-xs text-zinc-500"><span>{text.length}/{target.length} characters</span><span>{wpm} WPM</span></div>{done&&<Result>Finished! {wpm} words per minute.</Result>}</div></div>;
}

function SequenceGame() {
  const [sequence,setSequence]=useState<number[]>([]); const [step,setStep]=useState(0); const [playing,setPlaying]=useState(false); const [showPattern,setShowPattern]=useState(false); const [message,setMessage]=useState("Start the sequence and repeat it.");
  useEffect(()=>{if(!showPattern)return;const timer=window.setTimeout(()=>setShowPattern(false),Math.max(1100,sequence.length*430));return()=>window.clearTimeout(timer);},[showPattern,sequence]);
  const start=()=>{setSequence([Math.floor(Math.random()*4)]);setStep(0);setPlaying(true);setShowPattern(true);setMessage("Memorize the pattern...");};
  const choose=(n:number)=>{if(!playing||showPattern)return;if(sequence[step]!==n){setPlaying(false);setMessage("Not quite. You reached level "+sequence.length+".");return;}if(step===sequence.length-1){setSequence([...sequence,Math.floor(Math.random()*4)]);setStep(0);setShowPattern(true);setMessage("Correct! Memorize the next pattern.");}else setStep(step+1);};
  const colors=["bg-zinc-100","bg-zinc-400","bg-zinc-600","bg-zinc-800"];
  return <div className="mx-auto max-w-sm text-center"><GameHeading title="Sequence" subtitle="Remember the order and repeat it." onReset={()=>{setSequence([]);setStep(0);setPlaying(false);setShowPattern(false);setMessage("Start the sequence and repeat it.");}} /><p className="mb-5 text-sm text-zinc-400">{message}</p>{showPattern&&<p className="mb-3 text-xs font-semibold text-zinc-500">WATCH: {sequence.map((n)=>n+1).join(" · ")}</p>}<div className="mx-auto grid max-w-[270px] grid-cols-2 gap-3">{colors.map((c,i)=><button key={i} onClick={()=>choose(i)} disabled={!playing||showPattern} className={"aspect-square rounded-2xl border border-white/10 "+c+" opacity-80 transition hover:opacity-100 active:scale-95 disabled:opacity-40"} aria-label={"Tile "+(i+1)} />)}</div><p className="my-5 text-sm text-zinc-500">Level <b className="text-white">{sequence.length}</b></p><button onClick={start} className={primary}>{playing?"Restart sequence":"Start game"}</button></div>;
}
