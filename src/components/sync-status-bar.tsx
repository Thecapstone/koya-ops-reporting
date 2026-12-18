import { relativeTime } from "@/lib/format";
import type { SourceSyncState } from "@/lib/types";

const sources = [
  { key: "sales", label: "Sales" },
  { key: "project_delivery", label: "Project Delivery" },
  { key: "people_ops", label: "People Ops" },
];

export function SyncStatusBar({ states }: { states: SourceSyncState[] }) {
  return <div className="sync-bar">{sources.map(({ key, label }) => {
    const state = states.find((item) => item.source.toLowerCase() === key);
    const changedAt = state?.updated_at;
    const stale = Boolean(changedAt && Date.now() - new Date(changedAt).getTime() > 7 * 86_400_000);
    return <div className={`sync-card${stale ? " stale" : ""}`} key={key}>
      <div className="sync-source"><span className="sync-dot" /><span>{label}</span></div>
      <div className="sync-meta"><span>{state?.record_count ?? 0} records</span><br />Updated {relativeTime(changedAt)}{stale && <span className="stale-tag">Stale &gt; 7d</span>}</div>
    </div>;
  })}</div>;
}
