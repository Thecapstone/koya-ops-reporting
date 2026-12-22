import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { BusinessReport, DashboardData, SourceSyncState, WorkflowEvent } from "@/lib/types";

type DashboardFilters = { runId?: string; range?: string; startDate?: string; endDate?: string };

export function getDateBounds({ range, startDate, endDate }: DashboardFilters): { start?: string; end?: string; error?: string } {
  if (range === "custom") {
    if (!startDate || !endDate) return { error: "Choose both a start date and an end date." };
    if (startDate > endDate) return { error: "Start date must be on or before the end date." };
    return { start: startDate, end: endDate };
  }

  const days = range === "30d" ? 30 : range === "60d" ? 60 : range === "90d" ? 90 : undefined;
  if (!days) return {};
  const end = new Date();
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - days);
  return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}

export async function getDashboardData(filters: DashboardFilters = {}): Promise<DashboardData> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return { reports: [], syncStates: [], selected: null, error: "Supabase is not configured yet." };
  }

  const bounds = getDateBounds(filters);
  if (bounds.error) return { reports: [], syncStates: [], selected: null, error: bounds.error };

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    // Dashboard reads must always reach Supabase when the route is refreshed.
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(15000) }),
    },
  });
  let reportsResult;
  let syncResult;
  try {
    let reportsQuery = supabase.from("business_reports").select("id,run_id,period_start,period_end,created_at,kpi_data,ai_report").order("created_at", { ascending: false }).limit(1000);
    if (bounds.start) reportsQuery = reportsQuery.gte("period_start", bounds.start);
    if (bounds.end) reportsQuery = reportsQuery.lte("period_end", bounds.end);
    [reportsResult, syncResult] = await Promise.all([
      reportsQuery,
      supabase.from("source_sync_state").select("source,record_count,last_checked_at,last_successful_sync_at,updated_at"),
    ]);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to reach Supabase.";
    return { reports: [], syncStates: [], selected: null, error: message };
  }

  if (reportsResult.error || syncResult.error) {
    return { reports: [], syncStates: [], selected: null, error: reportsResult.error?.message ?? syncResult.error?.message ?? "Unable to load dashboard data." };
  }

  const reports = (reportsResult.data ?? []) as BusinessReport[];
  const syncStates = (syncResult.data ?? []) as SourceSyncState[];
  // Prefer a report generated for exactly the requested range over one that only falls inside it.
  const exact = bounds.start && bounds.end
    ? reports.find((report) => report.period_start === bounds.start && report.period_end === bounds.end)
    : undefined;
  const selected = reports.find((report) => report.run_id === filters.runId) ?? exact ?? reports[0] ?? null;
  return { reports, syncStates, selected };
}

export type WorkflowEventsPage = {
  events: WorkflowEvent[];
  /** Rows matching the current severity filter. */
  total: number;
  /** Event count per lower-cased severity ("unknown" for empty), across the whole table. */
  severityCounts: Record<string, number>;
  page: number;
  pageSize: number;
  error?: string;
};

export async function getWorkflowEvents({ severity, page = 1, pageSize = 10 }: { severity?: string; page?: number; pageSize?: number } = {}): Promise<WorkflowEventsPage> {
  const empty = { events: [], total: 0, severityCounts: {}, page: 1, pageSize };
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return { ...empty, error: "Supabase is not configured yet." };

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(15000) }) },
  });
  try {
    // Severity column only, to count events per severity for the filter.
    const severityResult = await supabase.from("workflow_events").select("severity").limit(10000);
    if (severityResult.error) return { ...empty, error: severityResult.error.message };
    const severityCounts: Record<string, number> = {};
    for (const row of (severityResult.data ?? []) as { severity: string | null }[]) {
      const value = row.severity?.trim().toLowerCase() || "unknown";
      severityCounts[value] = (severityCounts[value] ?? 0) + 1;
    }

    const filter = severity && severity in severityCounts ? severity : undefined;
    const filteredTotal = filter ? severityCounts[filter] : Object.values(severityCounts).reduce((sum, count) => sum + count, 0);
    const lastPage = Math.max(1, Math.ceil(filteredTotal / pageSize));
    const currentPage = Math.min(Math.max(1, Math.floor(page) || 1), lastPage);
    const from = (currentPage - 1) * pageSize;

    let query = supabase.from("workflow_events")
      .select("id,run_id,period_start,period_end,event_type,severity,node,message,details,created_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });
    if (filter === "unknown") query = query.or("severity.is.null,severity.eq.");
    else if (filter) query = query.ilike("severity", filter.replace(/[\\%_]/g, (c) => `\\${c}`));
    const { data, error, count } = await query.range(from, from + pageSize - 1);
    if (error) return { ...empty, severityCounts, error: error.message };
    return { events: (data ?? []) as WorkflowEvent[], total: count ?? filteredTotal, severityCounts, page: currentPage, pageSize };
  } catch (error) {
    return { ...empty, error: error instanceof Error ? error.message : "Unable to reach Supabase." };
  }
}
