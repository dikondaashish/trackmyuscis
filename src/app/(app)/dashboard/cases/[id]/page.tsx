import { isPlanId } from "@/lib/billing/plans";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Scale } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getAccount } from "@/lib/account";
import { caseEngineEnabled } from "@/lib/case-engine/client";
import {
  CASE_COLUMNS,
  caseStatus,
  caseTitle,
  formFor,
  receiptFacts,
  lastStatusChange,
  plainStatusText,
  premiumSince,
  shortDate,
  statusStage,
  statusTimeline,
  type CaseRow,
} from "@/lib/cases";
import { USCIS_PROCESSING_TIMES, officialFormUrl, statusId } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CheckOnUscisButton, CopyButton, EditRemoveButtons, RecheckButton, type RefreshState } from "@/components/app/CaseActions";
import { NEW_NUMBER_HELP, ReplaceNumber } from "@/components/app/ReplaceNumber";
import { mayHaveNewNumber } from "@/lib/new-receipt";
import { CaseSkeleton } from "@/components/app/Skeletons";
import { StatusTimeline } from "@/components/app/StatusTimeline";
import { CasePurpose } from "@/components/app/CasePurpose";
import { FieldOfficeQuestion } from "@/components/app/FieldOfficeQuestion";
import { OfficeNumbersCard } from "@/components/app/OfficeNumbersCard";
import { asksFieldOffice, officeGroups, officeNumbers } from "@/lib/field-office";
import { asksGreenCardLine, ebPlace } from "@/lib/eb-inventory";
import { GreenCardLineQuestion } from "@/components/app/GreenCardLineQuestion";
import { EbInventoryCard } from "@/components/app/EbInventoryCard";
import { familyPreference } from "@/lib/family-preference";
import { familyQueue } from "@/lib/i130-awaiting";
import { BirthCountryQuestion } from "@/components/app/BirthCountryQuestion";
import { FamilyQueueCard } from "@/components/app/FamilyQueueCard";
import { premiumNumbers } from "@/lib/uscis-premium";
import { PremiumCard } from "@/components/app/PremiumCard";
import { recentForCase } from "@/lib/recent-decisions";
import { predictDecision } from "@/lib/community-timelines/recent";
import { dayOfTime, isoDay } from "@/lib/community-timelines/days";
import { RecentDecisionsCard, RecentDecisionsLocked, type YourCase } from "@/components/app/RecentDecisionsCard";
import { BiometricsAttendance } from "@/components/app/BiometricsAttendance";
import { asksBiometrics, biometricsScheduledOn } from "@/lib/biometrics";
import { asksFilingCategory, categoryFor, suggestCategory } from "@/lib/filing-category";
import { uscisNumbers } from "@/lib/uscis-quarterly";
import { uscisMonth } from "@/lib/uscis-monthly";
import { UscisNumbersCard } from "@/components/app/UscisNumbersCard";
import { appCard, appLink, appPageWide, appPanel, appSectionTitle, appTitle, focusRing } from "@/lib/ui";
import { CaseAlerts } from "@/components/app/CaseAlerts";
import { CaseOutlook, USCIS_DATE } from "@/components/app/CaseOutlook";
import { engineTiming } from "@/lib/case-engine/timing";
import { toolsForStatus } from "@/lib/case-tools";
import { CaseTools } from "@/components/app/CaseTools";
import { StatusNext } from "@/components/app/StatusNext";
import { LatePlan, LatePlanLocked } from "@/components/app/LatePlan";
import { MonthProgress, validMonths } from "@/components/app/MonthProgress";
import { caseNumbers } from "@/lib/case-numbers";
import { MIN_APPROVED, caseCharts, decisionOdds, monthGrid, outcomes, shapeFor } from "@/lib/case-charts";
import { decidedCohort } from "@/lib/community-timelines/cohort";
import { DecisionOddsCard, DecisionOddsLocked } from "@/components/app/DecisionOddsCard";
import { RealCaseCharts, RealCasesLocked, type LockedRealCard } from "@/components/app/RealCaseCharts";
import { PREDICTION, UpgradeProvider } from "@/components/app/Upgrade";
import { RecentActivity, activityCards, hasActivity, validActivity } from "@/components/app/RecentActivityCard";
import { CaseSummary, type SummaryTile } from "@/components/app/CaseSummary";
import { CaseGroup, CaseSectionNav, Rise } from "@/components/app/CaseSectionNav";
import { CaseProgress } from "@/components/app/CaseProgress";
import { lateSteps } from "@/lib/late-plan";
import { caseOutlook, currentStep, firstDecision, premiumStart, receivedOn, decidedEstimate } from "@/lib/case-outlook";
import { billingEnabled } from "@/lib/billing/stripe";
import { caseFinished } from "@/lib/case-finished";
import type { CaseAlertState } from "@/lib/billing/plans";
import { PLAN_COLUMNS, alertState, covers, type AlertPlanRow } from "@/lib/billing/entitlement";
import { refreshIncluded } from "@/lib/case-refresh";
import { welcomePriceUntil } from "@/lib/billing/welcome";
import { premiumPriced } from "@/lib/billing/premium-price";
import { lawyersForCase } from "@/lib/case-lawyers";
import { LAWYER_HELP_TEXT, lawyerHelpFor } from "@/lib/lawyer-match";

export const metadata = pageMetadata({
  title: "Case",
  description: "One of the USCIS cases you saved on TrackMyUSCIS.",
  path: "/dashboard",
  noindex: true,
});

const panel = appPanel;
const link = appLink;
/** A small pill beside the case title. */
const pill = "inline-flex items-center gap-1 rounded-full px-2 text-caption leading-5 font-medium";

export default function CasePage({ params, searchParams }: PageProps<"/dashboard/cases/[id]">) {
  return (
    <div className={appPageWide}>
      <Link
        href="/dashboard"
        className={`-ml-1 inline-flex min-h-8 items-center gap-1 rounded px-1 text-small font-medium text-slate hover:text-midnight ${focusRing}`}
      >
        <ArrowLeft aria-hidden className="size-3.5" />
        Your cases
      </Link>
      <Suspense fallback={<CaseSkeleton />}>
        <CaseDetail params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CaseDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  // The engine's numbers are the same for everyone and the slowest thing to read: ask for them now, use them below.
  const timingSoon = engineTiming();
  const account = await getAccount(`/dashboard/cases/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  // The case and the person's plans, read together. Both are their own rows only (row-level security).
  const [{ data: c }, plans] = await Promise.all([
    supabase.from("cases").select(CASE_COLUMNS).eq("id", id).maybeSingle<CaseRow>(),
    billingEnabled()
      ? supabase
          .from("alert_plans")
          .select(PLAN_COLUMNS)
          .returns<AlertPlanRow[]>()
          .then((r) => r.data ?? [])
      : null,
  ]);
  if (!c) notFound();

  const facts = receiptFacts(c.receipt_number);
  // A status where many people get a lawyer's help (an RFE, an intent to deny, a denial), and lawyers for this case.
  const lawyerHelp = lawyerHelpFor(c.current_status);
  const lawyersHref = lawyersForCase(c);
  const form = formFor(c.form_type);
  const status = caseStatus(c);
  const autoChecks = caseEngineEnabled();
  const timeline = c.status_history?.length ? statusTimeline(c) : [];
  const changed = lastStatusChange(c);
  // Paid email alerts: the person's own plans (row-level security), once paid plans are on.
  let alerts: React.ComponentProps<typeof CaseAlerts> | null = null;
  // A premium-processing work permit case has its own lower Case Pass price, so no welcome price is shown on it.
  const premiumPrice = premiumPriced(c);
  if (plans) {
    alerts = {
      caseId: c.id,
      state: sellable(alertState(plans, c.id), c),
      finished: caseFinished(c.current_status),
      emailsOff: !account.preferences.emailNotifications,
      justPaid: (await searchParams).alerts === "on",
      welcomeUntil: premiumPrice ? null : welcomePriceUntil(account.createdAt, plans),
      premiumPrice,
    };
  }
  const asksCategory = asksFilingCategory(c.form_type);
  const timing = await timingSoon;
  const outlook = caseOutlook(c, asksCategory, timing?.cohorts ?? null);
  // Recent decisions for cases like this one: decided cases tracked here or by the case engine, and timelines people
  // shared publicly, by the same rule for every form. What happened to others, never a date
  // worked out for this case.
  const onPremium = premiumStart(c) !== null;
  const found = c.uscis_not_found
    ? null
    : await recentForCase({
        receipt: c.receipt_number,
        form: c.form_type,
        category: c.filing_category,
        office: c.field_office,
        premium: onPremium,
      });
  const recent = found?.recent ?? null;
  const ownReceived = receivedOn(c);
  const ownDecision = firstDecision(c);
  // Where real cases went after this status: only for the kinds of case we have enough of.
  const realKind = c.form_type === "I-765" && (c.filing_category === "c3b" || c.filing_category === "c3c");
  const nextStatus = realKind && c.current_status ? (timing?.next[c.current_status.trim()] ?? null) : null;
  // A plan opens the paid parts of the page. So does a case USCIS has finished with: no plan is sold for it,
  // so a lock there could never be opened.
  const paid = !alerts || alerts.state.kind === "on" || (alerts.state.kind === "closed" && alerts.state.why === "finished");
  // A plan can be bought for this case. Only then does a paid part show as a locked teaser; a case with
  // nothing to buy (USCIS doesn't recognize the number yet) shows no teasers at all.
  const canBuy = alerts?.state.kind === "off";
  const numbers = caseNumbers(c);
  const day = (t: number) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(t);
  // Past the time USCIS posts at every office that handles it (or past the date it takes questions about).
  const pastPosted = Boolean(
    outlook && !outlook.premium && (outlook.late === true || (outlook.offices.length > 0 && outlook.offices.every((o) => o.elapsed >= 1))),
  );
  const inquiries = [...new Set((outlook?.offices ?? []).map((o) => o.inquiry))];
  const lateAll =
    outlook && pastPosted
      ? lateSteps({
          form: c.form_type,
          category: c.filing_category,
          receipt: c.receipt_number,
          received: outlook.receivedOn === null ? null : day(outlook.receivedOn),
          status: c.current_status,
          canAsk: outlook.late === true,
          inquiry: inquiries.length === 1 && inquiries[0] != null ? day(inquiries[0]) : null,
        })
      : null;
  // That the case is late is said to everyone; the steps and letters come with a plan.
  const plan = paid ? lateAll : null;
  const planLocked = canBuy ? lateAll : null;
  const lateLead = outlook
    ? [
        outlook.daysWaiting !== null ? `USCIS has had it for ${outlook.daysWaiting} days.` : "",
        outlook.offices.length === 1 ? `The time it posts for this kind of case is ${outlook.offices[0].time}.` : "That is past the time it posts for this kind of case.",
        "This alone does not mean something is wrong.",
      ]
        .filter(Boolean)
        .join(" ")
    : "";
  // Which months USCIS is approving now: regular processing only, for the kinds of case we have enough of.
  const monthKind = realKind && !outlook?.premium ? (c.filing_category === "c3b" ? "initial_opt" : "stem_extension") : null;
  const months = paid && monthKind ? validMonths(timing?.cohorts[`${monthKind}:regular_unconfirmed`]?.months) : [];
  const yourMonth = outlook?.receivedOn != null ? new Date(outlook.receivedOn).toISOString().slice(0, 7) : null;
  // Charts from real cases of the same kind, on the same clock as this case.
  const chartKind = realKind && outlook ? (c.filing_category === "c3b" ? "initial_opt" : "stem_extension") : null;
  const chartCohort = paid && chartKind ? timing?.cohorts[`${chartKind}:${outlook?.premium ? "premium" : "regular_unconfirmed"}`] : undefined;
  const chartStart = outlook?.premium ? outlook.premium.startedOn : (outlook?.receivedOn ?? null);
  // Every other kind of case: decided cases like this one from the last 12 months (tracked here or shared
  // publicly), once enough are approved to chart. Their days always count from the day USCIS received the case.
  const decidedExact = !realKind && found && ownReceived !== null ? decidedCohort(found.pool) : null;
  // Too few of the exact kind: the kinds USCIS handles on one clock with it, counted together. The page says so.
  const decidedWide = !realKind && found?.wide && ownReceived !== null ? decidedCohort(found.wide.pool) : null;
  const widened = (decidedExact?.approvals ?? 0) < MIN_APPROVED && decidedWide && decidedWide.approvals >= MIN_APPROVED ? found!.wide!.group : null;
  const decidedAll = widened ? decidedWide : decidedExact;
  const decided = decidedAll && decidedAll.approvals >= MIN_APPROVED ? decidedAll : null;
  // This case's own day on those charts: the day it was decided, or today counted the way the rest of the page counts.
  const decidedNow =
    ownDecision && ownReceived !== null && ownDecision.on > ownReceived
      ? ownDecision.on
      : ownReceived !== null && outlook?.daysWaiting != null
        ? ownReceived + outlook.daysWaiting * 86_400_000
        : undefined;
  const charts = chartCohort
    ? caseCharts(chartCohort, Boolean(outlook?.premium), chartStart)
    : paid && decided
      ? caseCharts(decided, false, ownReceived, decidedNow, shapeFor(decided))
      : null;
  // The odds are worked out for every case of a tracked kind, so the plan card can name them; only a plan shows them.
  const oddsCohort = chartKind ? timing?.cohorts[`${chartKind}:${outlook?.premium ? "premium" : "regular_unconfirmed"}`] : undefined;
  // On regular processing, count the days the same way the estimate above does.
  const oddsNow = !outlook?.premium && outlook?.daysWaiting != null && chartStart !== null ? chartStart + outlook.daysWaiting * 86_400_000 : undefined;
  const oddsAny = caseFinished(c.current_status)
    ? null
    : oddsCohort && chartStart !== null
      ? decisionOdds(oddsCohort, chartStart, Boolean(outlook?.premium), oddsNow)
      : !oddsCohort && decided && ownReceived !== null
        ? decisionOdds(decided, ownReceived, false, decidedNow)
        : null;
  // The odds come from decided cases only (no engine cohort for this kind): the card and the tile say so.
  const oddsDecided = !oddsCohort && decided ? { premium: onPremium } : undefined;
  const odds = paid ? oddsAny : null;
  // With no plan the same card shows, its numbers blurred out, where a plan can be bought.
  const oddsLocked = !paid && canBuy ? oddsAny : null;
  const grid = chartCohort ? monthGrid(validMonths(chartCohort.months), Boolean(outlook?.premium)) : null;
  const chartStatus = chartCohort ? outcomes(chartCohort) : null;
  const step = form ? currentStep(form.milestones, c, c.biometrics_attended_date) : -1;
  // The day the owner said they went to biometrics, shown on that step.
  const biometricsStep = form ? form.milestones.findIndex((m) => /biometric/i.test(m)) : -1;
  const stepNotes: Record<number, string> =
    biometricsStep >= 0 && c.biometrics_attended_date && /^\d{4}-\d{2}-\d{2}$/.test(c.biometrics_attended_date)
      ? { [biometricsStep]: `Done ${shortDay(c.biometrics_attended_date)}, as you told us` }
      : {};
  const stepWaiting = Boolean(form && step >= 0 && !caseFinished(c.current_status) && /interview|decision|produced|mailed/i.test(form.milestones[step]));
  let suggested: ReturnType<typeof suggestCategory> = null;
  if (asksCategory && !c.filing_category) {
    const { data: others } = await supabase.from("cases").select("form_type").neq("id", c.id).returns<{ form_type: string | null }[]>();
    suggested = suggestCategory(
      c.form_type,
      (others ?? []).map((o) => o.form_type),
    );
  }

  const savedCategory = c.filing_category ? categoryFor(c.filing_category, c.form_type) : undefined;
  // Read mid-sentence ("real family green card cases"): a leading acronym or visa letter keeps its capitals.
  const plainName = (savedCategory?.short ?? c.form_type ?? "").replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase());
  const ownKind = realKind ? (c.filing_category === "c3b" ? "OPT work permit" : "STEM OPT work permit") : plainName;
  // The name the real-case numbers go by: the wider group's when the exact kind had too few cases.
  const kindName = widened ? widened.name : ownKind;
  // Our own estimate for the kinds the engine doesn't chart: from decided cases that took longer than this one has.
  if (outlook && !outlook.real && decided && ownReceived !== null && decidedNow !== undefined) outlook.real = decidedEstimate(decided, kindName, ownReceived, decidedNow);
  const hasPlan = Boolean(alerts && alerts.state.kind === "on");
  // Real-case data this case could show with a plan (used for the locked teaser and the plan list).
  const lockedCohort = canBuy && chartKind ? timing?.cohorts[`${chartKind}:${outlook?.premium ? "premium" : "regular_unconfirmed"}`] : undefined;
  // What USCIS has done lately with this kind of case: only for the kinds we track, and only with a plan.
  const activityAny = realKind ? validActivity(timing?.activity[c.filing_category === "c3b" ? "initial_opt" : "stem_extension"]) : null;
  const activity = paid ? activityAny : null;
  const realShown = months.length >= 2 || Boolean(charts || grid || chartStatus || hasActivity(activity));
  const decidedLocked = canBuy && decided ? decided : null;
  // The real-case charts this case would get with a plan, by name: each shows as a locked card with a
  // blurred outline. Only the ones we have data for, and none of that data goes to the page.
  const lockedEngine = lockedCohort && lockedCohort.size >= 30 ? lockedCohort : null;
  const lockedCharts = lockedEngine
    ? caseCharts(lockedEngine, Boolean(outlook?.premium), chartStart)
    : decidedLocked
      ? caseCharts(decidedLocked, false, ownReceived, decidedNow, shapeFor(decidedLocked))
      : null;
  const lockedMonths = lockedEngine && monthKind ? validMonths(timing?.cohorts[`${monthKind}:regular_unconfirmed`]?.months) : [];
  const lockedCards: LockedRealCard[] = !canBuy
    ? []
    : [
        ...(lockedEngine ? activityCards(activityAny) : []),
        ...(lockedMonths.length >= 2 ? (["months"] as const) : []),
        ...(lockedCharts || (lockedEngine && outcomes(lockedEngine)) ? (["took"] as const) : []),
        ...(lockedCharts ? (["spread"] as const) : []),
      ];
  const realLocked = lockedCards.length > 0;
  const showNext = Boolean(nextStatus && c.current_status);
  const purposeOpen = asksCategory && !c.filing_category;
  const biometricsAsking = asksBiometrics(c.current_status, c.status_history) && !c.biometrics_attended_date;
  const hasActions = Boolean(plan || planLocked) || biometricsAsking || !c.uscis_not_found;
  // The field office, for the forms USCIS reports per office: asked until answered, then kept with the details.
  const asksOffice = asksFieldOffice(c.form_type);
  const officeOpen = asksOffice && !c.field_office;
  const offices = asksOffice ? officeGroups() : [];
  const numbersOffice = officeNumbers(c.form_type, c.filing_category, c.field_office);
  // Employment-based I-485: where it sits in USCIS's inventory of pending applications.
  const asksLine = asksGreenCardLine(c.form_type, c.filing_category);
  const lineOpen = asksLine && !(c.eb_preference && c.chargeability && c.priority_date);
  const place = asksLine ? ebPlace(c.eb_preference, c.chargeability, c.priority_date) : null;
  // Family preference I-130: approved petitions waiting for a visa in the relative's line.
  const asksBirth = Boolean(familyPreference(c.form_type, c.filing_category));
  const birthOpen = asksBirth && !c.chargeability;
  const queue = asksBirth ? familyQueue(c.form_type, c.filing_category, c.chargeability) : null;
  // I-129, I-140 and student I-765: how much premium processing is used for the form across the U.S.
  const premiumUse = premiumNumbers(c.form_type, c.filing_category);
  const hasDetails =
    (asksCategory && !purposeOpen) ||
    (asksOffice && !officeOpen) ||
    (asksLine && !lineOpen) ||
    (asksBirth && !birthOpen) ||
    Boolean(c.biometrics_attended_date);

  // USCIS's own quarterly counts for this form and category.
  const numbersUscis = uscisNumbers(
    c.form_type,
    c.filing_category,
    savedCategory ? `${savedCategory.label}${savedCategory.code ? ` ${savedCategory.code}` : ""}` : null,
  );

  const recentRows = recent?.state === "ok" && recent.rows.length > 0 ? recent : null;
  const yours: YourCase =
    ownDecision && ownReceived !== null && ownDecision.on > ownReceived
      ? { kind: "decided", days: Math.round((ownDecision.on - ownReceived) / 86_400_000) }
      : !caseFinished(c.current_status) && outlook?.daysWaiting != null
        ? { kind: "pending", days: outlook.daysWaiting }
        : null;
  // Our prediction for a case still waiting on regular processing: the day USCIS received it, plus
  // the median wait of those matching decisions, plus a few extra days that the page states.
  // Premium cases have their own deadline instead.
  const prediction =
    recentRows && yours?.kind === "pending" && ownReceived !== null && !outlook?.premium
      ? predictDecision(recentRows.rows, isoDay(dayOfTime(ownReceived)), yours.days)
      : null;

  // USCIS posts a time for this kind of case and we know the day it received this one, so there is a date to give.
  const uscisDated = Boolean(outlook && !outlook.premium && outlook.receivedOn !== null && outlook.offices.length > 0);
  // What a plan gives on this case, only the parts it can actually show here.
  const included = [
    "An email the moment USCIS changes the status",
    outlook?.real && "Our estimate from real cases that waited as long as yours",
    prediction && "Our predicted decision date for your case",
    recentRows && "The most recent decisions for cases like yours, with days and outcome",
    oddsAny && `Your chance of a decision in the next ${outlook?.premium && !oddsDecided ? "7 and 30" : "30 and 90"} days`,
    uscisDated && "The date most cases like yours are decided by, from USCIS's posted time",
    pastPosted && "A step-by-step plan for a late case, with letters to copy",
    (realShown || realLocked) && `Charts from real ${kindName} cases like yours`,
    nextStatus && nextStatus.destinations.length > 1 && "Every status cases moved to next, and when",
    numbersUscis && "USCIS's own numbers for your kind of case, as charts",
  ].filter((x): x is string => Boolean(x));

  // What to say first where the plans are offered: the strongest thing this case really has behind the lock.
  const decidedCases = (n: number) => (n === 1 ? "the one decided case" : `the ${n} most recent decided cases`);
  const pitch = prediction
    ? {
        title: "See when your case is likely to be decided",
        text: `Our prediction for your case is ready. We worked it out from ${decidedCases(prediction.cases)} like yours.`,
      }
    : recentRows
      ? {
          title: "See how long cases like yours took",
          text: `We found ${recentRows.matches === 1 ? "one decided case" : `${recentRows.matches} decided cases`} of the same form and kind as yours, with the days each took and how it ended.`,
        }
      : null;

  // The case at a glance: only numbers we have. With no plan, a paid one keeps its label and its value is blurred out.
  const finished = caseFinished(c.current_status);
  const numberOf = (label: string) => numbers.find((n) => n.label === label)?.value;
  const daysIn = (value: string | undefined) => (value && /^\d+ days?$/.test(value) ? Number.parseInt(value, 10) : null);
  const oneOffice = outlook && outlook.offices.length === 1 ? outlook.offices[0] : null;
  // USCIS's own date: its posted processing time applied to this case (or the premium deadline).
  const uscisDate = !outlook
    ? null
    : outlook.premium
      ? {
          label: "USCIS should act by",
          text: day(outlook.premium.due),
          sub: outlook.premium.daysLeft >= 0 ? `Premium deadline · ${outlook.premium.daysLeft} business days left` : "Premium deadline has passed",
        }
      : oneOffice && outlook.receivedOn !== null
        ? oneOffice.elapsed > 1
          ? { label: "USCIS's usual time ended", text: day(oneOffice.by), sub: "From USCIS's posted processing time only. Your case is past it" }
          : { label: "USCIS's estimate", text: day(oneOffice.by), sub: "From USCIS's posted processing time only: 8 in 10 cases by then" }
        : null;
  // Our own estimate, for the kinds of case with enough tracked cases to make one.
  const ours =
    outlook?.real?.half != null && !outlook.premium ? { text: day(outlook.real.half), sub: `From ${outlook.real.decided ? "decided" : "real"} cases like yours: half were approved by then` } : null;
  const predictionWaits = prediction
    ? prediction.shortest === prediction.longest
      ? `${prediction.shortest} days`
      : `${prediction.shortest} to ${prediction.longest} days`
    : "";
  const withUscis = daysIn(numberOf("With USCIS for"));
  const inStatus = daysIn(numberOf("In this status for"));
  const updates = numberOf("Updates from USCIS");
  const tileList: (SummaryTile | null)[] = [
    withUscis !== null
      ? {
          key: "with",
          icon: "clock",
          label: "With USCIS",
          value: { number: withUscis, unit: withUscis === 1 ? "day" : "days" },
          sub: outlook?.receivedOn != null ? `Since ${day(outlook.receivedOn)}` : undefined,
        }
      : finished && numberOf("Received by USCIS")
        ? { key: "with", icon: "clock", label: "Received by USCIS", value: { text: numberOf("Received by USCIS")! } }
        : null,
    // Without one (premium, or already decided) the tile shows the recent decisions themselves.
    !paid && !canBuy
      ? null
      : prediction && !paid
      ? {
          key: "ours",
          icon: "forecast",
          label: prediction.kind === "date" ? "Your predicted decision date" : "Our prediction for your case",
          value: { text: "" },
          locked: true,
          what: PREDICTION,
          sub: `Ready now, worked out from ${decidedCases(prediction.cases)} like yours`,
          accent: true,
        }
      : prediction
        ? {
            key: "ours",
            icon: "forecast",
            label: "Our prediction",
            value: {
              text: prediction.kind === "date" ? day(Date.parse(`${prediction.on}T00:00:00Z`)) : prediction.kind === "soon" ? "Any day now" : "Taking longer",
            },
            sub:
              prediction.kind === "date"
                ? `Based on the ${prediction.cases === 1 ? "one decided case" : `${prediction.cases} most recent decided cases`} like yours (${predictionWaits}), plus ${prediction.margin} extra days`
                : `The ${prediction.cases === 1 ? "one decided case" : `${prediction.cases} most recent decided cases`} like yours took ${predictionWaits}. Yours is at ${yours!.days}`,
            accent: true,
          }
        : recentRows && !paid
          ? {
              key: "ours",
              icon: "forecast",
              label: "Recent decisions for cases like yours",
              value: { text: "" },
              locked: true,
              sub: `${recentRows.matches === 1 ? "One decided case" : `${recentRows.matches} decided cases`} found, with the days each took and how it ended`,
              accent: true,
            }
          : recentRows
            ? {
                key: "ours",
                icon: "forecast",
                label: "Recent decisions for cases like yours",
                value: recentRows.median !== null ? { number: Math.round(recentRows.median), unit: "days" } : { text: `${recentRows.rows.length} so far` },
                sub:
                  recentRows.median !== null
                    ? `Median wait of the ${recentRows.rows.length} most recent${yours?.kind === "pending" ? `. Yours: ${yours.days} days pending` : ""}`
                    : "Too few for a median. Each one is listed below",
                accent: true,
              }
            : ours && !paid
              ? { key: "ours", icon: "forecast", label: "Our estimate", value: { text: "" }, locked: true, sub: "From real cases like yours", accent: true }
              : ours
                ? { key: "ours", icon: "forecast", label: "Our estimate", value: { text: ours.text }, sub: ours.sub, accent: true }
                : null,
    // The time USCIS posts is free everywhere on the site. The date it gives for this one case comes with a
    // plan (the premium deadline stays free); the tile keeps its label and the pop-up names it plainly.
    uscisDate
      ? !paid && canBuy && !outlook?.premium
        ? {
            key: "uscis",
            icon: "calendar",
            label: uscisDate.label,
            value: { text: "" },
            locked: true,
            what: USCIS_DATE,
            sub: "USCIS's posted processing time, applied to your case",
          }
        : { key: "uscis", icon: "calendar", label: uscisDate.label, value: { text: uscisDate.text }, sub: uscisDate.sub }
      : null,
    odds
      ? {
          key: "odds",
          icon: "chance",
          label: `Decision within ${odds.horizons[0].days} days`,
          value: { number: odds.horizons[0].approved, percent: true },
          sub: oddsDecided ? "Of decided cases that took this long" : "Of real cases that waited as long",
        }
      : oddsAny && canBuy
        ? {
            key: "odds",
            icon: "chance",
            label: `Decision within ${oddsAny.horizons[0].days} days`,
            value: { text: "" },
            locked: true,
            sub: oddsDecided ? "Your chance, from decided cases like yours" : "Your chance, from real cases",
          }
        : null,
    updates
      ? {
          key: "updates",
          icon: "updates",
          label: "Updates from USCIS",
          value: { number: Number(updates) },
          sub: "Status changes and notices so far",
        }
      : null,
  ];
  // At most four, the most useful first: our date, USCIS's date, the wait so far, the chance of a decision soon.
  // How long the case has been in its status is said under the status itself, so it gets no tile.
  // A locked tile shows only where a plan can be bought.
  const tiles = ["ours", "uscis", "with", "odds", "updates"]
    .map((k) => tileList.find((t) => t?.key === k))
    .filter((t): t is SummaryTile => Boolean(t) && (canBuy || !t?.locked))
    .slice(0, 4);

  const recentCard =
    recent && c.form_type ? (
      !paid && recentRows ? (
        canBuy ? (
          <RecentDecisionsLocked matches={recentRows.matches} sample={recentRows.rows.length > 1 ? recentRows.rows[0] : null} />
        ) : null
      ) : (
        <RecentDecisionsCard
          recent={recent}
          prediction={prediction}
          yours={yours}
          form={c.form_type}
          uscisTime={outlook && outlook.offices.length === 1 ? outlook.offices[0].time : null}
          officeGiven={Boolean(asksOffice && c.field_office)}
        />
      )
    ) : null;

  const hasUscisData = Boolean(numbersUscis || numbersOffice || asksLine || asksBirth);
  const hasReal = realShown || realLocked || showNext;
  const sections = [
    { id: "overview", label: "Status" },
    outlook && { id: "timing", label: "Decision date" },
    hasActions && { id: "actions", label: "What you can do" },
    hasReal && { id: "real", label: "Real cases" },
    hasUscisData && { id: "uscis", label: "Across the U.S." },
  ].filter((x): x is { id: string; label: string } => Boolean(x));

  // The line under the status: how long the case has been in it, as far as we know.
  const sinceLine = changed ? `${finished ? "Since" : "In this status since"} ${changed}${inStatus !== null && inStatus > 0 ? ` · ${inStatus} ${inStatus === 1 ? "day" : "days"}` : ""}` : null;
  const checked = numberOf("Last checked");
  const metaLine = [checked && `Checked ${checked}`, updates && tiles.every((t) => t.key !== "updates") && `${updates} ${updates === "1" ? "update" : "updates"} from USCIS`]
    .filter(Boolean)
    .join(" · ");
  // What sits beside the plan: the decision date and what to do. A case with neither shows the side panels on their own.
  const hasMain = Boolean(outlook || recentCard || oddsLocked || purposeOpen || officeOpen || hasActions);
  // Every "Unlock" on the page opens one pop-up with the plans for this case.
  const returned = (await searchParams).checkout;
  const offer = canBuy && alerts?.state.kind === "off" ? {
    caseId: c.id,
    caseLabel: `${c.form_type ?? "case"} ••••${c.receipt_number.slice(-4)}`,
    returnedPlan: isPlanId(returned) ? returned : undefined,
    familyCasesLeft: alerts.state.familyCasesLeft,
    welcomeUntil: alerts.welcomeUntil,
    premiumPrice,
    included,
    pitch,
  } : null;
  const startOpen = Boolean(offer) && (await searchParams).unlock === "1";
  const hasSide = Boolean(alerts || hasDetails);
  // Refresh (a USCIS lookup now) comes with a paid plan on this case. Without one it shows locked where a plan
  // can be bought; a free launch plan or a case USCIS doesn't recognize doesn't show it.
  const casePlan = plans?.find((p) => p.case_id === c.id && covers(p));
  const refresh: RefreshState | null =
    !autoChecks || c.uscis_not_found
      ? null
      : casePlan && refreshIncluded(casePlan.kind)
        ? { kind: "on", refreshedAt: await lastRefresh(supabase, c.id) }
        : offer
          ? { kind: "locked" }
          : null;

  return (
    <UpgradeProvider offer={offer} startOpen={startOpen}>
      <header className="enter mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h1 className={`${appTitle} break-words`}>{caseTitle(c)}</h1>
            {form && <span className={`${pill} border border-border bg-white text-slate`}>{form.form}</span>}
            {hasPlan && (
              <a href="#alerts-title" className={`${pill} bg-teal/10 text-teal ${focusRing}`}>
                <Check aria-hidden className="size-3" strokeWidth={3} />
                Plan on
              </a>
            )}
          </div>
          <div className="flex items-center gap-0.5">
            <span className="text-small text-slate tabular-nums tracking-wide">{c.receipt_number}</span>
            <CopyButton value={c.receipt_number} />
          </div>
          {autoChecks && mayHaveNewNumber(c) && <ReplaceNumber caseId={c.id} receipt={c.receipt_number} hasPlan={hasPlan} />}
        </div>
        <EditRemoveButtons
          existing={{ id: c.id, receipt_number: c.receipt_number, label: c.label, form_type: c.form_type }}
          plan={alerts?.state.kind === "on" ? alerts.state.plan : null}
          refresh={refresh}
        />
      </header>

      {/* What is happening now: the status in plain words, beside USCIS's own sentence. */}
      <section
        id="overview"
        aria-labelledby="status-title"
        className={`enter enter-delay ${appCard} mt-3 scroll-mt-32 overflow-hidden lg:scroll-mt-16 ${
          status && c.status_description ? "xl:grid xl:grid-cols-[minmax(0,1fr)_22rem]" : ""
        }`}
      >
        <div className="min-w-0 p-4 sm:p-6">
          <h2 id="status-title" className="sr-only">
            Status
          </h2>
          {status ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <StatusBadge tone={status.tone}>{statusStage(status.name)}</StatusBadge>
                {metaLine && <p className="text-caption text-slate">{metaLine}</p>}
              </div>
              <p className="mt-3 text-h3 text-midnight">{status.name}</p>
              {sinceLine && <p className="mt-1 text-small text-slate tabular-nums">{sinceLine}</p>}
              {status.meaning && <p className="mt-3 max-w-prose text-small text-midnight">{status.meaning}</p>}
              <Link href={`/dashboard/statuses#${statusId(status.name)}`} className={`${link} mt-1`}>
                What this status means
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
              {lawyerHelp && (
                <div className="mt-3 flex max-w-prose gap-3 rounded-lg bg-ice p-3 sm:p-4">
                  <Scale aria-hidden className="mt-0.5 size-4 shrink-0 text-blue" />
                  <div className="min-w-0">
                    <p className="text-small text-midnight">{LAWYER_HELP_TEXT[lawyerHelp]}</p>
                    <Link href={lawyersHref} className={`${link} mt-0.5`}>
                      See lawyers for this kind of case
                      <ArrowRight aria-hidden className="size-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </>
          ) : c.uscis_not_found ? (
            <>
              <StatusBadge tone="warning">Not found at USCIS</StatusBadge>
              <p className="mt-3 text-h3 text-midnight">USCIS doesn&apos;t recognize this number</p>
              <p className="mt-2 max-w-prose text-small text-midnight">
                Check {c.receipt_number} against your receipt notice (Form I-797C). If it&apos;s wrong, remove this case and add the right number.
              </p>
              {mayHaveNewNumber(c) && (
                <p className="mt-1.5 max-w-prose text-small text-slate">
                  Filed Form I-130 or I-751? USCIS may have given you a new number that starts with IOE.{" "}
                  <Link href={NEW_NUMBER_HELP} className="font-medium text-blue hover:underline">
                    How to find it
                  </Link>
                </p>
              )}
              <p className="mt-1.5 max-w-prose text-small text-slate">
                {c.checks_stopped
                  ? "We stopped checking it automatically after two weeks. If the number is right, check again."
                  : "If you filed in the last few days, it may not be in USCIS's system yet. We'll try again a few times over the next two weeks."}
              </p>
              {autoChecks && (
                <div className="mt-3">
                  <RecheckButton caseId={c.id} />
                </div>
              )}
            </>
          ) : (
            <>
              <p className="text-h3 text-midnight">Not checked yet</p>
              <p className="mt-1.5 max-w-prose text-small text-slate">
                {autoChecks
                  ? "We're checking this with USCIS. The status shows here as soon as it's ready."
                  : "Automatic updates are on the way. For now, the official status is one click away."}
              </p>
            </>
          )}
          {/* Only while we have no status of our own to show. */}
          {!status && (
            <div className="mt-3">
              <CheckOnUscisButton receipt={c.receipt_number} />
            </div>
          )}
        </div>
        {status && c.status_description && (
          <figure className="min-w-0 border-t border-border bg-cloud/60 p-4 sm:p-6 xl:border-t-0 xl:border-l">
            <figcaption className={appSectionTitle}>USCIS says</figcaption>
            <blockquote className="mt-2 max-w-prose text-small text-midnight">
              <UscisText text={plainStatusText(c.status_description)} />
            </blockquote>
          </figure>
        )}
      </section>

      <CaseSummary tiles={tiles} />

      {/* How far along it is: the steps most cases of this form go through, beside every status USCIS has given this one. */}
      <section
        aria-label="Progress"
        className={`enter enter-delay-2 ${appCard} mt-3 overflow-hidden ${timeline.length > 0 ? "xl:grid xl:grid-cols-[minmax(0,1fr)_22rem]" : ""}`}
      >
        <div className="min-w-0 p-4 sm:p-6">
          {form ? (
            <CaseProgress form={form.form} milestones={form.milestones} step={step} waiting={stepWaiting} notes={stepNotes} />
          ) : (
            <p className="max-w-prose text-small text-slate">
              {c.form_type
                ? `We don't have a step guide for Form ${c.form_type} yet. Your USCIS notices list what comes next.`
                : "The typical steps show here once USCIS tells us which form this case is for, usually with the first status check."}
            </p>
          )}
        </div>
        {timeline.length > 0 && (
          <StatusTimeline entries={timeline} className="min-w-0 border-t border-border bg-cloud/60 p-4 sm:p-6 xl:border-t-0 xl:border-l" />
        )}
      </section>

      <CaseSectionNav items={sections} />

      {(hasMain || hasSide) && (
        <div className={`mt-6 grid gap-x-6 gap-y-10 ${hasMain && hasSide ? "lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start" : ""}`}>
          {hasMain && (
            <div className="flex min-w-0 flex-col gap-10">
              {outlook && (
                <CaseGroup
                  id="timing"
                  title="When to expect a decision"
                  lead={
                    outlook.real && paid
                      ? outlook.real.decided
                        ? "From decided cases like yours and USCIS's posted processing times."
                        : "From the real cases we track and USCIS's posted processing times."
                      : "From USCIS's posted processing times, applied to your case's own dates."
                  }
                  badge={hasPlan && (outlook.real || odds || recentRows) ? <IncludedBadge /> : undefined}
                >
                  {purposeOpen && (
                    <CasePurpose caseId={c.id} formType={c.form_type!} saved={c.filing_category} premiumSince={premiumSince(c)} suggested={suggested} />
                  )}
                  <CaseOutlook outlook={outlook} uscisOnly={!paid} teaser={canBuy} />
                  {officeOpen && <FieldOfficeQuestion caseId={c.id} saved={c.field_office} groups={offices} />}
                  {odds && <DecisionOddsCard odds={odds} premium={Boolean(outlook.premium) && !oddsDecided} name={kindName} decided={oddsDecided} />}
                  {oddsLocked && (
                    <DecisionOddsLocked
                      days={oddsLocked.horizons.map((h) => h.days)}
                      name={kindName}
                      premium={Boolean(outlook.premium) && !oddsDecided}
                      decided={oddsDecided}
                    />
                  )}
                  {recentCard}
                </CaseGroup>
              )}
              {!outlook && (recentCard || purposeOpen || officeOpen || oddsLocked) && (
                <div className="flex flex-col gap-4">
                  {purposeOpen && (
                    <CasePurpose caseId={c.id} formType={c.form_type!} saved={c.filing_category} premiumSince={premiumSince(c)} suggested={suggested} />
                  )}
                  {officeOpen && <FieldOfficeQuestion caseId={c.id} saved={c.field_office} groups={offices} />}
                  {odds && <DecisionOddsCard odds={odds} premium={false} name={kindName} decided={oddsDecided} />}
                  {oddsLocked && <DecisionOddsLocked days={oddsLocked.horizons.map((h) => h.days)} name={kindName} premium={false} decided={oddsDecided} />}
                  {recentCard}
                </div>
              )}

              {hasActions && (
                <CaseGroup
                  id="actions"
                  title="What you can do"
                  lead={
                    plan
                      ? "Steps that usually help a late case, in order, and the official tools for yours."
                      : "The next things to do for this case, and the official tools for it."
                  }
                  badge={hasPlan && plan ? <IncludedBadge /> : undefined}
                >
                  {plan && outlook && <LatePlan lead={lateLead} steps={plan} />}
                  {planLocked && outlook && <LatePlanLocked lead={lateLead} steps={planLocked.length} />}
                  {biometricsAsking && (
                    <BiometricsAttendance caseId={c.id} saved={c.biometrics_attended_date} scheduledOn={biometricsScheduledOn(c.status_history)} asking />
                  )}
                  {!c.uscis_not_found && <CaseTools receipt={c.receipt_number} first={toolsForStatus(c.current_status, outlook?.late ?? null)} />}
                </CaseGroup>
              )}
            </div>
          )}

          {hasSide && (
            // With a plan the side panels are short, so they stay beside the estimates while those scroll.
            <aside className={`flex min-w-0 flex-col gap-4 ${hasMain ? (hasPlan || !alerts ? "lg:sticky lg:top-16" : "") : "max-w-xl"}`}>
              {alerts && <CaseAlerts {...alerts} included={included} pitch={pitch} />}
              {hasDetails && (
                <section
                  id="details"
                  aria-labelledby="details-title"
                  className={`${appCard} scroll-mt-32 overflow-hidden lg:scroll-mt-16 [&>section]:rounded-none [&>section]:border-0 [&>section]:border-t`}
                >
                  <div className="p-4 sm:px-5">
                    <h2 id="details-title" className={appSectionTitle}>
                      Case details
                    </h2>
                    <p className="mt-0.5 text-caption text-slate">What you told us about this case. The estimates on this page use it.</p>
                  </div>
                  {asksCategory && !purposeOpen && (
                    <CasePurpose caseId={c.id} formType={c.form_type!} saved={c.filing_category} premiumSince={premiumSince(c)} suggested={suggested} />
                  )}
                  {asksOffice && !officeOpen && <FieldOfficeQuestion caseId={c.id} saved={c.field_office} groups={offices} />}
                  {asksBirth && !birthOpen && <BirthCountryQuestion caseId={c.id} saved={c.chargeability} />}
                  {asksLine && !lineOpen && (
                    <GreenCardLineQuestion caseId={c.id} preference={c.eb_preference} country={c.chargeability} priorityDate={c.priority_date} />
                  )}
                  {c.biometrics_attended_date && (
                    <BiometricsAttendance
                      caseId={c.id}
                      saved={c.biometrics_attended_date}
                      scheduledOn={biometricsScheduledOn(c.status_history)}
                      asking={asksBiometrics(c.current_status, c.status_history)}
                    />
                  )}
                </section>
              )}
            </aside>
          )}
        </div>
      )}

      {/* The charts get the full width of the page. */}
      {(hasReal || hasUscisData) && (
        <div className="mt-10 flex flex-col gap-10">
          {hasReal && (
            <CaseGroup
              id="real"
              title="Real cases like yours"
              grid
              lead={
                realKind
                  ? `${kindName} cases we track: how long they took and where they went next. What happened to others, not a promise about yours.`
                  : `Decided ${kindName} cases from the last 12 months, from timelines people shared publicly and cases tracked here: how long they took. ${
                      widened ? `There aren't enough ${ownKind} cases yet, so ${widened.name} cases of every kind are counted together: ${widened.why}. ` : ""
                    }What happened to others, not a promise about yours.`
              }
              badge={hasPlan && realShown ? <IncludedBadge /> : undefined}
            >
              {activity && <RecentActivity activity={activity} name={kindName} />}
              {months.length >= 2 && <MonthProgress months={months} yours={yourMonth} name={kindName} />}
              {(charts || grid || chartStatus) && (
                <RealCaseCharts
                  name={kindName}
                  premium={chartCohort ? Boolean(outlook?.premium) : onPremium}
                  charts={charts}
                  grid={grid}
                  status={chartStatus}
                  waited={outlook?.premium ? null : (outlook?.daysWaiting ?? null)}
                  decided={!chartCohort && decided ? { shared: decided.shared, tracked: decided.tracked } : undefined}
                />
              )}
              {realLocked && (
                <RealCasesLocked name={kindName} cards={lockedCards} premium={lockedEngine ? Boolean(outlook?.premium) : onPremium} decided={!lockedEngine} />
              )}
              {nextStatus && c.current_status && <StatusNext status={c.current_status} kind="OPT and STEM OPT work permit" next={nextStatus} all={paid} canBuy={canBuy} />}
            </CaseGroup>
          )}

          {hasUscisData && (
            <CaseGroup
              id="uscis"
              title="Across the U.S."
              grid
              lead={
                asksLine
                  ? "Where your case sits in the green card line, and how USCIS is doing with this kind of case, from the numbers it publishes."
                  : asksBirth
                    ? "Your relative's visa line, and how USCIS is doing with this kind of case, from the numbers it publishes."
                    : numbersOffice
                      ? "How USCIS is doing with this kind of case at your field office and nationwide, from the numbers it publishes."
                      : "How USCIS is doing with this kind of case nationwide, from the numbers it publishes."
              }
              badge={hasPlan ? <IncludedBadge /> : undefined}
            >
              {lineOpen && (
                <div className="xl:col-span-2">
                  <GreenCardLineQuestion caseId={c.id} preference={c.eb_preference} country={c.chargeability} priorityDate={c.priority_date} />
                </div>
              )}
              {place && <EbInventoryCard place={place} full={paid} canBuy={canBuy} />}
              {birthOpen && (
                <div className="xl:col-span-2">
                  <BirthCountryQuestion caseId={c.id} saved={c.chargeability} />
                </div>
              )}
              {queue && <FamilyQueueCard queue={queue} />}
              {numbersOffice && <OfficeNumbersCard numbers={numbersOffice} />}
              {numbersUscis && <UscisNumbersCard numbers={numbersUscis} month={uscisMonth(c.form_type, c.filing_category)} full={paid} canBuy={canBuy} />}
              {premiumUse && (
                <PremiumCard
                  use={premiumUse}
                  kind={c.form_type === "I-129" ? (numbersUscis?.kind ?? null) : null}
                  yours={Boolean(outlook?.premium)}
                  full={paid}
                  canBuy={canBuy}
                />
              )}
            </CaseGroup>
          )}
        </div>
      )}

      {/* Reference, last on every screen: what the receipt number says, and where to read more. */}
      <Rise className="mt-10 grid gap-4 md:grid-cols-2">
        <section aria-labelledby="receipt-title" className={panel}>
          <h2 id="receipt-title" className={appSectionTitle}>
            About this receipt number
          </h2>
          <dl className="mt-3 grid gap-x-6 gap-y-3 text-small sm:grid-cols-2">
            <div>
              <dt className="text-caption text-slate">Office</dt>
              <dd className="font-medium text-midnight">{facts.office ?? `Office code ${facts.prefix}`}</dd>
            </div>
            {facts.fiscalYear !== null && (
              <div>
                <dt className="text-caption text-slate">Fiscal year in the number</dt>
                <dd className="font-medium text-midnight">
                  FY{facts.fiscalYear} <span className="font-normal text-slate">({facts.fiscalRange})</span>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-caption text-slate">Saved here</dt>
              <dd className="font-medium text-midnight">{shortDate.format(new Date(c.created_at))}</dd>
            </div>
          </dl>
          <Link href="/dashboard/answers/uscis-receipt-number-letters" className={`${link} mt-2`}>
            What the letters mean
            <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        </section>

        <section aria-labelledby="links-title" className={panel}>
          <h2 id="links-title" className={appSectionTitle}>
            Helpful links
          </h2>
          <ul className="mt-2 flex flex-col">
            {form && (
              <li>
                <Link href={`/dashboard/forms/${form.slug}`} className={link}>
                  Form {form.form} in plain English
                  <ArrowRight aria-hidden className="size-3.5" />
                </Link>
              </li>
            )}
            <li>
              <a href={USCIS_PROCESSING_TIMES} target="_blank" rel="noopener noreferrer" className={link}>
                Official processing times
                <ArrowUpRight aria-hidden className="size-3.5" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
            {form && (
              <li>
                <a href={officialFormUrl(form)} target="_blank" rel="noopener noreferrer" className={link}>
                  Form {form.form} on uscis.gov
                  <ArrowUpRight aria-hidden className="size-3.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            )}
            <li>
              <Link href={lawyersHref} className={link}>
                Find an immigration lawyer
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            </li>
          </ul>
        </section>
      </Rise>
    </UpgradeProvider>
  );
}

/** Marks a part of the page that comes with the person's plan, so they can see what they pay for. */
function IncludedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-teal/10 px-2 text-caption leading-5 font-medium text-teal">
      <Check aria-hidden className="size-3" strokeWidth={3} />
      In your plan
    </span>
  );
}

/** "2026-11-02" as "Nov 2, 2026". */
function shortDay(ymd: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(Date.parse(`${ymd}T00:00:00Z`));
}

/** A case with nothing left to watch gets no plan offer; a plan it already has keeps showing. */
function sellable(state: CaseAlertState, c: { current_status: string | null; uscis_not_found: boolean; checks_stopped: boolean }): CaseAlertState {
  if (state.kind !== "off") return state;
  if (caseFinished(c.current_status)) return { kind: "closed", why: "finished" };
  if (c.uscis_not_found || c.checks_stopped) return { kind: "closed", why: "not_found" };
  return state;
}

/** USCIS's sentence, with any uscis.gov address in it made into a link. Other addresses stay plain text. */
function UscisText({ text }: { text: string }) {
  const parts = text.split(/((?<![\w.@-])(?:https?:\/\/)?(?:www\.|my\.|egov\.)?uscis\.gov(?![\w-]|\.[A-Za-z])(?:\/[A-Za-z0-9\-._~/%]*[A-Za-z0-9/])?)/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <a
            key={i}
            href={/^https?:/.test(part) ? part.replace(/^http:/, "https:") : `https://${part}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue underline underline-offset-2 hover:text-midnight"
          >
            {part}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** When the person last refreshed this case, so a reload keeps counting down the minute. Null if unknown. */
async function lastRefresh(supabase: Awaited<ReturnType<typeof createClient>>, caseId: string) {
  const { data } = await supabase.from("cases").select("refreshed_at").eq("id", caseId).maybeSingle<{ refreshed_at: string | null }>();
  return data?.refreshed_at ?? null;
}
