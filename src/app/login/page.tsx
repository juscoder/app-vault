"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Layers3, LockKeyhole } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL: "/",
      });

      if (result.error) {
        setError("Correo o contraseña incorrectos. Comprueba tus datos e inténtalo de nuevo.");
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("No se pudo iniciar sesión. Comprueba tu conexión e inténtalo de nuevo.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fa] px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-[#e8eaf0] bg-white p-7 shadow-sm sm:p-9">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6257e8] text-white shadow-lg shadow-indigo-200">
            <Layers3 size={22} />
          </span>
          <div>
            <p className="text-lg font-bold tracking-tight text-slate-900">AppVault</p>
            <p className="text-xs text-slate-400">Tu biblioteca digital</p>
          </div>
        </div>

        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#6257e8]">
            <LockKeyhole size={14} /> ACCESO PRIVADO
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Iniciar sesión</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Accede a tu biblioteca personal de aplicaciones.
          </p>
        </div>

        {error && <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">Correo electrónico</span>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition focus:border-[#8c83ed] focus:ring-4 focus:ring-[#6257e8]/10"
              placeholder="tu@correo.com"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">Contraseña</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition focus:border-[#8c83ed] focus:ring-4 focus:ring-[#6257e8]/10"
              placeholder="Tu contraseña"
            />
          </label>
          <button
            type="submit"
            disabled={isLoading}
            className="flex h-11 w-full items-center justify-center rounded-xl bg-[#6257e8] px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-[#5145d4] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Comprobando..." : "Entrar a AppVault"}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-400">Acceso restringido. No hay registro público.</p>
      </section>
    </main>
  );
}
