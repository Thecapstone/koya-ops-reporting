import Link from "next/link";
import { Activity, ArrowLeft, ChevronLeft, ChevronRight, CircleAlert } from "lucide-react";
import { RefreshButton } from "@/components/refresh-button";
import { WorkflowEventsTable, severityRank } from "@/components/workflow-events-table";
import { getWorkflowEvents } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

type EventsParams = { severity?: string; page?: string };

function eventsHref(severity: string, page: number) {
  const query = new URLSearchParams();
  if (severity !== "all") query.set("severity", severity);
  if (page > 1) query.set("page", String(page));
  const text = query.toString();
  return text ? `/workflow-events?${text}` : "/workflow-events";
}

/** Page numbers to show, with null standing for a gap ("…"). */
function pageList(current: number, last: number): (number | null)[] {
  const wanted = new Set([1, last, current - 1, current, current + 1].filter((page) => page >= 1 && page <= last));
  const pages = [...wanted].sort((a, b) => a - b);
  const list: (number | null)[] = [];
  pages.forEach((page, index) => {
    if (index > 0 && page - pages[index - 1] > 1) list.push(null);
    list.push(page);
  });
  return list;
}

export default async function WorkflowEventsPage({ searchParams }: { searchParams: Promise<EventsParams> }) {
  const params = await searchParams;
  const requestedSeverity = params.severity?.toLowerCase();
  const { events, total, severityCounts, page, error } = await getWorkflowEvents({
    severity: requestedSeverity,
    page: Number(params.page) || 1,
    pageSize: PAGE_SIZE,
  });

  const severities = Object.keys(severityCounts).sort((a, b) => severityRank(b) - severityRank(a) || a.localeCompare(b));
  const allCount = Object.values(severityCounts).reduce((sum, count) => sum + count, 0);
  const selected = requestedSeverity && requestedSeverity in severityCounts ? requestedSeverity : "all";
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const firstShown = total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastShown = Math.min(page * PAGE_SIZE, total);

  return <main className="page-shell">
    <div className="topline">
      <div className="brand"><span className="brand-mark"><Activity size={18} /></span> EXECUTIVE OPERATIONS <span className="brand-muted"> / INTELLIGENCE</span></div>
      <div className="top-actions"><Link className="refresh-button link-button" href="/"><ArrowLeft size={14} /> Dashboard</Link><RefreshButton /></div>
    </div>
    <header className="hero"><div><p className="eyebrow">Monitoring</p><h1>Workflow events</h1><p className="subhead">Everything recorded by workflow runs, newest first.</p></div></header>
    {error && <div className="error-banner"><CircleAlert size={14} /> {error}</div>}
    {!error && allCount > 0 && <nav className="severity-filter" aria-label="Filter by severity">
      <Link className={selected === "all" ? "severity-chip active" : "severity-chip"} href={eventsHref("all", 1)}>All <span>{allCount}</span></Link>
      {severities.map((severity) => <Link key={severity} className={selected === severity ? "severity-chip active" : "severity-chip"} href={eventsHref(severity, 1)}>
        {severity} <span>{severityCounts[severity]}</span>
      </Link>)}
    </nav>}
    <WorkflowEventsTable events={events} error={error} />
    {!error && total > 0 && <nav className="pagination" aria-label="Workflow events pages">
      <span className="pagination-summary">Showing {firstShown}–{lastShown} of {total}</span>
      <span className="pagination-links">
        {page > 1
          ? <Link className="page-link" href={eventsHref(selected, page - 1)} aria-label="Previous page"><ChevronLeft size={14} /> Previous</Link>
          : <span className="page-link disabled" aria-disabled="true"><ChevronLeft size={14} /> Previous</span>}
        {pageList(page, lastPage).map((item, index) => item === null
          ? <span key={`gap-${index}`} className="page-gap">…</span>
          : <Link key={item} className={item === page ? "page-link active" : "page-link"} href={eventsHref(selected, item)} aria-current={item === page ? "page" : undefined}>{item}</Link>)}
        {page < lastPage
          ? <Link className="page-link" href={eventsHref(selected, page + 1)} aria-label="Next page">Next <ChevronRight size={14} /></Link>
          : <span className="page-link disabled" aria-disabled="true">Next <ChevronRight size={14} /></span>}
      </span>
    </nav>}
    <p className="events-footnote">Events from <code>public.workflow_events</code>, {PAGE_SIZE} per page. Runs that crash before reaching a logging node record no event.</p>
  </main>;
}
