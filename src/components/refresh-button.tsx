"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useState } from "react";
import { RefreshCw } from "lucide-react";

export function RefreshButton() {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();
  const [isTriggering, setIsTriggering] = useState(false);
  const [message, setMessage] = useState("");

  async function refreshData() {
    setIsTriggering(true);
    setMessage("");
    try {
      const response = await fetch("/api/refresh-data", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to trigger the n8n workflow.");
      if (!result.updated) {
        setMessage(result.message || "Workflow started, but no new report is available yet.");
        return;
      }
      setMessage("Workflow triggered. Loading the latest report...");
      startTransition(() => router.refresh());
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to trigger the n8n workflow.");
    } finally {
      setIsTriggering(false);
    }
  }

  const busy = isTriggering || isRefreshing;

  return <span className="refresh-control">
    <button className="refresh-button" disabled={busy} onClick={refreshData} type="button">
      <RefreshCw size={14} className={busy ? "spin" : undefined} /> {busy ? "Refreshing..." : "Refresh data"}
    </button>
    {message && <span className="refresh-message" role="status">{message}</span>}
  </span>;
}
