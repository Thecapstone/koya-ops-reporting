"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useState } from "react";
import { RefreshCw } from "lucide-react";

type RefreshButtonProps = {
  /** When given, n8n generates a report for exactly this period. */
  range?: { start: string; end: string };
  label?: string;
};

export function RefreshButton({ range, label = "Refresh data" }: RefreshButtonProps) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();
  const [isTriggering, setIsTriggering] = useState(false);
  const [message, setMessage] = useState("");

  async function refreshData() {
    setIsTriggering(true);
    setMessage("");
    try {
      const response = await fetch("/api/refresh-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(range ? { custom_start: range.start, custom_end: range.end } : {}),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to trigger the n8n workflow.");
      if (!result.updated) {
        setMessage(result.message || "Workflow started, but no new report is available yet.");
        return;
      }
      setMessage(result.unchanged ? "Data is unchanged; showing the existing report." : "Workflow finished. Loading the report...");
      startTransition(() => {
        if (range && result.run_id) {
          const query = new URLSearchParams(window.location.search);
          query.set("run_id", String(result.run_id));
          router.push(`/?${query.toString()}`);
        } else {
          router.refresh();
        }
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to trigger the n8n workflow.");
    } finally {
      setIsTriggering(false);
    }
  }

  const busy = isTriggering || isRefreshing;

  return <span className="refresh-control">
    <button className="refresh-button" disabled={busy} onClick={refreshData} type="button">
      <RefreshCw size={14} className={busy ? "spin" : undefined} /> {busy ? "Running workflow..." : label}
    </button>
    {message && <span className="refresh-message" role="status">{message}</span>}
  </span>;
}
