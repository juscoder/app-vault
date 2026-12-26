import "server-only";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function requireAuth() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    throw new Error("No autorizado. Inicia sesión para continuar.");
  }

  return session;
}
