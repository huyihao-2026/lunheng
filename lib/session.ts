import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";

export const getCurrentUser = cache(async () => currentUser());

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireOnboardedUser() {
  const user = await requireUser();
  if (!user.goalsJson || user.goalsJson === "[]") redirect("/onboarding");
  return user;
}
