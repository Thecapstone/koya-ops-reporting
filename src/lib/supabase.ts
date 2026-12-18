import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { BusinessReport, DashboardData, SourceSyncState, WorkflowEvent } from "@/lib/types";

type DashboardFilters = { runId?: string; range?: string; startDate?: string; endDate?: string };

function getDateBounds({ range, startDate, endDate }: DashboardFilters): { start?: string; end?: string; error?: string } {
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
  const selected = reports.find((report) => report.run_id === filters.runId) ?? reports[0] ?? null;
  return { reports, syncStates, selected };
}

export async function getWorkflowErrors(): Promise<{ events: WorkflowEvent[]; error?: string }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return { events: [], error: "Supabase is not configured yet." };

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(15000) }) },
  });
  try {
    const { data, error } = await supabase.from("workflow_events")
      .select("id,run_id,period_start,period_end,event_type,severity,node,message,details,created_at")
      .order("created_at", { ascending: false }).limit(250);
    if (error) return { events: [], error: error.message };
    const events = ((data ?? []) as WorkflowEvent[]).filter((event) =>
      /error|critical|fatal|exception|fail/i.test(`${event.severity ?? ""} ${event.event_type ?? ""} ${event.message ?? ""}`),
    );
    return { events };
  } catch (error) {
    return { events: [], error: error instanceof Error ? error.message : "Unable to reach Supabase." };
  }
}
