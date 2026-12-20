"use server";

import { deleteAccount } from "@/lib/account-delete";
import { DELETE_WORD } from "@/lib/account-delete-word";
import { COMPANY } from "@/lib/company";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type DeleteResult = { ok: true } | { ok: false; message: string };

/** Delete account in Settings: the signed-in person deletes their own account, after typing the word. */
export async function deleteMyAccount(typed: string): Promise<DeleteResult> {
  if (typed.trim().toLowerCase() !== DELETE_WORD) return { ok: false, message: `Type ${DELETE_WORD} to confirm.` };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Your session has ended. Sign in again, then delete your account." };
  const admin = createAdminClient();
  if (!admin) return { ok: false, message: "We couldn't delete your account right now. Please try again later." };
  try {
    await deleteAccount(admin, user.id);
  } catch (error) {
    console.error("Account deletion failed:", error instanceof Error ? error.message : "unknown error");
    return { ok: false, message: `We couldn't finish deleting your account. Please try again in a few minutes, or email ${COMPANY.email.privacy}.` };
  }
  // The sign-in record is gone; clear this browser's session cookies too.
  await supabase.auth.signOut({ scope: "local" }).catch(() => {});
  return { ok: true };
}
