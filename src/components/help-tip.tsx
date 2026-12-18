import { CircleHelp } from "lucide-react";

export function HelpTip({ text }: { text: string }) {
  return <details className="help-tip">
    <summary aria-label="Show calculation details"><CircleHelp size={13} /></summary>
    <span className="help-tip-popover">{text}</span>
  </details>;
}
