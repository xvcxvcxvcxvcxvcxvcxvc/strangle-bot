import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, Copy, ExternalLink, LoaderCircle, RefreshCw, ShieldAlert, Wallet } from "lucide-react";

const ADDRESS = "bc1qrnrsduazvyl8p05k6slk7ufwu2w4xyvrs64dvt";
type Transaction = { txid: string; sats: number; confirmed: boolean; blockHeight: number | null; timestamp: number | null };
type MonitorData = { address: string; transactions: Transaction[]; checkedAt: string; source: string; error?: string };

export const Route = createFileRoute("/premium")({
  head: () => ({ meta: [{ title: "Strangle Premium — Checkout" }, { name: "description", content: "Strangle Premium Bitcoin checkout preview." }] }),
  component: PremiumCheckout,
});

function PremiumCheckout() {
  const [monitor, setMonitor] = useState<MonitorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState(false);

  async function refresh() {
    try {
      const response = await fetch("/api/bitcoin/monitor", { cache: "no-store" });
      const result = await response.json() as MonitorData;
      if (!response.ok) throw new Error(result.error || "Monitor unavailable.");
      setMonitor(result);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Monitor unavailable.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 15000);
    return () => window.clearInterval(timer);
  }, []);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(ADDRESS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Clipboard access was blocked. Select and copy the address manually.");
    }
  }

  return (
    <main className="strangle-premium min-h-screen bg-[#080809] px-5 py-8 text-white sm:px-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <a href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 transition hover:text-white"><ArrowLeft size={14}/> Back to Strangle</a>
        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <section className="rounded-[28px] border border-white/10 bg-gradient-to-br from-[#171719] to-[#0c0c0d] p-6 sm:p-9">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[.25em] text-zinc-500">STRANGLE / PREMIUM</p>
            <h1 className="mt-4 text-4xl font-black tracking-[-.07em] sm:text-5xl">One payment.<br/><span className="text-zinc-500">Lifetime access.</span></h1>
            <div className="mt-8 flex items-end gap-3"><span className="text-5xl font-black tracking-[-.07em]">$5</span><span className="pb-2 text-xs text-zinc-500">USD · paid once in BTC</span></div>
            <div className="mt-8 rounded-2xl border border-white/10 bg-black/30 p-5">
              <div className="flex items-center gap-2 text-sm font-bold"><Wallet size={16}/> Bitcoin payment</div>
              <p className="mt-2 text-xs leading-6 text-zinc-500">Send Bitcoin to the address below. This is a checkout preview; payments are not automatically assigned to accounts yet.</p>
              <div className="mt-5 rounded-xl border border-white/10 bg-black/40 p-3">
                <p className="break-all font-mono text-[11px] leading-6 text-zinc-200">{ADDRESS}</p>
                <button onClick={() => void copyAddress()} className="mt-3 inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-xs font-extrabold text-black transition hover:bg-zinc-200">{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? "Copied" : "Copy BTC address"}</button>
              </div>
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-300/15 bg-amber-300/[.045] p-3 text-[11px] leading-5 text-amber-100/70"><ShieldAlert size={15} className="mt-0.5 shrink-0"/> Do not send BTC for this test. The $5 BTC conversion and account entitlement system are not connected yet.</div>
            </div>
            <button onClick={() => setPreview(!preview)} className="mt-5 w-full rounded-xl border border-white/10 bg-white/[.045] px-4 py-3 text-xs font-bold text-zinc-200 transition hover:bg-white/[.08]">{preview ? "Hide" : "Preview"} the post-checkout screen</button>
            {preview && <div className="mt-3 rounded-xl border border-emerald-300/15 bg-emerald-300/[.04] p-4"><p className="text-sm font-bold text-emerald-200">Checkout preview complete</p><p className="mt-1 text-xs leading-5 text-zinc-400">This is a visual demo only. No payment was made and Premium has not been activated.</p></div>}
          </section>

          <section className="rounded-[28px] border border-white/10 bg-[#101011] p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div><p className="font-mono text-[9px] font-bold uppercase tracking-[.24em] text-zinc-600">LIVE NETWORK VIEW</p><h2 className="mt-2 text-xl font-bold tracking-tight">Payment monitor</h2></div>
              <span className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-[9px] font-bold text-zinc-400"><span className="size-1.5 rounded-full bg-emerald-400"/> AUTO REFRESH</span>
            </div>
            <p className="mt-3 text-xs leading-6 text-zinc-500">Watching incoming transactions for your BTC address. Refreshes every 15 seconds.</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/[.07] bg-white/[.025] p-4"><p className="text-[10px] text-zinc-600">Transactions found</p><p className="mt-2 text-2xl font-bold tabular-nums">{monitor?.transactions.length ?? "—"}</p></div>
              <div className="rounded-xl border border-white/[.07] bg-white/[.025] p-4"><p className="text-[10px] text-zinc-600">Confirmed</p><p className="mt-2 text-2xl font-bold tabular-nums">{monitor?.transactions.filter(tx => tx.confirmed).length ?? "—"}</p></div>
            </div>
            <div className="mt-6 flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-zinc-500">Recent incoming</p><button onClick={() => void refresh()} className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-zinc-400 hover:text-white"><RefreshCw size={12}/> Refresh</button></div>
            {loading ? <div className="flex items-center gap-2 py-10 text-xs text-zinc-500"><LoaderCircle size={15} className="animate-spin"/> Connecting to Bitcoin explorer…</div> :
              error ? <p className="py-8 text-xs text-amber-200/70">{error}</p> :
              monitor?.transactions.length ? <div className="mt-3 space-y-2">{monitor.transactions.map(tx => <div key={tx.txid} className="rounded-xl border border-white/[.07] bg-black/20 p-3"><div className="flex items-center justify-between gap-3"><span className="font-mono text-xs font-bold">{(tx.sats / 100000000).toFixed(8)} BTC</span><span className={tx.confirmed ? "text-[9px] font-bold text-emerald-300" : "text-[9px] font-bold text-amber-200"}>{tx.confirmed ? "CONFIRMED" : "UNCONFIRMED"}</span></div><a href={`https://blockstream.info/tx/${tx.txid}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[9px] text-zinc-600 hover:text-zinc-300">View transaction <ExternalLink size={10}/></a></div>)}</div> :
              <div className="mt-3 rounded-xl border border-dashed border-white/10 px-4 py-9 text-center"><p className="text-sm font-semibold text-zinc-300">No incoming payments detected</p><p className="mt-2 text-[10px] text-zinc-600">New transactions to this address will appear here.</p></div>}
            <p className="mt-5 text-[9px] leading-5 text-zinc-700">{monitor?.checkedAt ? `Last checked ${new Date(monitor.checkedAt).toLocaleTimeString()}` : "Waiting for first check"} · Data via Blockstream Esplora</p>
            <a href={`https://blockstream.info/address/${ADDRESS}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-semibold text-zinc-500 hover:text-white">Open address in block explorer <ArrowUpRight size={12}/></a>
          </section>
        </div>
        <p className="mx-auto mt-7 max-w-3xl text-center text-[10px] leading-6 text-zinc-600">Important: this shared address monitor can show incoming transfers, but it cannot reliably identify which Discord user paid. Never use this screen alone to grant Premium. Automatic per-user invoices and secure payment verification still need to be connected.</p>
      </div>
    </main>
  );
}
