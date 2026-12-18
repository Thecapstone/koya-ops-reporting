import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

export async function POST(request: Request) {
  const webhookUrl = process.env.N8N_REPORT_TRIGGER_URL;
  if (!webhookUrl) {
    return NextResponse.json({ error: "The n8n report trigger URL is not configured." }, { status: 500 });
  }

  try {
    let customStart: unknown;
    let customEnd: unknown;
    const body = await request.json().catch(() => ({}));
    if (body && typeof body === "object") {
      customStart = "custom_start" in body ? body.custom_start : undefined;
      customEnd = "custom_end" in body ? body.custom_end : undefined;
    }
    if ((customStart === undefined) !== (customEnd === undefined)) {
      return NextResponse.json({ error: "Send both custom_start and custom_end." }, { status: 400 });
    }
    if (customStart !== undefined && (!isDate(customStart) || !isDate(customEnd))) {
      return NextResponse.json({ error: "Dates must use YYYY-MM-DD format." }, { status: 400 });
    }
    if (typeof customStart === "string" && typeof customEnd === "string" && customStart > customEnd) {
      return NextResponse.json({ error: "custom_start must be on or before custom_end." }, { status: 400 });
    }

    // The supplied n8n webhook is a link trigger, so call it with GET from the server.
    const target = new URL(webhookUrl);
    if (typeof customStart === "string" && typeof customEnd === "string") {
      target.searchParams.set("custom_start", customStart);
      target.searchParams.set("custom_end", customEnd);
    }
    const startedAt = new Date().toISOString();
    const response = await fetch(target.toString(), {
      method: "GET",
      headers: {
        "User-Agent": "Koya-Executive-Dashboard/1.0",
        Accept: "application/json, text/plain, */*",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(60000),
    });
    if (!response.ok) {
      const responseText = (await response.text()).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
      const detail = responseText ? ` ${responseText}` : "";
      return NextResponse.json({ error: `The n8n webhook returned HTTP ${response.status}.${detail}` }, { status: 502 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ ok: true, updated: false, message: "Workflow started, but Supabase is not configured to verify the new report." });
    }

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(10000) }) },
    });
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const { data, error } = await supabase.from("business_reports").select("created_at")
        .gt("created_at", startedAt).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (error) {
        return NextResponse.json({ ok: true, updated: false, message: `Workflow started, but the report could not be checked in Supabase: ${error.message}` });
      }
      if (data) return NextResponse.json({ ok: true, updated: true });
      if (attempt < 29) await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    return NextResponse.json({ ok: true, updated: false, message: "Workflow started, but no new report appeared in Supabase within 60 seconds." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to reach the n8n workflow.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
