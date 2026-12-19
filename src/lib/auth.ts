import { redirect } from "next/navigation";
import { cache } from "react";
import { createServerSupabase } from "@/lib/supabase/server";

export type SessionUser = { id: string; email: string; isAdmin: boolean };

/** Signed-in user (verified with the auth server) and whether they manage the store. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const db = await createServerSupabase();
  const { data } = await db.auth.getUser();
  if (!data.user) return null;
  const { data: isAdmin } = await db.rpc("sn_is_admin");
  return { id: data.user.id, email: data.user.email ?? "", isAdmin: !!isAdmin };
});

export async function requireAdmin(): Promise<SessionUser> {
  const u = await getSessionUser();
  if (!u) redirect("/account?next=/admin");
  if (!u.isAdmin) redirect("/account");
  return u;
}
