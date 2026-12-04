
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import Navbar from "../components/Navbar";

type Conference = {
  id: string;
  name: string;
  city: string | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  format: string;
};

type Tab = "conferences" | "drafts";

export default function OrganizerDashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [conferences, setConferences] = useState<Conference[]>([]);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("conferences");

  useEffect(() => {
    async function loadOrganizerDashboard() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      // Проверяем одобрение организатора
      const { data: approval, error: approvalError } = await supabase
        .from("approved_organizers")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      // Проверяем роль администратора
      const { data: admin, error: adminError } = await supabase
        .from("platform_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "platform_admin")
        .maybeSingle();

      if (approvalError || adminError) {
        setError(
          approvalError?.message ||
          adminError?.message ||
          "Ошибка проверки доступа."
        );
        setLoading(false);
        return;
      }

      const userIsAdmin = !!admin;
      const userIsOrganizer = !!approval;

      if (!userIsAdmin && !userIsOrganizer) {
        setAuthorized(false);
        setLoading(false);
        return;
      }

      setIsAdmin(userIsAdmin);
      setAuthorized(true);

      // Загружаем собственные конференции пользователя
      const { data, error: conferencesError } = await supabase
        .from("conferences")
        .select("id, name, city, start_date, end_date, status, format")
        .eq("organizer_id", user.id)
        .order("created_at", { ascending: false });

      if (conferencesError) {
        setError(conferencesError.message);
      } else {
        setConferences(data || []);
      }

      setLoading(false);
    }

    loadOrganizerDashboard();
  }, [router]);

  const publishedConferences = conferences.filter(
    (item) => item.status !== "draft"
  );

  const drafts = conferences.filter(
    (item) => item.status === "draft"
  );

  const visibleConferences =
    activeTab === "drafts" ? drafts : publishedConferences;

  const statusLabels: Record<string, string> = {
    draft: "Черновик",
    published: "Опубликована",
    ongoing: "Идёт",
    completed: "Завершена",
    cancelled: "Отменена",
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d18] text-white">
        Проверяем доступ к кабинету...
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="min-h-screen bg-[#080d18] text-white">
        <Navbar />

        <section className="mx-auto max-w-2xl px-6 py-24 text-center">
          <div className="mb-6 text-5xl">🛡️</div>

          <h1 className="text-3xl font-bold">
            Доступ ограничен
          </h1>

          <p className="mt-4 leading-7 text-gray-400">
            Кабинет доступен только одобренным организаторам
            и администраторам MUNTRIA.
            Сначала подай заявку и дождись её одобрения.
          </p>

          <Link
            href="/become-organizer"
            className="mt-8 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
          >
            Подать заявку
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-blue-400">
              MUNTRIA ORGANIZER CENTER
            </p>

            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
              Кабинет организатора
            </h1>

            <p className="mt-3 text-gray-400">
              Управляй своими конференциями и организацией мероприятий.
            </p>

            {isAdmin && (
              <span className="mt-4 inline-flex rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-300">
                PLATFORM ADMIN
              </span>
            )}
          </div>

          <Link
            href="/organizer/create"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3.5 font-semibold transition hover:bg-blue-500"
          >
            + Создать конференцию
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <p className="text-sm text-gray-400">
              Всего конференций
            </p>
            <p className="mt-3 text-3xl font-bold">
              {conferences.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <p className="text-sm text-gray-400">
              Опубликовано
            </p>
            <p className="mt-3 text-3xl font-bold text-emerald-400">
              {publishedConferences.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <p className="text-sm text-gray-400">
              Черновики
            </p>
            <p className="mt-3 text-3xl font-bold text-amber-400">
              {drafts.length}
            </p>
          </div>
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-bold">
            Управление конференциями
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            Выбери раздел, чтобы управлять своими мероприятиями.
          </p>

          <div className="mt-7 flex flex-wrap gap-3 border-b border-white/10">
            <button
              onClick={() => setActiveTab("conferences")}
              className={`border-b-2 px-5 py-3 text-sm font-semibold transition ${
                activeTab === "conferences"
                  ? "border-blue-500 text-blue-400"
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              Мои конференции ({publishedConferences.length})
            </button>

            <button
              onClick={() => setActiveTab("drafts")}
              className={`border-b-2 px-5 py-3 text-sm font-semibold transition ${
                activeTab === "drafts"
                  ? "border-amber-400 text-amber-400"
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              Черновики ({drafts.length})
            </button>
          </div>

          {error && (
            <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              Ошибка загрузки: {error}
            </div>
          )}

          {visibleConferences.length === 0 && !error ? (
            <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center">
              <div className="text-4xl">
                {activeTab === "drafts" ? "📝" : "🌐"}
              </div>

              <h3 className="mt-5 text-xl font-semibold">
                {activeTab === "drafts"
                  ? "Пока нет черновиков"
                  : "Пока нет опубликованных конференций"}
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                {activeTab === "drafts"
                  ? "Сохрани конференцию как черновик, чтобы продолжить позже."
                  : "Создай и опубликуй свою первую MUN-конференцию."}
              </p>

              <Link
                href="/organizer/create"
                className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold hover:bg-blue-500"
              >
                Создать конференцию
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {visibleConferences.map((conference) => (
                <article
                  key={conference.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-blue-500/40"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-lg font-bold">
                      {conference.name}
                    </h3>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs ${
                        conference.status === "draft"
                          ? "bg-amber-500/10 text-amber-300"
                          : "bg-blue-500/10 text-blue-300"
                      }`}
                    >
                      {statusLabels[conference.status] || conference.status}
                    </span>
                  </div>

                  <div className="mt-5 space-y-2 text-sm text-gray-400">
                    <p>
                      📍 {conference.city || "Место не указано"}
                    </p>

                    <p>
                      📅 {conference.start_date || "Дата не указана"}
                      {conference.end_date
                        ? ` — ${conference.end_date}`
                        : ""}
                    </p>

                    <p>Формат: {conference.format}</p>
                  </div>

                  <Link
                    href={
                      conference.status === "draft"
                        ? `/organizer/edit/${conference.id}`
                        : `/conferences/${conference.id}`
                    }
                    className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold transition hover:bg-white/[0.06]"
                  >
                    {conference.status === "draft"
                      ? "Открыть черновик →"
                      : "Открыть конференцию →"}
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
