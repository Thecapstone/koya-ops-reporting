import type { WatchlistProject } from "@/lib/types";
import { formatAmount, formatNumber } from "@/lib/format";

export function WatchlistTable({ projects }: { projects: WatchlistProject[] }) {
  return <section className="card"><h3>Active project watchlist</h3><p className="card-subtitle">Projects that may need delivery or budget attention</p>
    {projects.length ? <div className="table-wrap"><table className="watch-table"><thead><tr><th>Project</th><th>Team / Owner</th><th>Status</th><th>Days to due</th><th>Budget</th><th>Utilization</th></tr></thead>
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
