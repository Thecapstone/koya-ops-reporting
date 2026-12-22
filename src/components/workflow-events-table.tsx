import { formatDateTime } from "@/lib/format";
import type { WorkflowEvent } from "@/lib/types";
import { HelpTip } from "@/components/help-tip";

const SEVERITY_RANK: Record<string, number> = { critical: 5, fatal: 5, high: 4, error: 4, medium: 3, warning: 3, warn: 3, low: 2, info: 1, debug: 0 };

export function severityRank(severity: string | null | undefined) {
  return SEVERITY_RANK[(severity || "").toLowerCase()] ?? 1;
}

function severityClass(severity: string | null | undefined) {
  const rank = severityRank(severity);
  return rank >= 4 ? "status-pill blocked" : rank === 3 ? "status-pill warning" : "status-pill";
}

export function WorkflowEventsTable({ events, error }: { events: WorkflowEvent[]; error?: string }) {
  if (error) return <section className="empty-card"><h2>Workflow events unavailable</h2><p>Supabase could not return Workflow Events. Check the connection and table permissions.</p></section>;
  if (!events.length) return <section className="empty-card"><h2>No workflow events found</h2><p>No events match this view in the latest Workflow Events.</p></section>;

  return <div className="card table-wrap"><table className="watch-table events-table">
    <thead><tr><th>Time<HelpTip text="When the event was recorded in Supabase." /></th><th>Severity<HelpTip text="Severity value stored on the workflow event." /></th><th>Workflow / node<HelpTip text="Workflow node associated with the event." /></th><th>Event<HelpTip text="Event message or event type recorded by the workflow." /></th><th>Run ID<HelpTip text="Workflow run identifier, when available." /></th><th>Details<HelpTip text="Additional structured details stored with the event." /></th></tr></thead>
    <tbody>{events.map((event) => <tr key={String(event.id)}>
      <td>{formatDateTime(event.created_at)}</td>
      <td><span className={severityClass(event.severity)}>{event.severity || "unknown"}</span></td>
      <td>{event.node || "Workflow"}</td>
      <td className="event-message">{event.event_type && <strong className="event-type">{event.event_type}</strong>}{event.message || (event.event_type ? null : "Workflow event")}</td>
      <td>{event.run_id || "—"}</td>
      <td>{event.details == null ? "—" : <details className="event-details"><summary>View</summary><pre>{typeof event.details === "string" ? event.details : JSON.stringify(event.details, null, 2)}</pre></details>}</td>
    </tr>)}</tbody>
  </table></div>;
}
