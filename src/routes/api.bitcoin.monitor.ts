import { createFileRoute } from "@tanstack/react-router";

const RECEIVING_ADDRESS = "bc1qrnrsduazvyl8p05k6slk7ufwu2w4xyvrs64dvt";
const API_BASE = "https://blockstream.info/api";

type EsploraTx = {
  txid: string;
  status: { confirmed: boolean; block_height?: number; block_time?: number };
  vout: Array<{ scriptpubkey_address?: string; value: number }>;
};

export const Route = createFileRoute("/api/bitcoin/monitor")({
  server: {
    handlers: {
      GET: async () => {
        const headers = { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "same-origin" };
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 9000);
          let response: Response;
          try {
            response = await fetch(
              `${API_BASE}/address/${RECEIVING_ADDRESS}/txs`,
              { headers: { Accept: "application/json" }, signal: controller.signal },
            );
          } finally {
            clearTimeout(timeout);
          }
          if (!response.ok) {
            return Response.json({ error: "The Bitcoin explorer is temporarily unavailable." }, { status: 502, headers });
          }
          const transactions = await response.json() as EsploraTx[];
          const incoming = transactions.flatMap((tx) => {
            const sats = tx.vout
              .filter((output) => output.scriptpubkey_address === RECEIVING_ADDRESS)
              .reduce((sum, output) => sum + output.value, 0);
            return sats > 0 ? [{
              txid: tx.txid,
              sats,
              confirmed: Boolean(tx.status?.confirmed),
              blockHeight: tx.status?.block_height ?? null,
              timestamp: tx.status?.block_time ?? null,
            }] : [];
          });
          return Response.json({
            address: RECEIVING_ADDRESS,
            transactions: incoming.slice(0, 20),
            checkedAt: new Date().toISOString(),
            source: "Blockstream Esplora",
          }, { headers });
        } catch {
          return Response.json({ error: "Couldn't reach the Bitcoin network monitor. Try refreshing." }, { status: 502, headers });
        }
      },
    },
  },
});
