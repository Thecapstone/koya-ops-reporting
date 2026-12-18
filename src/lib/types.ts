export type MonthlyMetric = {
  leads?: number;
  won_count?: number;
  revenue_won?: number;
  marketing_spend?: number;
};

export type SalesKpis = {
  total_leads?: number;
  closed_won_count?: number;
  closed_lost_count?: number;
  pipeline_amount?: number;
  revenue_won?: number;
  win_rate_pct?: number;
  marketing_spend?: number;
  cost_per_lead?: number;
  revenue_by_lead_source?: Record<string, number>;
  monthly_breakdown?: Record<string, MonthlyMetric>;
};

export type PeopleOpsKpis = {
  active_headcount_start?: number;
  active_headcount_end?: number;
  applications_in_period?: number;
  offers_accepted_in_period?: number;
  starts_in_period?: number;
  exits_in_period?: number;
  attrition_rate_pct?: number;
  avg_time_to_hire_days?: number;
  avg_offer_acceptance_days?: number;
};

export type WatchlistProject = {
  project_id?: string;
  project_name?: string;
  team?: string;
  owner?: string;
  status?: string;
  days_elapsed?: number;
  days_until_due?: number;
  budgeted_cost?: number;
  actual_cost?: number;
  budget_utilization_pct?: number;
};

export type ProjectDeliveryKpis = {
  active_projects?: number;
  blocked_projects?: number;
  completed_projects?: number;
  on_time_completion_rate_pct?: number;
  avg_delay_days?: number;
  budget_variance?: number;
  over_budget_projects?: number;
  performance_by_team?: unknown;
  performance_by_owner?: unknown;
  duration_vs_delay_and_cost?: unknown;
  budget_size_impact?: unknown;
  monthly_completion_trends?: unknown;
  active_project_watchlist?: WatchlistProject[];
};

export type KpiData = {
  period?: { start?: string; end?: string; as_of_date?: string };
  kpi_descriptions?: Partial<Record<"sales_kpis" | "people_ops_kpis" | "project_delivery_kpis", Record<string, string>>>;
  sales_kpis?: SalesKpis;
  people_ops_kpis?: PeopleOpsKpis;
  project_delivery_kpis?: ProjectDeliveryKpis;
  detected_data_quality_notes?: string[];
};

export type AiReport = {
  executive_summary?: string;
  trends_and_anomalies?: { domain?: string; observation?: string; interpretation?: string }[];
  risks?: { severity?: "High" | "Medium" | "Low"; domain?: string; risk_description?: string; supporting_metrics?: string[] }[];
  recommended_actions?: { priority?: "Immediate" | "Short-Term"; target_team?: string; action?: string; expected_impact?: string }[];
  data_quality_limitations?: string[];
};

export type BusinessReport = {
  id: string;
  run_id: string;
  period_start: string;
  period_end: string;
  created_at: string;
  kpi_data: KpiData | null;
  ai_report: AiReport | null;
};

export type SourceSyncState = {
  source: string;
  record_count: number | null;
  last_checked_at: string | null;
  last_successful_sync_at: string | null;
  updated_at: string | null;
};

export type DashboardData = {
  reports: BusinessReport[];
  syncStates: SourceSyncState[];
  selected: BusinessReport | null;
  error?: string;
};

export type WorkflowEvent = {
  id: string | number;
  run_id: string | null;
  period_start: string | null;
  period_end: string | null;
  event_type: string | null;
  severity: string | null;
  node: string | null;
  message: string | null;
  details: unknown;
  created_at: string;
};
