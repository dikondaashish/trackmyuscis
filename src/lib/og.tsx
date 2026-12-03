/**
 * Social share card (1200 × 630), used by every opengraph-image route.
 * Left: logo, title, one line. Right: the page's photo or the brand illustration.
 * Rendered at build time with Inter; colours come from the brand palette.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { COMPANY } from "@/lib/company";
import { centsText, perDayCents, PLANS, planPrice, type PlanId } from "@/lib/billing/plans";
import { DECIDED, FIRST_DAY, LIKELY, STEP, YOUR_DAY } from "@/components/home/demo-data";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";


const C = { midnight: "#10223D", blue: "#285AC7", teal: "#087F79", ice: "#EAF1FC", cloud: "#F8FAFC", slate: "#516176", border: "#DDE6F0" };

/**
 * The homepage card's right side: the hero demo's saved case, its status and our estimate with
 * the chart of when similar cases were decided, drawn here so the share card looks like the product. Made-up values, labelled "Example" like on the page.
 */
function ProductArt() {
  return (
    <div style={{ display: "flex", width: 600, height: 630, background: C.cloud, paddingTop: 64, paddingLeft: 44, overflow: "hidden" }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: 512,
          height: 640,
          background: "#FFFFFF",
          border: `1px solid ${C.border}`,
          borderRadius: 22,
          boxShadow: "0 30px 60px -30px rgba(16,34,61,0.35)",
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", padding: "14px 20px", background: C.cloud, borderBottom: `1px solid ${C.border}` }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 12, height: 12, borderRadius: 999, background: C.border, marginRight: 8 }} />
          ))}
          <div style={{ display: "flex", marginLeft: 12, padding: "6px 14px", borderRadius: 8, border: `1px solid ${C.border}`, background: "#FFFFFF", fontSize: 15, color: C.slate }}>
            trackmyuscis.com/dashboard
          </div>
          <div style={{ display: "flex", marginLeft: 12, padding: "4px 12px", borderRadius: 999, border: `1px solid ${C.border}`, background: "#FFFFFF", fontSize: 15, color: C.slate }}>
            Example
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", padding: "24px 24px", background: C.cloud, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 22, fontWeight: 600, color: C.midnight }}>
            Work permit
            <div style={{ display: "flex", marginLeft: 12, padding: "2px 10px", borderRadius: 999, border: `1px solid ${C.border}`, background: "#FFFFFF", fontSize: 15, fontWeight: 400, color: C.slate }}>
              I-765
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 4, fontSize: 16, color: C.slate }}>IOE0912345678</div>

          <div style={{ display: "flex", flexDirection: "column", marginTop: 18, padding: "18px 20px", borderRadius: 14, border: `1px solid ${C.border}`, background: "#FFFFFF" }}>
            <div style={{ display: "flex", alignItems: "center", alignSelf: "flex-start", padding: "4px 12px", borderRadius: 999, background: C.ice, color: C.blue, fontSize: 15, fontWeight: 600 }}>
              <div style={{ width: 7, height: 7, borderRadius: 999, background: C.blue, marginRight: 8 }} />
              Processing
            </div>
            <div style={{ display: "flex", marginTop: 12, fontSize: 19, fontWeight: 600, color: C.midnight }}>Case Is Being Actively Reviewed By USCIS</div>
            <div style={{ display: "flex", marginTop: 4, fontSize: 16, color: C.slate }}>In this status since Oct 2 · 62 days</div>
          </div>

          {/* Our estimate, with the chart of when similar cases were decided, as in the hero demo. */}
          <div style={{ display: "flex", flexDirection: "column", marginTop: 14, padding: "18px 20px", borderRadius: 14, border: "1px solid rgba(40,90,199,0.3)", background: "#FFFFFF" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", fontSize: 16, fontWeight: 600, color: C.midnight }}>Our estimate, from real cases</div>
              <div style={{ display: "flex", padding: "3px 10px", borderRadius: 999, background: C.ice, color: C.blue, fontSize: 14, fontWeight: 600 }}>Plan</div>
            </div>
            <div style={{ display: "flex", marginTop: 8, fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", color: C.midnight }}>Likely by Jan 14, 2027</div>
            <div style={{ display: "flex", position: "relative", alignItems: "flex-end", height: 120, marginTop: 22 }}>
              {DECIDED.map((n, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    flex: 1,
                    height: `${(n / Math.max(...DECIDED)) * 100}%`,
                    marginLeft: i ? 5 : 0,
                    borderRadius: "6px 6px 0 0",
                    background: i === LIKELY ? C.blue : "rgba(40,90,199,0.3)",
                  }}
                />
              ))}
              <div
                style={{
                  position: "absolute",
                  top: -6,
                  bottom: 0,
                  left: `${((YOUR_DAY - FIRST_DAY) / (DECIDED.length * STEP)) * 100}%`,
                  borderLeft: `2px dashed ${C.teal}`,
                  display: "flex",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ display: "flex", marginLeft: 6, padding: "2px 8px", borderRadius: 6, background: C.teal, color: "#FFFFFF", fontSize: 13, fontWeight: 600 }}>
                  You · day {YOUR_DAY}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, paddingTop: 8, borderTop: `1px solid ${C.border}`, fontSize: 14, color: C.slate }}>
              <div style={{ display: "flex" }}>Day {FIRST_DAY}</div>
              <div style={{ display: "flex", fontWeight: 600, color: C.blue }}>
                Most decided by day {FIRST_DAY + LIKELY * STEP}–{FIRST_DAY + LIKELY * STEP + STEP - 1}
              </div>
              <div style={{ display: "flex" }}>Day {FIRST_DAY + DECIDED.length * STEP}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The pricing card's right side: every plan with its cost per day over a six-month wait, as the homepage shows. */
function PlansArt() {
  const rows: { id: PlanId; unit: string; per: string; best?: boolean }[] = [
    { id: "pass", unit: "once per case", per: "a day", best: true },
    { id: "monthly", unit: "a month", per: "a day" },
    { id: "family", unit: `for ${PLANS.family.cases} cases`, per: "a day per case" },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 600, height: 630, background: C.cloud, padding: "48px 48px" }}>
      <div style={{ display: "flex", fontSize: 18, color: C.slate }}>If your case takes 6 months</div>
      {rows.map((r) => (
        <div
          key={r.id}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: r.id === "pass" ? 30 : 18,
            padding: "22px 26px",
            borderRadius: 18,
            border: r.best ? `2px solid ${C.blue}` : `1px solid ${C.border}`,
            background: r.best ? C.ice : "#FFFFFF",
            position: "relative",
          }}
        >
          {r.best && (
            <div style={{ position: "absolute", top: -14, left: 22, display: "flex", padding: "4px 12px", borderRadius: 999, background: C.blue, color: "#FFFFFF", fontSize: 14, fontWeight: 600 }}>
              Lowest cost for one case
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 20, fontWeight: 600, color: C.midnight }}>{PLANS[r.id].name}</div>
            <div style={{ display: "flex", alignItems: "baseline", marginTop: 4 }}>
              <div style={{ display: "flex", fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em", color: C.midnight }}>{planPrice(r.id)}</div>
              <div style={{ display: "flex", marginLeft: 8, fontSize: 16, color: C.slate }}>{r.unit}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <div style={{ display: "flex", fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em", color: C.blue }}>{centsText(perDayCents(r.id, 6))}</div>
            <div style={{ display: "flex", fontSize: 15, color: C.slate }}>{r.per}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * `art` is a file in src/assets/og (photo crops share the photo's file name; "brand" is the
 * illustration), "product" for the drawn case page or "plans" for the plans with their cost per day. `accent` is a second title line in blue,
 * as the homepage headline has.
 */
export function ogImage({ title, accent, description, art = "brand" }: { title: string; accent?: string; description?: string; art?: string }) {
  // Synchronous reads keep the image prerenderable at build time (async I/O would defer it to request time).
  // Each path is scoped to its own folder so the bundler traces only those files.
  const regular = readFileSync(join(process.cwd(), "src/assets/fonts/Inter-400.ttf"));
  const semibold = readFileSync(join(process.cwd(), "src/assets/fonts/Inter-600.ttf"));
  const logo = readFileSync(join(process.cwd(), "public/brand/logo-primary.svg"));
  const picture = art === "product" || art === "plans" ? null : readFileSync(join(process.cwd(), "src/assets/og", `${art.replace(/[^a-z0-9-]/gi, "")}.jpg`));
  const longest = Math.max(title.length, accent?.length ?? 0);
  const titleSize = accent ? (longest > 28 ? 44 : 52) : title.length > 60 ? 48 : title.length > 36 ? 56 : 64;
  const line = description && description.length > 110 ? `${description.slice(0, 107).replace(/\s+\S*$/, "")}…` : description;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#FFFFFF", fontFamily: "Inter" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 600, padding: "56px 56px 52px", borderRight: "1px solid #DDE6F0" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img> */}
          <img src={`data:image/svg+xml;base64,${logo.toString("base64")}`} alt="" width={241} height={40} />
          <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", marginBottom: "auto" }}>
            <div style={{ fontSize: titleSize, fontWeight: 600, lineHeight: 1.1, letterSpacing: "-0.022em", color: "#10223D" }}>
              {title}
            </div>
            {accent && (
              <div style={{ marginTop: 4, fontSize: titleSize, fontWeight: 600, lineHeight: 1.1, letterSpacing: "-0.022em", color: C.blue, textWrap: "balance" }}>
                {accent}
              </div>
            )}
            {line && <div style={{ marginTop: 20, fontSize: 24, lineHeight: 1.45, color: "#516176", display: "flex" }}>{line}</div>}
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 20, color: "#516176" }}>
            <div style={{ width: 10, height: 10, borderRadius: 999, background: "#087F79", marginRight: 12 }} />
            {COMPANY.domain}
          </div>
        </div>
        {picture ? (
          // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img>
          <img src={`data:image/jpeg;base64,${picture.toString("base64")}`} alt="" width={600} height={630} style={{ objectFit: "cover" }} />
        ) : art === "plans" ? (
          <PlansArt />
        ) : (
          <ProductArt />
        )}
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Inter", data: regular, weight: 400, style: "normal" },
        { name: "Inter", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}
