import Link from "next/link";
import { Activity, ArrowLeft, CircleAlert } from "lucide-react";
import { RefreshButton } from "@/components/refresh-button";
import { WorkflowEventsTable } from "@/components/workflow-events-table";
import { getWorkflowErrors } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function WorkflowEventsPage() {
  const { events, error } = await getWorkflowErrors();
  return <main className="page-shell">
    <div className="topline">
      <div className="brand"><span className="brand-mark"><Activity size={18} /></span> EXECUTIVE OPERATIONS <span className="brand-muted"> / INTELLIGENCE</span></div>
      <div className="top-actions"><Link className="refresh-button link-button" href="/"><ArrowLeft size={14} /> Dashboard</Link><RefreshButton /></div>
    </div>
    <header className="hero"><div><p className="eyebrow">Monitoring</p><h1>Workflow events</h1><p className="subhead">Recent errors and failures recorded by workflow runs.</p></div></header>
    {error && <div className="error-banner"><CircleAlert size={14} /> {error}</div>}
    <WorkflowEventsTable events={events} error={error} />
    <p className="events-footnote">Showing error events from the latest 250 rows in <code>public.workflow_events</code>.</p>
  </main>;
}
