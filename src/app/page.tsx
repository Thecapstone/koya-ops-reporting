import Link from "next/link";
import { Activity, CalendarDays, Database, FileClock } from "lucide-react";
import { AiInsightsPanel } from "@/components/ai-insights-panel";
import { DomainCharts } from "@/components/domain-charts";
import { ExecutiveBanner } from "@/components/executive-banner";
import { RefreshButton } from "@/components/refresh-button";
import { DateRangeFilter } from "@/components/date-range-filter";
import { SyncStatusBar } from "@/components/sync-status-bar";
import { formatDate, formatDateTime } from "@/lib/format";
import { getDashboardData, getDateBounds } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function QualityNotice({ limitations, notes }: { limitations: string[]; notes: string[] }) {
  const all = [...limitations.map((text) => ({ source: "AI limitation", text })), ...notes.map((text) => ({ source: "Data quality note", text }))];
  return <details className="quality"><summary>Data quality &amp; assumptions · {all.length} notes</summary>
    {all.length ? <ul>{all.map((item, index) => <li key={`${item.source}-${index}`}><strong>{item.source}:</strong> {item.text}</li>)}</ul> : <ul><li>No data quality limitations were reported.</li></ul>}
  </details>;
}

type HomeParams = { run_id?: string; range?: string; start_date?: string; end_date?: string };

export default async function Home({ searchParams }: { searchParams: Promise<HomeParams> }) {
  const params = await searchParams;
  const { reports, syncStates, selected, error } = await getDashboardData({ runId: params.run_id, range: params.range, startDate: params.start_date, endDate: params.end_date });
  const kpis = selected?.kpi_data;
  const sales = kpis?.sales_kpis ?? {};
  const projects = kpis?.project_delivery_kpis ?? {};
  const people = kpis?.people_ops_kpis ?? {};
  const hasDateFilter = Boolean(params.range && params.range !== "all");
  const bounds = getDateBounds({ range: params.range, startDate: params.start_date, endDate: params.end_date });
  const requestedRange = hasDateFilter && bounds.start && bounds.end ? { start: bounds.start, end: bounds.end } : undefined;
  const exactMatch = Boolean(requestedRange && selected && selected.period_start === requestedRange.start && selected.period_end === requestedRange.end);
  const generateLabel = requestedRange ? `Generate report for ${formatDate(requestedRange.start)} – ${formatDate(requestedRange.end)}` : undefined;

  return <main className="page-shell">
    <div className="topline">
      <div className="brand"><span className="brand-mark"><Activity size={18} /></span> EXECUTIVE OPERATIONS <span style={{ color: "#9aa8b7", fontWeight: 400 }}> / INTELLIGENCE</span></div>
      <div className="top-actions"><span className="period-pill"><CalendarDays size={14} /> Reporting period: {selected ? `${formatDate(selected.period_start)} – ${formatDate(selected.period_end)}` : "Awaiting first report"}</span><Link className="refresh-button link-button" href="/workflow-events">Workflow events</Link><RefreshButton /></div>
    </div>

    <header className="hero">
      <div><p className="eyebrow">Executive dashboard</p><h1>Business overview</h1><p className="subhead">A clear view of performance, delivery, and organizational health.</p></div>
      {!!reports.length && <form action="/" method="get" style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
        <input type="hidden" name="range" value={params.range ?? "all"} /><input type="hidden" name="start_date" value={params.start_date ?? ""} /><input type="hidden" name="end_date" value={params.end_date ?? ""} />
        <label className="selector-label">Report run<select name="run_id" defaultValue={selected?.run_id ?? ""}>
          {reports.map((report) => <option key={report.run_id} value={report.run_id}>{report.run_id} · {formatDate(report.created_at)}</option>)}
        </select></label><button className="refresh-button" type="submit">View</button>
      </form>}
    </header>

    <DateRangeFilter range={params.range} startDate={params.start_date} endDate={params.end_date} />

    {error && <div className="error-banner">{error}</div>}
    {requestedRange && selected && !exactMatch && <div className="range-notice">
      <span>No stored report covers exactly this range. Showing run {selected.run_id} ({formatDate(selected.period_start)} – {formatDate(selected.period_end)}).</span>
      <RefreshButton range={requestedRange} label={generateLabel} />
    </div>}
    <SyncStatusBar states={syncStates} />

    {!selected ? <section className="empty-card">
      <span className="empty-icon"><Database size={22} /></span><h2>{hasDateFilter ? "No reports match this date range" : "Waiting for your first reporting run"}</h2>
      <p>{hasDateFilter ? "No stored report falls inside this range. Choose a wider range, or ask n8n to generate one." : <>Once n8n writes a completed report to <code>public.business_reports</code>, your operational KPIs and executive insights will appear here. Connect Supabase to begin.</>}</p>
      {requestedRange && !error && <p><RefreshButton range={requestedRange} label={generateLabel} /></p>}
      {error && <p className="error-note">Connection status: {error}</p>}
    </section> : <>
      <DomainCharts sales={sales} projects={projects} people={people} descriptions={kpis?.kpi_descriptions} />
      <section className="ai-section">
        <ExecutiveBanner summary={selected.ai_report?.executive_summary} />
        <AiInsightsPanel report={selected.ai_report} />
      </section>
      <QualityNotice limitations={selected.ai_report?.data_quality_limitations ?? []} notes={kpis?.detected_data_quality_notes ?? []} />
      <div className="footer"><span>Run ID: {selected.run_id}</span><span><FileClock size={12} style={{ verticalAlign: "-2px", marginRight: 5 }} />Report generated {formatDateTime(selected.created_at)}</span></div>
    </>}
  </main>;
}
