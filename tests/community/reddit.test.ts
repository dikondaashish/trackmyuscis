/**
 * How a post from the API is read before anything is stored: a crosspost is its original, and a
 * username never stands in for the subreddit. Every name here is made up.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { normalize } from "../../src/lib/community-timelines/reddit.ts";
import { extractor } from "../../src/lib/community-timelines/extract.ts";
import { readPost } from "../../src/lib/community-timelines/sync.ts";
import { thing } from "./helpers.ts";

const TEXT = "I-485 received: March 2, 2026\nBiometrics done.\nI-485 approved: November 3, 2026";

describe("the subreddit of a post", () => {
  test("a crosspost is read as its original, under the original's subreddit", () => {
    const original = thing("o1", "greencard", "I-485 approved", TEXT);
    const cross = thing("c1", "USCIS", "I-485 approved", "", { is_self: false, crosspost_parent_list: [original] });
    const p = normalize(cross);
    assert.equal(p?.id, "o1");
    assert.equal(p?.subreddit, "greencard");
  });

  test("a crosspost of a post on a profile page is kept under the subreddit it was listed in, never the profile's name", async () => {
    const original = thing("o2", "u_made_up_person", "I-485 approved", TEXT);
    const cross = thing("c2", "USCIS", "I-485 approved", "", { is_self: false, crosspost_parent_list: [original] });
    const p = normalize(cross);
    assert.equal(p?.id, "o2");
    assert.equal(p?.subreddit, "USCIS");
    const stored = await readPost(p!, extractor({ offices: [] }));
    assert.equal(stored.subreddit, "USCIS");
    assert.ok(!JSON.stringify(stored).includes("made_up_person"), "nothing that is saved carries the name");
  });

  test("a profile post read on its own has no subreddit at all", () => {
    for (const name of ["u_made_up_person", "U_Made_Up_Person"]) {
      const p = normalize(thing("o3", name, "I-485 approved", TEXT));
      assert.equal(p?.subreddit, "");
    }
  });
});
