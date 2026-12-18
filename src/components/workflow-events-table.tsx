import { formatDateTime } from "@/lib/format";
import type { WorkflowEvent } from "@/lib/types";
import { HelpTip } from "@/components/help-tip";

export function WorkflowEventsTable({ events, error }: { events: WorkflowEvent[]; error?: string }) {
  if (error) return <section className="empty-card"><h2>Workflow events unavailable</h2><p>Supabase could not return Workflow Events. Check the connection and table permissions.</p></section>;
  if (!events.length) return <section className="empty-card"><h2>No workflow errors found</h2><p>Errors recorded in the latest Workflow Events have not been found.</p></section>;

  return <div className="card table-wrap"><table className="watch-table events-table">
    <thead><tr><th>Time<HelpTip text="When the event was recorded in Supabase." /></th><th>Severity<HelpTip text="Severity value stored on the workflow event." /></th><th>Workflow / node<HelpTip text="Workflow node associated with the event." /></th><th>Event<HelpTip text="Event message or event type recorded by the workflow." /></th><th>Run ID<HelpTip text="Workflow run identifier, when available." /></th><th>Details<HelpTip text="Additional structured details stored with the event." /></th></tr></thead>
    <tbody>{events.map((event) => <tr key={String(event.id)}>
      <td>{formatDateTime(event.created_at)}</td>
      <td><span className="status-pill blocked">{event.severity || "Error"}</span></td>
      <td>{event.node || "Workflow"}</td>
      <td className="event-message">{event.message || event.event_type || "Workflow error"}</td>
      <td>{event.run_id || "—"}</td>
      <td>{event.details == null ? "—" : <details className="event-details"><summary>View</summary><pre>{typeof event.details === "string" ? event.details : JSON.stringify(event.details, null, 2)}</pre></details>}</td>
    </tr>)}</tbody>
  </table></div>;
}
