"use server";

import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { requireAuth } from "@/lib/auth-guard";
import { apps, categories } from "@/db/schema";

export type LibraryApp = {
  id: string;
  name: string;
  category: string;
  description: string;
  status: "Instalada" | "Pendiente";
  favorite: boolean;
  storeUrl: string;
  iconUrl: string | null;
};

type StoreMetadata = { packageName: string; iconUrl: string | null };

async function getGooglePlayMetadata(rawUrl: string): Promise<StoreMetadata | null> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("Introduce una URL válida de Google Play.");
  }

  if (
    url.protocol !== "https:" ||
    url.hostname !== "play.google.com" ||
    url.pathname !== "/store/apps/details"
  ) {
    throw new Error("Usa el enlace oficial de una aplicación en Google Play.");
  }

  const packageName = url.searchParams.get("id");
  if (!packageName || !/^[A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)+$/.test(packageName)) {
    throw new Error("El enlace de Google Play no contiene un identificador de aplicación válido.");
  }

  try {
    const response = await fetch(
      `https://play.google.com/store/apps/details?id=${encodeURIComponent(packageName)}&hl=en`,
      {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; AppVault/1.0)" },
        signal: AbortSignal.timeout(7000),
        cache: "no-store",
      },
    );

    if (!response.ok) return { packageName, iconUrl: null };
    const html = (await response.text()).slice(0, 2_000_000);
    const imageMatch =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ??
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    if (!imageMatch?.[1]) return { packageName, iconUrl: null };

    const imageUrl = new URL(imageMatch[1], "https://play.google.com");
    const trustedImageHost =
      imageUrl.hostname === "play-lh.googleusercontent.com" ||
      /^lh[3-6]\.googleusercontent\.com$/.test(imageUrl.hostname);

    return {
      packageName,
      iconUrl: imageUrl.protocol === "https:" && trustedImageHost ? imageUrl.toString() : null,
    };
  } catch {
    return { packageName, iconUrl: null };
  }
}

function toLibraryApp(
  app: typeof apps.$inferSelect,
  categoryName: string | null,
): LibraryApp {
  return {
    id: app.id,
    name: app.name,
    category: categoryName ?? "Sin categoría",
    description: app.description ?? "Sin descripción",
    status: app.status === "installed" ? "Instalada" : "Pendiente",
    favorite: app.favorite,
    storeUrl: app.storeUrl ?? "",
    iconUrl: app.iconUrl,
  };
}

export async function getAppIconPreviewAction(storeUrl: string): Promise<string | null> {
  await requireAuth();
  const cleanUrl = storeUrl.trim();
  if (!cleanUrl) return null;
  const metadata = await getGooglePlayMetadata(cleanUrl);
  return metadata?.iconUrl ?? null;
}

export async function getAppsAction(): Promise<LibraryApp[]> {
  await requireAuth();
  const rows = await db
    .select({ app: apps, categoryName: categories.name })
    .from(apps)
    .leftJoin(categories, eq(apps.categoryId, categories.id))
    .orderBy(desc(apps.createdAt));

  return rows.map(({ app, categoryName }) => toLibraryApp(app, categoryName));
}

export async function createAppAction(input: {
  name: string;
  description: string;
  category: string;
  status: "Instalada" | "Pendiente";
  storeUrl: string;
}): Promise<LibraryApp> {
  await requireAuth();
  const name = input.name.trim();
  const categoryName = input.category.trim();

  if (!name) throw new Error("El nombre de la aplicación es obligatorio.");
  if (name.length > 120) throw new Error("El nombre no puede superar 120 caracteres.");
  if (input.description.length > 500) throw new Error("La descripción es demasiado larga.");
  if (!categoryName || categoryName.length > 80) {
    throw new Error("La categoría no es válida.");
  }

  const storeUrl = input.storeUrl.trim();
  const metadata = storeUrl ? await getGooglePlayMetadata(storeUrl) : null;

  let [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.name, categoryName))
    .limit(1);

  if (!category) {
    [category] = await db
      .insert(categories)
      .values({ name: categoryName })
      .returning();
  }

  const [created] = await db
    .insert(apps)
    .values({
      name,
      description: input.description.trim() || null,
      storeUrl: storeUrl || null,
      packageName: metadata?.packageName ?? null,
      iconUrl: metadata?.iconUrl ?? null,
      status: input.status === "Instalada" ? "installed" : "pending",
      categoryId: category.id,
    })
    .returning();

  revalidatePath("/");
  return toLibraryApp(created, category.name);
}

export async function updateAppAction(
  id: string,
  changes: { favorite?: boolean; status?: "Instalada" | "Pendiente" },
): Promise<void> {
  await requireAuth();
  if (!id) throw new Error("Identificador de aplicación no válido.");

  const values: { favorite?: boolean; status?: string; updatedAt: Date } = {
    updatedAt: new Date(),
  };

  if (typeof changes.favorite === "boolean") values.favorite = changes.favorite;
  if (changes.status) {
    values.status = changes.status === "Instalada" ? "installed" : "pending";
  }

  if (Object.keys(values).length === 1) {
    throw new Error("No hay cambios para guardar.");
  }

  await db.update(apps).set(values).where(eq(apps.id, id));
  revalidatePath("/");
}

export async function deleteAppAction(id: string): Promise<void> {
  await requireAuth();
  if (!id) throw new Error("Identificador de aplicación no válido.");

  await db.delete(apps).where(eq(apps.id, id));
  revalidatePath("/");
}
