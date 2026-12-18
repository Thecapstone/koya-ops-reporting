import { ChevronDown, Sparkles } from "lucide-react";

export function ExecutiveBanner({ summary }: { summary?: string }) {
  return <details className="insight-disclosure">
    <summary className="insight-toggle"><span><Sparkles size={15} /> Executive summary</span><span className="disclosure-cue"><ChevronDown size={15} /></span></summary>
    <div className="summary-card">
      <div className="summary-rail" />
      <div className="summary-content"><Sparkles className="summary-icon" size={18} />
        <div><h2>Executive Summary</h2><p>{summary || "An executive summary is not available for this report."}</p></div>
      </div>
    </div>
  </details>;
}
