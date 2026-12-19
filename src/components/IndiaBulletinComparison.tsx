"use client";

import { toolUsed } from "@/lib/tool-events";
import { useState } from "react";
import Link from "next/link";
import { cutoffText, lineHistory, monthName } from "@/lib/visa-bulletin";
import { focusRing, textLink } from "@/lib/ui";

const eb2 = lineHistory("EB2", "india");
const eb3 = lineHistory("EB3", "india");

export function IndiaBulletinComparison() {
  const [index, setIndex] = useState(0);
  const rows = [eb2[index], eb3[index]];
  return (
    <div className="mt-5 rounded-2xl border border-border bg-white p-4 sm:p-6">
      <label className="flex flex-wrap items-center gap-3 font-semibold text-midnight">
        Bulletin month
        <select className={`min-h-11 max-w-full rounded-lg border border-border px-3 ${focusRing}`}
          value={index} onChange={e => { setIndex(Number(e.target.value)); toolUsed("india"); }}>
          {eb2.map((row, i) => <option key={row.month} value={i}>{monthName(row.month)}</option>)}
        </select>
      </label>
      <div aria-live="polite">
        <table className="mt-4 w-full table-fixed text-left text-small">
          <caption className="mb-2 text-left text-slate">India · {monthName(rows[0].month)} · Change since the previous bulletin</caption>
          <thead><tr><th scope="col" className="py-2">Chart</th><th scope="col">EB-2</th><th scope="col">EB-3</th></tr></thead>
          <tbody>{(["final", "filing"] as const).map(chart => (
            <tr key={chart} className="border-t border-border">
              <th className="py-3 pr-2" scope="row">{chart === "final" ? "Final action" : "Dates for filing"}</th>
              {rows.map((r, i) => <td key={i} className="py-3 pr-1 align-top tabular-nums">
                {cutoffText(r[chart])}
                <span className="mt-1 block text-caption text-slate">{r[chart === "final" ? "finalMove" : "filingMove"] ?? (index === eb2.length - 1 ? "First month shown" : r[chart] === (i === 0 ? eb2 : eb3)[index+1][chart] ? "No change" : "No comparable date")}</span>
              </td>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p className="mt-2 text-small text-slate">EB-3 here covers skilled workers and professionals. Check which chart USCIS accepts before using a filing date. Movement alone cannot tell you whether you qualify for another category.</p>
      <div className="mt-2 flex flex-wrap gap-x-5 text-small">
        <Link className={textLink} href="/visa-bulletin/eb2-india">EB-2 India history</Link>
        <Link className={textLink} href="/visa-bulletin/eb3-india">EB-3 India history</Link>
        <a className={textLink} href="#bulletin-alert">Get the next bulletin</a>
      </div>
    </div>
  );
}
