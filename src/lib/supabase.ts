import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { BusinessReport, DashboardData, SourceSyncState } from "@/lib/types";

export async function getDashboardData(runId?: string): Promise<DashboardData> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return { reports: [], syncStates: [], selected: null, error: "Supabase is not configured yet." };
  }

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const [reportsResult, syncResult] = await Promise.all([
    supabase.from("business_reports").select("id,run_id,period_start,period_end,created_at,kpi_data,ai_report").order("created_at", { ascending: false }).limit(10),
    supabase.from("source_sync_state").select("source,record_count,last_checked_at,last_successful_sync_at,updated_at"),
  ]);

  if (reportsResult.error || syncResult.error) {
    return { reports: [], syncStates: [], selected: null, error: reportsResult.error?.message ?? syncResult.error?.message ?? "Unable to load dashboard data." };
  }

  const reports = (reportsResult.data ?? []) as BusinessReport[];
  const syncStates = (syncResult.data ?? []) as SourceSyncState[];
  const selected = reports.find((report) => report.run_id === runId) ?? reports[0] ?? null;
  return { reports, syncStates, selected };
}
