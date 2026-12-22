"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type DateRangeFilterProps = { range?: string; startDate?: string; endDate?: string };

function presetDates(range: string) {
  const days = range === "30d" ? 30 : range === "60d" ? 60 : range === "90d" ? 90 : undefined;
  if (!days) return undefined;
  const end = new Date();
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - days);
  return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}

/** Filters the reports already stored in Supabase. It never triggers n8n: generating a report is a separate action. */
export function DateRangeFilter({ range = "all", startDate, endDate }: DateRangeFilterProps) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  function applyRange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const form = new FormData(event.currentTarget);
    const selectedRange = String(form.get("range") ?? "all");
    const dates = selectedRange === "custom"
      ? { start: String(form.get("start_date") ?? ""), end: String(form.get("end_date") ?? "") }
      : presetDates(selectedRange);

    if (selectedRange === "custom" && (!dates?.start || !dates.end)) {
      setMessage("Choose both a start date and an end date.");
      return;
    }
    if (dates && dates.start > dates.end) {
      setMessage("Start date must be on or before the end date.");
      return;
    }

    if (selectedRange === "all" || !dates) {
      router.push("/");
      return;
    }
    const query = new URLSearchParams({ range: selectedRange, start_date: dates.start, end_date: dates.end });
    router.push(`/?${query.toString()}`);
  }

  return <div>
    <form className="date-filter" action="/" method="get" onSubmit={applyRange}>
      <label className="selector-label">Reporting range
        <select name="range" defaultValue={range}>
          <option value="all">All reporting periods</option>
          <option value="30d">Last 30 days</option>
          <option value="60d">Last 60 days</option>
          <option value="90d">Last 90 days</option>
          <option value="custom">Custom range</option>
        </select>
      </label>
      <label className="selector-label">Start date<input type="date" name="start_date" defaultValue={startDate ?? ""} /></label>
      <label className="selector-label">End date<input type="date" name="end_date" defaultValue={endDate ?? ""} /></label>
      <button className="refresh-button" type="submit">Apply range</button>
    </form>
    {message && <p className="range-message" role="status">{message}</p>}
  </div>;
}
