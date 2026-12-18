import type { WatchlistProject } from "@/lib/types";
import { formatAmount, formatNumber } from "@/lib/format";
import { HelpTip } from "@/components/help-tip";

export function WatchlistTable({ projects }: { projects: WatchlistProject[] }) {
  return <section className="card"><h3>Active project watchlist</h3><p className="card-subtitle">Projects that may need delivery or budget attention</p>
    {projects.length ? <div className="table-wrap"><table className="watch-table"><thead><tr><th>Project<HelpTip text="Project name or ID from the project delivery report." /></th><th>Team / Owner<HelpTip text="Team and owner associated with the project." /></th><th>Status<HelpTip text="Current project status recorded in the report." /></th><th>Days to due<HelpTip text="Calendar days between the report date and the project due date. Negative values indicate overdue projects." /></th><th>Budget<HelpTip text="Actual project cost compared with budgeted cost." /></th><th>Utilization<HelpTip text="Actual cost divided by budgeted cost, multiplied by 100." /></th></tr></thead>
      <tbody>{projects.map((project, index) => {
        const blocked = (project.status || "").toLowerCase().includes("block");
        const utilization = project.budget_utilization_pct;
        const over = utilization != null && utilization > 90;
        return <tr className={blocked || over ? "blocked" : ""} key={project.project_id || index}>
          <td><strong>{project.project_name || project.project_id || "Unnamed project"}</strong></td>
          <td>{[project.team, project.owner].filter(Boolean).join(" / ") || "—"}</td>
          <td><span className={`status-pill${blocked ? " blocked" : ""}`}>{project.status || "Unknown"}</span></td>
          <td>{formatNumber(project.days_until_due)}</td>
          <td>{formatAmount(project.actual_cost)} / {formatAmount(project.budgeted_cost)}</td>
          <td className="util-cell"><strong style={{ color: over ? "#bd6657" : undefined }}>{formatNumber(utilization)}%</strong><div className="bar-track"><div className="bar-fill" style={{ width: `${Math.min(100, Math.max(0, utilization ?? 0))}%`, background: over ? "#d97866" : undefined }} /></div></td>
        </tr>;
      })}</tbody></table></div> : <p className="card-subtitle">No active project watchlist items.</p>}
  </section>;
}
