/**
 * The blog: every post, newest first, plus reading time and related posts. Facts in each
 * post are checked against the official sources listed on it; `updated` moves when they are.
 */
import { marchVisaBulletin2027 } from "./posts/march-2027-visa-bulletin";
import { petitionApproved, workPermitApproved } from "./posts/pending-adjustment";
import type { Block, BlogPost, BlogTopic } from "./types";
import { travelBanCountriesList2026 } from "./posts/travel-ban-countries-list-2026";
import { premiumProcessingProposedRule } from "./posts/premium-processing-proposed-rule";
import { newN400FormSocialMedia } from "./posts/new-n-400-form-social-media";
import { uscisProcessingTimesDecember2026 } from "./posts/uscis-processing-times-december-2026";
import { uscisFy2026Numbers } from "./posts/uscis-fy2026-numbers";
import { h1b60DayGracePeriodProposal } from "./posts/h1b-60-day-grace-period-proposal";
import { uscisNewFilingAddressesDecember2026 } from "./posts/uscis-new-filing-addresses-december-2026";
import { advanceParoleTravelDelcarmenLara } from "./posts/advance-parole-travel-delcarmen-lara";
import { goldCardVisaI140g } from "./posts/gold-card-visa-i-140g";
import { uscisChangeOfAddress } from "./posts/uscis-change-of-address-10-day-rule";
import { h1bPrevailingWageLevels2027 } from "./posts/h1b-prevailing-wage-levels-2027";
import { o1Visa } from "./posts/o1-visa";
import { l1Visa } from "./posts/l1-visa";
import { tnVisa } from "./posts/tn-visa";
import { uscisCaseStuck } from "./posts/uscis-case-stuck";
import { eadAutomaticExtension } from "./posts/ead-automatic-extension";
import { h1b100kFee } from "./posts/h1b-100k-fee";
import { optBiometrics } from "./posts/opt-biometrics";
import { optDenied } from "./posts/opt-denied";
import { februaryVisaBulletin2027 } from "./posts/february-2027-visa-bulletin";
import { refugeeTravelDocument } from "./posts/refugee-travel-document";
import { dacaRenewal2026 } from "./posts/daca-renewal-2026";
import { eb1aCriteria } from "./posts/eb1a-criteria";
import { publicChargeRule2026 } from "./posts/public-charge-rule-2026";
import { greenCardInterviewQuestions } from "./posts/green-card-interview-questions";
import { uscisOnlineAccountAccessCode } from "./posts/uscis-online-account-access-code";
import { h1bCapGapOpt } from "./posts/h1b-cap-gap-opt";
import { formI797Notice } from "./posts/form-i-797-notice";
import { i864AffidavitOfSupport } from "./posts/i-864-affidavit-of-support";
import { i693MedicalExam } from "./posts/i-693-medical-exam";
import { h1bLottery } from "./posts/h1b-lottery";
import { permProcessingTime } from "./posts/perm-processing-time";
import { howToGetYourI94 } from "./posts/how-to-get-your-i-94";
import { marriageGreenCard } from "./posts/marriage-green-card";
import { k1FianceVisa } from "./posts/k1-fiance-visa";
import { i131StatusCheck } from "./posts/i-131-status-check";
import { h1bTransfer } from "./posts/h1b-transfer";
import { h1bExtension } from "./posts/h1b-extension-6-year-limit";
import { naturalizationInterviewAndOath } from "./posts/naturalization-interview-and-oath";
import { nvcCaseStatus } from "./posts/nvc-case-status";
import { i485StatusCheck } from "./posts/i-485-status-check";
import { eadStatusCheck } from "./posts/ead-status-check";
import { h1bLayoffGracePeriod } from "./posts/h1b-layoff-60-day-grace-period";
import { citizenshipTestQuestions } from "./posts/citizenship-test-questions";
import { decemberVisaBulletin2026 } from "./posts/december-2026-visa-bulletin";
import { januaryVisaBulletin2027 } from "./posts/january-2027-visa-bulletin";
import { optProcessingTime2026 } from "./posts/opt-processing-time-2026";
import { h1bCaseStatus } from "./posts/h1b-case-status";
import { n400CaseStatus } from "./posts/n-400-case-status";
import { i130CaseStatus } from "./posts/i-130-case-status";
import { i751StatusCheck } from "./posts/i-751-status-check";
import { uscisInPersonAppointment } from "./posts/uscis-in-person-appointment";
import { uscisPhoneNumberLivePerson } from "./posts/uscis-phone-number-live-person";
import { uscisExpediteRequest } from "./posts/uscis-expedite-request";
import { newCardIsBeingProduced } from "./posts/new-card-is-being-produced";
import { stemOptPending180Days } from "./posts/stem-opt-pending-180-days";
import { stemOptExtension2026 } from "./posts/stem-opt-extension-2026";
import { formI983ForStudents } from "./posts/form-i-983-for-students";
import { formI983ForEmployers } from "./posts/form-i-983-for-employers";
import { formI983ForSchools } from "./posts/form-i-983-for-schools";
import { optPremiumProcessing2026 } from "./posts/opt-premium-processing-2026";
import { optUnemployment90Days } from "./posts/opt-unemployment-90-days";
import { proposedOptFee2026 } from "./posts/proposed-opt-fee-2026";
import { f1FixedAdmissionRuleOnHold } from "./posts/f1-fixed-admission-rule-on-hold";
import { h4Ead2026 } from "./posts/h4-ead-2026";
import { eadDelays2026 } from "./posts/ead-delays-2026";
import { travelOnOpt2026 } from "./posts/travel-on-opt-2026";
import { stemDegreeEligibleCipCode } from "./posts/stem-degree-eligible-cip-code";
import { startWorkBeforeEad } from "./posts/start-work-before-ead";
import { f1GracePeriod60Days } from "./posts/f1-grace-period-60-days";
import { novemberVisaBulletin2026 } from "./posts/november-2026-visa-bulletin";
import { greenCardRenewal } from "./posts/green-card-renewal-i-90";
import { i140Status } from "./posts/i-140-status-check";

export type { Block, BlogPost, BlogSection, BlogTopic } from "./types";
export { AUTHORS, type AuthorId } from "./authors";

/** Newest first; posts published the same day keep this list's order (the first is featured). */
export const BLOG_POSTS: BlogPost[] = [
  newN400FormSocialMedia,
  premiumProcessingProposedRule,
  uscisProcessingTimesDecember2026,
  uscisFy2026Numbers,
  petitionApproved,
  workPermitApproved,
  marchVisaBulletin2027,
  formI983ForStudents,
  formI983ForEmployers,
  formI983ForSchools,
  travelBanCountriesList2026,
  h1b60DayGracePeriodProposal,
  uscisNewFilingAddressesDecember2026,
  advanceParoleTravelDelcarmenLara,
  goldCardVisaI140g,
  h1bPrevailingWageLevels2027,
  uscisChangeOfAddress,
  uscisCaseStuck,
  o1Visa,
  l1Visa,
  tnVisa,
  eadAutomaticExtension,
  h1b100kFee,
  optBiometrics,
  optDenied,
  februaryVisaBulletin2027,
  refugeeTravelDocument,
  dacaRenewal2026,
  eb1aCriteria,
  publicChargeRule2026,
  greenCardInterviewQuestions,
  h1bCapGapOpt,
  uscisOnlineAccountAccessCode,
  formI797Notice,
  i864AffidavitOfSupport,
  i693MedicalExam,
  marriageGreenCard,
  h1bLottery,
  howToGetYourI94,
  permProcessingTime,
  k1FianceVisa,
  nvcCaseStatus,
  h1bTransfer,
  naturalizationInterviewAndOath,
  i131StatusCheck,
  h1bExtension,
  i485StatusCheck,
  h1bLayoffGracePeriod,
  citizenshipTestQuestions,
  eadStatusCheck,
  h1bCaseStatus,
  n400CaseStatus,
  i130CaseStatus,
  i751StatusCheck,
  uscisInPersonAppointment,
  uscisPhoneNumberLivePerson,
  uscisExpediteRequest,
  newCardIsBeingProduced,
  stemOptPending180Days,
  decemberVisaBulletin2026,
  januaryVisaBulletin2027,
  optProcessingTime2026,
  stemOptExtension2026,
  optPremiumProcessing2026,
  optUnemployment90Days,
  proposedOptFee2026,
  novemberVisaBulletin2026,
  i140Status,
  greenCardRenewal,
  f1FixedAdmissionRuleOnHold,
  h4Ead2026,
  eadDelays2026,
  travelOnOpt2026,
  stemDegreeEligibleCipCode,
  startWorkBeforeEad,
  f1GracePeriod60Days,
].sort((a, b) =>
  b.published.localeCompare(a.published),
);

/** Topics in the order the blog's filter shows them. */
export const BLOG_TOPICS: BlogTopic[] = ["Visa Bulletin", "Students & OPT", "Green card", "Employment-based", "Citizenship", "Case status"];

/** Newest `updated` date across posts, for the sitemap and the feed. */
export const BLOG_UPDATED = BLOG_POSTS.reduce((max, p) => (p.updated > max ? p.updated : max), "2026-11-23");

export const getPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);

const words = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "").split(/\s+/).filter(Boolean).length;

function blockWords(b: Block): number {
  if (typeof b === "string") return words(b);
  if (Array.isArray(b)) return b.reduce((n, s) => n + words(s), 0);
  if (b.kind === "steps") return b.items.reduce((n, s) => n + words(s.title) + words(s.text), 0);
  if (b.kind === "table") return b.rows.flat().reduce((n, s) => n + words(s), 0) / 2;
  return words(b.title) + words(b.text);
}

/** Minutes at 220 words a minute, never under 2. */
export function readingMinutes(p: BlogPost) {
  const total =
    words(p.answer) +
    p.takeaways.reduce((n, t) => n + words(t), 0) +
    p.sections.reduce((n, s) => n + s.blocks.reduce((m, b) => m + blockWords(b), 0), 0) +
    p.faq.reduce((n, f) => n + words(f.q) + words(f.a), 0);
  return Math.max(2, Math.round(total / 220));
}

/**
 * Same topic first, then the others. The list starts just after the post itself and wraps
 * round, so every post is linked from other posts instead of all of them linking to the same newest three.
 */
export function relatedPosts(p: BlogPost, count = 3) {
  const at = BLOG_POSTS.findIndex((x) => x.slug === p.slug);
  const after = [...BLOG_POSTS.slice(at + 1), ...BLOG_POSTS.slice(0, Math.max(at, 0))];
  return [...after.filter((x) => x.topic === p.topic), ...after.filter((x) => x.topic !== p.topic)].slice(0, count);
}
