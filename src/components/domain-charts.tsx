"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { PeopleOpsKpis, ProjectDeliveryKpis, SalesKpis, WatchlistProject } from "@/lib/types";
import { formatAmount, formatNumber } from "@/lib/format";
import { WatchlistTable } from "@/components/watchlist-table";

type TabName = "Overview" | "Sales" | "Project Delivery" | "People Ops";
const tabs: TabName[] = ["Overview", "Sales", "Project Delivery", "People Ops"];

function Metric({ label, value, foot }: { label: string; value: string; foot?: string }) {
  return <div className="metric-card"><div className="metric-label">{label}</div><div className="metric-value">{value}</div>{foot && <div className="metric-foot">{foot}</div>}</div>;
}

function salesChartData(sales: SalesKpis) {
  return Object.entries(sales.monthly_breakdown ?? {}).map(([month, metric]) => ({
    month,
    revenue: metric.revenue_won ?? 0,
    spend: metric.marketing_spend ?? 0,
  }));
}

function sourceRows(sales: SalesKpis) {
  return Object.entries(sales.revenue_by_lead_source ?? {}).map(([source, revenue]) => ({ source, revenue }));
}

function normalizeRows(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.filter((row): row is Record<string, unknown> => !!row && typeof row === "object");
  if (value && typeof value === "object") return Object.entries(value).map(([name, row]) => ({ name, ...(row && typeof row === "object" ? row : { value: row }) }));
  return [];
}

function SalesSection({ sales }: { sales: SalesKpis }) {
  const monthly = salesChartData(sales);
  const sources = sourceRows(sales).sort((a, b) => b.revenue - a.revenue);
  const maxRevenue = Math.max(...sources.map((item) => item.revenue), 1);
  return <>
    <div className="metrics-grid">
      <Metric label="Revenue won" value={formatAmount(sales.revenue_won)} foot={`${formatNumber(sales.closed_won_count)} closed won`} />
      <Metric label="Pipeline amount" value={formatAmount(sales.pipeline_amount)} foot={`${formatNumber(sales.total_leads)} total leads`} />
      <Metric label="Win rate" value={sales.win_rate_pct == null ? "—" : `${formatNumber(sales.win_rate_pct, 1)}%`} foot={`${formatNumber(sales.closed_lost_count)} closed lost`} />
      <Metric label="Cost per lead" value={formatAmount(sales.cost_per_lead)} foot={`Marketing ${formatAmount(sales.marketing_spend)}`} />
    </div>
    <div className="grid-2" style={{ marginTop: 14 }}>
      <section className="card"><h3>Revenue &amp; marketing spend</h3><p className="card-subtitle">Monthly performance, by report period</p>
        {monthly.length ? <><div className="chart-legend"><span><i className="legend-dot" style={{ background: "#4c91b8" }} />Revenue won</span><span><i className="legend-dot" style={{ background: "#b8cedb" }} />Marketing spend</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={monthly} margin={{ top: 16, right: 8, left: 0, bottom: 2 }}><CartesianGrid stroke="#edf1f4" vertical={false} /><XAxis dataKey="month" tick={{ fill: "#8c99a8", fontSize: 10 }} axisLine={false} tickLine={false} /><YAxis tick={{ fill: "#9aa5b2", fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={(value: number) => value >= 1000 ? `${Math.round(value / 1000)}k` : `${value}`} /><Tooltip formatter={(value) => formatAmount(Number(value))} contentStyle={{ border: "1px solid #e4eaf0", borderRadius: 8, fontSize: 11 }} /><Bar dataKey="revenue" name="Revenue won" fill="#4c91b8" radius={[4, 4, 0, 0]} /><Bar dataKey="spend" name="Marketing spend" fill="#b8cedb" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></> : <p className="card-subtitle">Monthly breakdown is not available.</p>}
      </section>
      <section className="card"><h3>Revenue by lead source</h3><p className="card-subtitle">Won revenue contribution</p>
        {sources.length ? <table className="bar-table"><thead><tr><th>Source</th><th>Revenue</th><th>Contribution</th></tr></thead><tbody>{sources.map(({ source, revenue }) => <tr key={source}><td>{source}</td><td>{formatAmount(revenue)}</td><td><div className="bar-track"><div className="bar-fill" style={{ width: `${Math.max(3, revenue / maxRevenue * 100)}%` }} /></div></td></tr>)}</tbody></table> : <p className="card-subtitle">Lead source breakdown is not available.</p>}
      </section>
    </div>
  </>;
}

function ProjectSection({ projects }: { projects: ProjectDeliveryKpis }) {
  const teams = normalizeRows(projects.performance_by_team);
  const duration = normalizeRows(projects.duration_vs_delay_and_cost);
  const budget = normalizeRows(projects.budget_size_impact);
  return <>
    <div className="metrics-grid">
      <Metric label="On-time completion" value={projects.on_time_completion_rate_pct == null ? "—" : `${formatNumber(projects.on_time_completion_rate_pct, 1)}%`} />
      <Metric label="Active / blocked" value={`${formatNumber(projects.active_projects)} / ${formatNumber(projects.blocked_projects)}`} foot={`${formatNumber(projects.completed_projects)} completed`} />
      <Metric label="Budget variance" value={formatAmount(projects.budget_variance)} foot={`${formatNumber(projects.over_budget_projects)} over budget`} />
      <Metric label="Average delay" value={projects.avg_delay_days == null ? "—" : `${formatNumber(projects.avg_delay_days, 1)} days`} />
    </div>
    <div className="grid-2" style={{ marginTop: 14 }}>
      <section className="card"><h3>Performance by team</h3><p className="card-subtitle">Team delivery measures from the report</p>
        {teams.length ? <div className="table-wrap"><table className="bar-table"><thead><tr><th>Team</th><th>Measures</th></tr></thead><tbody>{teams.map((team, index) => <tr key={String(team.team ?? team.name ?? index)}><td>{String(team.team ?? team.name ?? `Team ${index + 1}`)}</td><td>{Object.entries(team).filter(([key]) => !["team", "name"].includes(key)).map(([key, value]) => `${key.replaceAll("_", " ")}: ${typeof value === "number" ? formatNumber(value, 1) : String(value ?? "—")}`).join(" · ") || "—"}</td></tr>)}</tbody></table></div> : <p className="card-subtitle">Team performance data is not available.</p>}
      </section>
      <section className="card"><h3>Duration &amp; budget impact</h3><p className="card-subtitle">Risk breakdowns by project duration and budget size</p>
        {duration.length || budget.length ? <div className="grid-2">{[["Duration & delay", duration], ["Budget size", budget]].map(([title, rows]) => <div key={title as string}><div className="metric-label" style={{ marginBottom: 8 }}>{title as string}</div><table className="bar-table"><tbody>{(rows as Record<string, unknown>[]).map((row, index) => <tr key={index}><td>{String(row.bucket ?? row.name ?? row.duration_bucket ?? row.budget_bucket ?? `Group ${index + 1}`)}</td><td>{Object.entries(row).filter(([key]) => !["bucket", "name", "duration_bucket", "budget_bucket"].includes(key)).slice(0, 2).map(([key, val]) => `${key.replaceAll("_", " ")}: ${typeof val === "number" ? formatNumber(val, 1) : String(val ?? "—")}`).join(" · ")}</td></tr>)}</tbody></table></div>)}</div> : <p className="card-subtitle">Risk bucket data is not available.</p>}
      </section>
    </div>
    <div style={{ marginTop: 14 }}><WatchlistTable projects={(projects.active_project_watchlist ?? []) as WatchlistProject[]} /></div>
  </>;
}

function PeopleSection({ people }: { people: PeopleOpsKpis }) {
  return <>
    <div className="metrics-grid">
      <Metric label="Headcount start → end" value={`${formatNumber(people.active_headcount_start)} → ${formatNumber(people.active_headcount_end)}`} />
      <Metric label="Attrition rate" value={people.attrition_rate_pct == null ? "—" : `${formatNumber(people.attrition_rate_pct, 1)}%`} foot={`${formatNumber(people.exits_in_period)} exits`} />
      <Metric label="Average time to hire" value={people.avg_time_to_hire_days == null ? "—" : `${formatNumber(people.avg_time_to_hire_days, 1)} days`} />
      <Metric label="Offer acceptance time" value={people.avg_offer_acceptance_days == null ? "—" : `${formatNumber(people.avg_offer_acceptance_days, 1)} days`} />
    </div>
    <section className="card" style={{ marginTop: 14 }}><h3>Hiring funnel</h3><p className="card-subtitle">Applications through starts, with exits during this period</p>
      <div className="funnel">{[["Applications", people.applications_in_period], ["Offers accepted", people.offers_accepted_in_period], ["Starts", people.starts_in_period], ["Exits", people.exits_in_period]].map(([label, value]) => <div className="funnel-step" key={label as string}><span>{label as string}</span><strong>{formatNumber(value as number | undefined)}</strong></div>)}</div>
    </section>
  </>;
}

export function DomainCharts({ sales, projects, people }: { sales: SalesKpis; projects: ProjectDeliveryKpis; people: PeopleOpsKpis }) {
  const [active, setActive] = useState<TabName>("Overview");
  const showSales = active === "Overview" || active === "Sales";
  const showProjects = active === "Overview" || active === "Project Delivery";
  const showPeople = active === "Overview" || active === "People Ops";
  return <>
    <div className="section-heading"><div><h2>Business performance</h2><p>Operational KPIs across the organization</p></div>
      <div className="tabs" role="tablist" aria-label="Business domains">{tabs.map((tab) => <button className={`tab${active === tab ? " active" : ""}`} key={tab} onClick={() => setActive(tab)} role="tab" aria-selected={active === tab}>{tab}</button>)}</div>
    </div>
    {showSales && <section style={{ marginBottom: 28 }}><div className="section-heading"><div><h2>Sales</h2></div></div><SalesSection sales={sales} /></section>}
    {showProjects && <section style={{ marginBottom: 28 }}><div className="section-heading"><div><h2>Project delivery</h2></div></div><ProjectSection projects={projects} /></section>}
    {showPeople && <section><div className="section-heading"><div><h2>People operations</h2></div></div><PeopleSection people={people} /></section>}
  </>;
}
