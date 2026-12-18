import { CheckCircle2, ChevronDown } from "lucide-react";
import type { AiReport } from "@/lib/types";

export function AiInsightsPanel({ report }: { report: AiReport | null | undefined }) {
  const risks = report?.risks ?? [];
  const actions = report?.recommended_actions ?? [];
  const trends = report?.trends_and_anomalies ?? [];
  return <section className="ai-insights">
    <div className="section-heading"><div><h2>AI insights &amp; decisions</h2><p>Expand a section to review the analysis</p></div></div>
    <details className="insight-disclosure">
      <summary className="insight-toggle"><span>Risk register</span><span className="disclosure-count">{risks.length} {risks.length === 1 ? "risk" : "risks"}</span><span className="disclosure-cue"><ChevronDown size={15} /></span></summary>
      <div className="disclosure-content">
        {risks.length ? <div className="risk-list">{risks.map((risk, index) => {
          const severity = risk.severity ?? "Medium";
          const level = severity.toLowerCase();
          return <article className={`risk-card ${level}`} key={`${risk.domain}-${index}`}>
            <div className="risk-head"><span className="risk-domain">{risk.domain || "Business risk"}</span><span className={`severity ${level}`}>{severity} priority</span></div>
            <p>{risk.risk_description || "No description provided."}</p>
            {!!risk.supporting_metrics?.length && <div className="tag-list">{risk.supporting_metrics.map((metric, i) => <span className="metric-tag" key={`${metric}-${i}`}>{metric}</span>)}</div>}
          </article>;
        })}</div> : <p className="card-subtitle">No risks were included in this reporting run.</p>}
      </div>
    </details>
    <details className="insight-disclosure">
      <summary className="insight-toggle"><span>Recommended action plan</span><span className="disclosure-count">{actions.length} {actions.length === 1 ? "action" : "actions"}</span><span className="disclosure-cue"><ChevronDown size={15} /></span></summary>
      <div className="disclosure-content">
        {actions.length ? <div className="action-list">{actions.map((action, index) => <article className="action-card" key={`${action.target_team}-${index}`}>
          <CheckCircle2 className="check-icon" size={17} />
          <div><div className="action-meta"><span className="priority">{action.priority || "Short-Term"}</span><span className="team">{action.target_team || "Leadership"}</span></div>
            <p className="action-title">{action.action || "Action not specified."}</p><p>{action.expected_impact || "Expected impact not specified."}</p></div>
        </article>)}</div> : <p className="card-subtitle">Recommended actions will appear when available.</p>}
      </div>
    </details>
    <details className="insight-disclosure">
      <summary className="insight-toggle"><span>Trends &amp; anomalies</span><span className="disclosure-count">{trends.length} {trends.length === 1 ? "finding" : "findings"}</span><span className="disclosure-cue"><ChevronDown size={15} /></span></summary>
      <div className="disclosure-content">
        {trends.length ? <div className="grid-2">{trends.map((trend, index) => <article className="trend-card" key={`${trend.domain}-${index}`}>
          <div className="trend-domain">{trend.domain || "Business"}</div>
          <p><span className="fact-label">Observation</span>{trend.observation || "No observation provided."}</p>
          <p><span className="hypothesis-label">Interpretation</span>{trend.interpretation || "No interpretation provided."}</p>
        </article>)}</div> : <p className="card-subtitle">Trends will appear when available.</p>}
      </div>
    </details>
  </section>;
}
