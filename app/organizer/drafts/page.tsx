
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import Navbar from "../../components/Navbar";

type Draft = {
  id: string;
  name: string;
  city: string | null;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
};

export default function OrganizerDraftsPage() {
  const router = useRouter();

  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDrafts() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      // Проверяем права организатора
      const { data: permission, error: permissionError } = await supabase
        .from("approved_organizers")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      // Проверяем права администратора
      const { data: admin, error: adminError } = await supabase
        .from("platform_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "platform_admin")
        .maybeSingle();

      if (permissionError || adminError) {
        setError(
          permissionError?.message ||
          adminError?.message ||
          "Ошибка проверки доступа."
        );
        setLoading(false);
        return;
      }

      if (!permission && !admin) {
        setError("Нет прав доступа к кабинету организатора.");
        setLoading(false);
        return;
      }

      // Загружаем черновики текущего пользователя
      const { data, error: queryError } = await supabase
        .from("conferences")
        .select("id, name, city, start_date, end_date, created_at")
        .eq("organizer_id", user.id)
        .eq("status", "draft")
        .order("created_at", { ascending: false });

      if (queryError) {
        setError(queryError.message);
      } else {
        setDrafts(data || []);
      }

      setLoading(false);
    }

    loadDrafts();
  }, [router]);

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <Link
          href="/organizer"
          className="text-sm text-gray-400 transition hover:text-white"
        >
          ← Назад в кабинет
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-blue-400">
              MUNTRIA ORGANIZER CENTER
            </p>

            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
              Мои черновики
            </h1>

            <p className="mt-3 text-gray-400">
              Незавершённые конференции, которые ты можешь продолжить редактировать.
            </p>
          </div>

          <Link
            href="/organizer/create"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3.5 font-semibold transition hover:bg-blue-500"
          >
            + Создать конференцию
          </Link>
        </div>

        {loading && (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-10 text-center text-gray-400">
            Загружаем черновики...
          </div>
        )}

        {error && (
          <div className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            Ошибка загрузки: {error}
          </div>
        )}

        {!loading && !error && drafts.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center">
            <div className="text-4xl">📝</div>

            <h2 className="mt-5 text-xl font-semibold">
              Пока нет черновиков
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Сохрани конференцию как черновик, чтобы вернуться к ней позже.
            </p>

            <Link
              href="/organizer/create"
              className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold transition hover:bg-blue-500"
            >
              Создать конференцию
            </Link>
          </div>
        )}

        {!loading && !error && drafts.length > 0 && (
          <>
            <div className="mt-10 mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                Сохранённые черновики
              </h2>

              <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-sm text-amber-300">
                {drafts.length} шт.
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {drafts.map((draft) => (
                <article
                  key={draft.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-blue-500/40"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="text-xl font-bold">
                      {draft.name}
                    </h2>

                    <span className="shrink-0 rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-300">
                      Черновик
                    </span>
                  </div>

                  <div className="mt-5 space-y-2 text-sm text-gray-400">
                    <p>
                      📍 {draft.city || "Город не указан"}
                    </p>

                    <p>
                      📅 {draft.start_date || "Дата не указана"}
                      {draft.end_date ? ` — ${draft.end_date}` : ""}
                    </p>
                  </div>

                  <Link
                    href={`/organizer/edit/${draft.id}`}
                    className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500"
                  >
                    Открыть и редактировать →
                  </Link>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
