"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { createAppAction, deleteAppAction, getAppIconPreviewAction, getAppsAction, updateAppAction, type LibraryApp } from "./actions";
import {
  ArrowUpRight,
  Bookmark,
  Bot,
  BriefcaseBusiness,
  Cloud,
  Gamepad2,
  Grid2X2,
  Heart,
  Layers3,
  Plus,
  Search,
  Settings2,
  Smartphone,
  Sparkles,
  Star,
  Wallet,
  X,
  Trash2,
  Check,
} from "lucide-react";

type AppStatus = "Instalada" | "Pendiente";

type AppItem = LibraryApp & { icon: string; tone: string };

const categoryOptions = [
  { name: "Productividad", icon: BriefcaseBusiness },
  { name: "Inteligencia artificial", icon: Bot },
  { name: "Finanzas", icon: Wallet },
  { name: "Herramientas", icon: Settings2 },
  { name: "Entretenimiento", icon: Gamepad2 },
];

const iconTones = [
  "bg-[#e9e7ff] text-[#6257e8]",
  "bg-[#d9f2e9] text-[#14785c]",
  "bg-[#fff0d5] text-[#bd7915]",
  "bg-[#ffe5e1] text-[#d65a4c]",
  "bg-[#e4eaff] text-[#3154b8]",
];

function AppIcon({ icon, tone, iconUrl }: { icon: string; tone: string; iconUrl: string | null }) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => setImageFailed(false), [iconUrl]);

  return (
    <div className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[17px] text-[22px] font-semibold shadow-sm ring-1 ring-black/5 ${tone}`}>
      {iconUrl && !imageFailed ? (
        <img src={iconUrl} alt="" onError={() => setImageFailed(true)} className="h-full w-full object-cover" />
      ) : icon}
    </div>
  );
}

function decorateApp(app: LibraryApp, index: number): AppItem {
  return {
    ...app,
    icon: app.name.charAt(0).toUpperCase(),
    tone: iconTones[index % iconTones.length],
  };
}

export default function LibraryClient() {
  const router = useRouter();
  const [apps, setApps] = useState<AppItem[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    getAppsAction()
      .then((rows) => setApps(rows.map((app, index) => decorateApp(app, index))))
      .catch(() => setErrorMessage("No se pudo cargar la biblioteca. Comprueba la conexión con Neon."));
  }, []);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas las apps");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [newCategory, setNewCategory] = useState("Productividad");
  const [newStatus, setNewStatus] = useState<AppStatus>("Pendiente");
  const [storeUrl, setStoreUrl] = useState("");
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  const filteredApps = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return apps.filter((app) => {
      const matchesSearch =
        app.name.toLowerCase().includes(normalizedSearch) ||
        app.description.toLowerCase().includes(normalizedSearch);
      const matchesCategory = category === "Todas las apps" || app.category === category;
      const matchesStatus = statusFilter === "Todos" || app.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus && (!favoritesOnly || app.favorite);
    });
  }, [apps, search, category, statusFilter, favoritesOnly]);

  const favoriteCount = apps.filter((app) => app.favorite).length;
  const pendingCount = apps.filter((app) => app.status === "Pendiente").length;

  async function addApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;

    try {
      setErrorMessage("");
      const created = await createAppAction({
        name: cleanName,
        category: newCategory,
        description: description.trim(),
        status: newStatus,
        storeUrl: storeUrl.trim(),
      });

      setApps((current) => [decorateApp(created, current.length), ...current]);
      setCategory("Todas las apps");
      setStatusFilter("Todos");
      setFavoritesOnly(false);
      setSearch("");
      setName("");
      setDescription("");
      setStoreUrl("");
      setNewCategory("Productividad");
      setNewStatus("Pendiente");
      setIsFormOpen(false);
    } catch {
      setErrorMessage("No se pudo guardar la aplicación. Inténtalo de nuevo.");
    }
  }

  async function toggleFavorite(id: string) {
    const app = apps.find((item) => item.id === id);
    if (!app) return;

    try {
      setErrorMessage("");
      await updateAppAction(id, { favorite: !app.favorite });
      setApps((current) =>
        current.map((item) => item.id === id ? { ...item, favorite: !item.favorite } : item),
      );
    } catch {
      setErrorMessage("No se pudo actualizar el favorito.");
    }
  }

  async function toggleStatus(id: string) {
    const app = apps.find((item) => item.id === id);
    if (!app) return;
    const nextStatus = app.status === "Instalada" ? "Pendiente" : "Instalada";

    try {
      setErrorMessage("");
      await updateAppAction(id, { status: nextStatus });
      setApps((current) =>
        current.map((item) => item.id === id ? { ...item, status: nextStatus } : item),
      );
    } catch {
      setErrorMessage("No se pudo actualizar el estado de la aplicación.");
    }
  }

  async function deleteApp(id: string) {
    try {
      setErrorMessage("");
      await deleteAppAction(id);
      setApps((current) => current.filter((app) => app.id !== id));
    } catch {
      setErrorMessage("No se pudo eliminar la aplicación.");
    }
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px]">
        <aside className="hidden w-[250px] shrink-0 border-r border-[#e8eaf0] bg-white px-5 py-7 lg:flex lg:flex-col">
          <a href="#" className="mb-10 flex items-center gap-3 px-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#6257e8] text-white shadow-lg shadow-indigo-200"><Layers3 size={21} /></span>
            <span><span className="block text-[17px] font-bold tracking-tight">AppVault</span><span className="text-xs text-slate-400">Tu biblioteca digital</span></span>
          </a>
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Biblioteca</p>
          <nav className="space-y-1">
            <button onClick={() => { setCategory("Todas las apps"); setFavoritesOnly(false); }} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13px] transition ${category === "Todas las apps" && !favoritesOnly ? "bg-[#f0efff] font-semibold text-[#5548d7]" : "text-slate-600 hover:bg-slate-50"}`}>
              <span className="flex items-center gap-3"><Grid2X2 size={16} />Todas las apps</span><span className="text-xs text-slate-400">{apps.length}</span>
            </button>
            {categoryOptions.map(({ name: itemName, icon: Icon }) => (
              <button key={itemName} onClick={() => { setCategory(itemName); setFavoritesOnly(false); }} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13px] transition ${category === itemName ? "bg-[#f0efff] font-semibold text-[#5548d7]" : "text-slate-600 hover:bg-slate-50"}`}>
                <span className="flex items-center gap-3"><Icon size={16} />{itemName}</span>
                <span className="text-xs text-slate-400">{apps.filter((app) => app.category === itemName).length}</span>
              </button>
            ))}
            <button onClick={() => { setFavoritesOnly(true); setCategory("Todas las apps"); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] transition ${favoritesOnly ? "bg-[#f0efff] font-semibold text-[#5548d7]" : "text-slate-600 hover:bg-slate-50"}`}><Heart size={16} />Favoritas <span className="ml-auto text-xs text-slate-400">{favoriteCount}</span></button>
          </nav>
          <div className="mt-auto rounded-2xl bg-[#f7f6ff] p-4">
            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#6257e8]"><Cloud size={17} /></div>
            <p className="text-xs font-semibold text-slate-800">Tu colección, siempre contigo</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">La sincronización en la nube llegará en una próxima fase.</p>
          </div>
        </aside>

        <section className="min-w-0 flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-9">
          <header className="mb-9 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 lg:hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6257e8] text-white"><Layers3 size={19} /></span>
              <span className="font-bold">AppVault</span>
            </div>
            <div className="hidden text-sm text-slate-400 sm:block">Mi espacio <span className="px-2">/</span><span className="font-medium text-slate-700">Biblioteca</span></div>
            <div className="flex items-center gap-2">
              <span className="hidden text-xs text-slate-400 sm:inline">Biblioteca sincronizada</span>
              <button onClick={async () => { await authClient.signOut(); router.replace("/login"); router.refresh(); }} className="rounded-xl border border-[#e8eaf0] px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50">Cerrar sesión</button>
            </div>
          </header>

          {errorMessage && <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{errorMessage}</p>}

          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#6257e8]"><Sparkles size={14} /> TU ESPACIO PERSONAL</div>
              <h1 className="text-3xl font-bold tracking-[-.04em] text-slate-900 sm:text-[38px]">Tu biblioteca de apps</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">Todas las aplicaciones que usas, descubres o quieres probar. En un solo lugar.</p>
            </div>
            <button onClick={() => setIsFormOpen(true)} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#6257e8] px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-[#5145d4]"><Plus size={17} /> Agregar aplicación</button>
          </div>

          <div className="mb-7 grid gap-3 sm:grid-cols-3">
            {[
              { label: "Aplicaciones guardadas", value: apps.length, icon: Smartphone, note: "En tu biblioteca" },
              { label: "Favoritas", value: favoriteCount, icon: Heart, note: "Acceso rápido" },
              { label: "Por probar", value: pendingCount, icon: Bookmark, note: "Descubrimientos nuevos" },
            ].map(({ label, value, icon: Icon, note }) => (
              <div key={label} className="rounded-2xl border border-[#e8eaf0] bg-white p-4">
                <div className="mb-3 flex items-center justify-between"><span className="text-xs font-medium text-slate-500">{label}</span><Icon size={16} className="text-[#8178e9]" /></div>
                <div className="flex items-end justify-between"><span className="text-2xl font-bold tracking-tight text-slate-900">{value.toString().padStart(2, "0")}</span><span className="text-[11px] text-slate-400">{note}</span></div>
              </div>
            ))}
          </div>

          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-[360px]">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Buscar aplicaciones" placeholder="Buscar en tu biblioteca..." className="h-11 w-full rounded-xl border border-[#e8eaf0] bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#a49df4] focus:ring-4 focus:ring-[#6257e8]/10" />
            </div>
            <select aria-label="Filtrar por estado" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-10 rounded-xl border border-[#e8eaf0] bg-white px-3 text-xs font-medium text-slate-600 outline-none focus:border-[#a49df4]">
              <option value="Todos">Todos los estados</option>
              <option value="Instalada">Instaladas</option>
              <option value="Pendiente">Pendientes</option>
            </select>
          </div>

          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">{favoritesOnly ? "Aplicaciones favoritas" : category} <span className="ml-1 font-normal text-slate-400">({filteredApps.length})</span></h2>
            {(category !== "Todas las apps" || favoritesOnly || statusFilter !== "Todos" || search) && <button onClick={() => { setCategory("Todas las apps"); setFavoritesOnly(false); setStatusFilter("Todos"); setSearch(""); }} className="text-xs font-semibold text-[#6257e8]">Limpiar filtros</button>}
          </div>

          {filteredApps.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredApps.map((app) => (
                <article key={app.id} className="group flex min-w-0 items-center gap-3 rounded-2xl border border-[#e8eaf0] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#d4d0ff] hover:shadow-lg hover:shadow-slate-200/50">
                  <AppIcon icon={app.icon} tone={app.tone} iconUrl={app.iconUrl} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><h3 className="truncate text-[13px] font-bold text-slate-800">{app.name}</h3></div>
                    <p className="mt-1 truncate text-[11px] text-slate-500">{app.description}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2"><span className="rounded-md bg-slate-50 px-1.5 py-1 text-[10px] text-slate-500">{app.category}</span><button onClick={() => void toggleStatus(app.id)} className={`text-[10px] hover:underline ${app.status === "Instalada" ? "text-emerald-600" : "text-amber-600"}`}>· {app.status}</button></div>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <button onClick={() => void toggleFavorite(app.id)} aria-label={app.favorite ? `Quitar ${app.name} de favoritas` : `Añadir ${app.name} a favoritas`} className="rounded-lg p-1.5 text-slate-300 transition hover:bg-amber-50 hover:text-amber-500">{app.favorite ? <Star size={15} className="fill-amber-400 text-amber-400" /> : <Star size={15} />}</button>
                    <button onClick={() => void deleteApp(app.id)} aria-label={`Eliminar ${app.name}`} className="rounded-lg p-1.5 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500"><Trash2 size={14} /></button>
                    {app.storeUrl && <a href={app.storeUrl} target="_blank" rel="noreferrer" aria-label={`Ver ${app.name} en Google Play`} className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-50 hover:text-[#6257e8]"><ArrowUpRight size={15} /></a>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#dcdfea] bg-white px-5 py-14 text-center">
              <Search className="mx-auto mb-3 text-slate-300" size={25} />
              <p className="text-sm font-semibold text-slate-700">No encontramos aplicaciones</p>
              <p className="mt-1 text-xs text-slate-400">Prueba con otra búsqueda o cambia los filtros.</p>
            </div>
          )}

          <footer className="mt-10 flex flex-col gap-2 border-t border-[#e8eaf0] py-5 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>AppVault · Tu colección digital, siempre contigo.</span>
            <span>Tus aplicaciones se guardan en tu biblioteca.</span>
          </footer>
        </section>
      </div>

      {isFormOpen && (
        <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsFormOpen(false); }} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]">
          <section role="dialog" aria-modal="true" aria-labelledby="add-app-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between">
              <div><div className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#6257e8]">Tu colección</div><h2 id="add-app-title" className="text-xl font-bold text-slate-900">Agregar aplicación</h2><p className="mt-1 text-xs text-slate-500">Completa los datos para crear una ficha.</p></div>
              <button onClick={() => setIsFormOpen(false)} aria-label="Cerrar formulario" className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <form onSubmit={addApp} className="space-y-4">
              <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Nombre *</span><input required autoFocus maxLength={60} value={name} onChange={(event) => setName(event.target.value)} placeholder="Ej. Spotify" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#8c83ed] focus:ring-4 focus:ring-[#6257e8]/10" /></label>
              <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Descripción</span><input maxLength={120} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="¿Para qué sirve esta app?" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#8c83ed] focus:ring-4 focus:ring-[#6257e8]/10" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Categoría</span><select value={newCategory} onChange={(event) => setNewCategory(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-2 text-xs outline-none focus:border-[#8c83ed]">{categoryOptions.map((item) => <option key={item.name}>{item.name}</option>)}</select></label>
                <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">Estado</span><select value={newStatus} onChange={(event) => setNewStatus(event.target.value as AppStatus)} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-2 text-xs outline-none focus:border-[#8c83ed]"><option>Instalada</option><option>Pendiente</option></select></label>
              </div>
              <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-700">URL de Google Play (opcional)</span><input type="url" value={storeUrl} onChange={(event) => { setStoreUrl(event.target.value); setIconPreview(null); }} onBlur={async () => { if (!storeUrl.trim()) return; setIsPreviewLoading(true); try { setIconPreview(await getAppIconPreviewAction(storeUrl)); } catch { setIconPreview(null); } finally { setIsPreviewLoading(false); } }} placeholder="https://play.google.com/store/apps/..." className="h-11 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-[#8c83ed] focus:ring-4 focus:ring-[#6257e8]/10" /><span className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400">{isPreviewLoading ? "Buscando icono..." : iconPreview ? "Icono encontrado" : storeUrl.trim() ? "Si no se encuentra el icono, se usará la inicial." : "Pega el enlace oficial para intentar obtener el icono."}</span>{iconPreview && <img src={iconPreview} alt="Vista previa del icono" className="mt-2 h-12 w-12 rounded-xl object-cover ring-1 ring-black/10" />}</label>
              <div className="flex gap-2 pt-2"><button type="button" onClick={() => setIsFormOpen(false)} className="h-11 flex-1 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancelar</button><button type="submit" className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#6257e8] text-sm font-semibold text-white hover:bg-[#5145d4]"><Check size={16} /> Guardar app</button></div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
