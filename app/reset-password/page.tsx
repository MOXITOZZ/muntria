
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [validSession, setValidSession] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function checkRecoverySession() {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        }

        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        setValidSession(!!data.session);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Ссылка недействительна или устарела."
        );
      } finally {
        setChecking(false);
      }
    }

    checkRecoverySession();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 6) {
      setError("Пароль должен содержать минимум 6 символов.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Пароли не совпадают.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) throw error;

      setMessage("Пароль успешно изменён! Сейчас ты перейдёшь на страницу входа.");

      await supabase.auth.signOut();

      setTimeout(() => {
        router.push("/login");
      }, 1800);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось изменить пароль."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080b14] px-6 py-12 text-white">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-10 block text-center text-3xl font-black tracking-widest"
        >
          MUNTRIA<span className="text-blue-500">.</span>
        </Link>

        <div className="rounded-3xl border border-white/10 bg-[#111827] p-8 shadow-2xl sm:p-10">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold">Новый пароль</h1>
            <p className="mt-3 text-sm text-gray-400">
              Придумай новый пароль для своего аккаунта MUNTRIA
            </p>
          </div>

          {checking ? (
            <p className="text-center text-gray-400">Проверяем ссылку...</p>
          ) : !validSession ? (
            <div className="space-y-5">
              <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                {error || "Ссылка недействительна или устарела. Запроси новую ссылку для восстановления."}
              </p>
              <Link
                href="/login"
                className="block w-full rounded-xl bg-blue-600 py-3.5 text-center font-semibold transition hover:bg-blue-500"
              >
                Вернуться ко входу
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Новый пароль
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Минимум 6 символов"
                  className="w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-white outline-none transition focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Повтори новый пароль
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Повтори пароль"
                  className="w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-white outline-none transition focus:border-blue-500"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              {message && (
                <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-300">
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !!message}
                className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Сохраняем..." : "Сохранить новый пароль"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
