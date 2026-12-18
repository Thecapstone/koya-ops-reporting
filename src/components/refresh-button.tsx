"use client";

import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function RefreshButton() {
  const router = useRouter();
  return <button className="refresh-button" onClick={() => router.refresh()} type="button"><RefreshCw size={14} /> Refresh data</button>;
}
