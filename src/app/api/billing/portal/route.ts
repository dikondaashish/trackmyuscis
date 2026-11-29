import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { billingEnabled, stripe } from "@/lib/billing/stripe";
import { siteUrl } from "@/lib/email/unsubscribe";

/**
 * Opens Stripe's customer portal for the signed-in person, where a monthly plan is cancelled
 * and receipts are downloaded. Answers { url }.
 */
export async function POST(request: Request) {
  if (!billingEnabled()) return NextResponse.json({ error: "Paid plans aren't available yet." }, { status: 503 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  // Their own rows only (row-level security).
  const { data: plan } = await supabase
    .from("alert_plans")
    .select("stripe_customer_id")
    .not("stripe_customer_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<{ stripe_customer_id: string }>();
  if (!plan) return NextResponse.json({ error: "You have no payments to manage." }, { status: 404 });

  const body = (await request.json().catch(() => null)) as { caseId?: unknown } | null;
  const caseId = typeof body?.caseId === "string" && /^[0-9a-f-]{36}$/i.test(body.caseId) ? body.caseId : null;
  try {
    const session = await stripe().billingPortal.sessions.create({
      customer: plan.stripe_customer_id,
      return_url: `${siteUrl()}/dashboard${caseId ? `/cases/${caseId}` : ""}`,
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Portal failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "We couldn't open billing. Please try again." }, { status: 502 });
  }
}
