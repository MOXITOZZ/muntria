
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import Navbar from "../../components/Navbar";

type Application = {
  id: string;
  user_id: string;
  club_name: string;
  city: string;
  country: string;
  experience: string;
  motivation: string;
  activity_plan: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  reviewed_at: string | null;
  moderator_comment: string | null;
};

type Filter = "all" | "pending" | "approved" | "rejected";

export default function ClubApplicationsAdminPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [filter, setFilter] = useState<Filter>("pending");
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, string>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    async function loadApplications() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("platform_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "platform_admin")
        .maybeSingle();

      if (adminError || !admin) {
        setAuthorized(false);
        setLoading(false);
        return;
      }

      setAuthorized(true);

      const { data, error: queryError } = await supabase
        .from("club_organizer_applications")
        .select(`
          id,
          user_id,
          club_name,
          city,
          country,
          experience,
          motivation,
          activity_plan,
          status,
          created_at,
          reviewed_at,
          moderator_comment
        `)
        .order("created_at", { ascending: false });

      if (queryError) {
        setError(queryError.message);
      } else {
        setApplications((data || []) as Application[]);
      }

      setLoading(false);
    }

    loadApplications();
  }, [router]);

  async function updateApplication(
    applicationId: string,
    newStatus: "approved" | "rejected"
  ) {
    setError("");

    const comment = comments[applicationId]?.trim() || "";

    if (newStatus === "rejected" && !comment) {
      setError("При отклонении заявки обязательно укажи причину.");
      setExpandedId(applicationId);
      return;
    }

    setProcessingId(applicationId);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Не удалось определить администратора. Войди заново.");
      setProcessingId(null);
      return;
    }

    const { error: updateError } = await supabase
      .from("club_organizer_applications")
      .update({
        status: newStatus,
        moderator_comment: comment || null,
        reviewed_at: new Date().toISOString(),
        reviewed_by: user.id,
      })
      .eq("id", applicationId);

    if (updateError) {
      setError(updateError.message);
      setProcessingId(null);
      return;
    }

    setApplications((previous) =>
      previous.map((application) =>
        application.id === applicationId
          ? {
              ...application,
              status: newStatus,
              moderator_comment: comment || null,
              reviewed_at: new Date().toISOString(),
              reviewed_by: user.id,
            }
          : application
      )
    );

    setProcessingId(null);
    setExpandedId(null);
  }

  const filteredApplications = applications.filter((application) => {
    if (filter === "all") return true;
    return application.status === filter;
  });

  const counts = {
    all: applications.length,
    pending: applications.filter((item) => item.status === "pending").length,
    approved: applications.filter((item) => item.status === "approved").length,
    rejected: applications.filter((item) => item.status === "rejected").length,
  };

  const statusLabels = {
    pending: "На рассмотрении",
    approved: "Одобрена",
    rejected: "Отклонена",
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d18] text-white">
        Проверяем доступ...
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="min-h-screen bg-[#080d18] text-white">
        <Navbar />
        <section className="mx-auto max-w-2xl px-6 py-24 text-center">
          <div className="text-5xl">🛡️</div>
          <h1 className="mt-5 text-3xl font-bold">
            Доступ запрещён
          </h1>
          <p className="mt-3 text-gray-400">
            Эта страница доступна только администраторам MUNTRIA.
          </p>
          <Link
            href="/"
            className="mt-7 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
          >
            На главную
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <Link
          href="/admin"
          className="text-sm text-gray-400 hover:text-white"
        >
          ← Назад в админ-панель
        </Link>

        <div className="mt-8">
          <p className="text-sm uppercase tracking-[0.2em] text-blue-400">
            MUNTRIA MODERATION
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Заявки организаторов клубов
          </h1>
          <p className="mt-3 text-gray-400">
            Рассматривай заявки пользователей, желающих создать собственные MUN-клубы.
          </p>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-gray-400">Всего заявок</p>
            <p className="mt-2 text-3xl font-bold">{counts.all}</p>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.05] p-5">
            <p className="text-sm text-gray-400">На рассмотрении</p>
            <p className="mt-2 text-3xl font-bold text-amber-300">
              {counts.pending}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.05] p-5">
            <p className="text-sm text-gray-400">Одобрено</p>
            <p className="mt-2 text-3xl font-bold text-emerald-300">
              {counts.approved}
            </p>
          </div>

          <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-5">
            <p className="text-sm text-gray-400">Отклонено</p>
            <p className="mt-2 text-3xl font-bold text-red-300">
              {counts.rejected}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {(
            [
              ["pending", "На рассмотрении"],
              ["approved", "Одобренные"],
              ["rejected", "Отклонённые"],
              ["all", "Все заявки"],
            ] as [Filter, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                filter === value
                  ? "bg-blue-600 text-white"
                  : "bg-white/[0.05] text-gray-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              {label}
              <span className="ml-2 opacity-70">
                {counts[value]}
              </span>
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {filteredApplications.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center">
            <div className="text-4xl">📋</div>
            <h2 className="mt-5 text-xl font-semibold">
              Заявок пока нет
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              В этом разделе пока нет заявок с выбранным статусом.
            </p>
          </div>
        ) : (
          <div className="mt-7 space-y-5">
            {filteredApplications.map((application) => (
              <article
                key={application.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035]"
              >
                <div className="p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-xl font-bold">
                          {application.club_name}
                        </h2>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            application.status === "pending"
                              ? "bg-amber-500/10 text-amber-300"
                              : application.status === "approved"
                              ? "bg-emerald-500/10 text-emerald-300"
                              : "bg-red-500/10 text-red-300"
                          }`}
                        >
                          {statusLabels[application.status]}
                        </span>
                      </div>

                      <p className="mt-3 text-sm text-gray-400">
                        📍 {application.city}, {application.country}
                      </p>

                      <p className="mt-2 text-xs text-gray-500">
                        Отправлена:{" "}
                        {new Date(application.created_at).toLocaleString("ru-RU")}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        setExpandedId(
                          expandedId === application.id
                            ? null
                            : application.id
                        )
                      }
                      className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/[0.06]"
                    >
                      {expandedId === application.id
                        ? "Свернуть"
                        : "Подробнее"}
                    </button>
                  </div>

                  {expandedId === application.id && (
                    <div className="mt-7 space-y-6 border-t border-white/10 pt-6">
                      <div>
                        <h3 className="font-semibold text-blue-300">
                          Опыт в MUN и дебатах
                        </h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-300">
                          {application.experience}
                        </p>
                      </div>

                      <div>
                        <h3 className="font-semibold text-blue-300">
                          Мотивация
                        </h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-300">
                          {application.motivation}
                        </p>
                      </div>

                      <div>
                        <h3 className="font-semibold text-blue-300">
                          План деятельности
                        </h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-300">
                          {application.activity_plan}
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-black/10 p-4">
                        <p className="text-xs text-gray-500">
                          ID пользователя
                        </p>
                        <p className="mt-2 break-all font-mono text-xs text-gray-300">
                          {application.user_id}
                        </p>
                      </div>

                      {application.moderator_comment && (
                        <div className="rounded-xl border border-white/10 bg-black/10 p-4">
                          <p className="text-sm font-semibold">
                            Комментарий модератора
                          </p>
                          <p className="mt-2 whitespace-pre-wrap text-sm text-gray-300">
                            {application.moderator_comment}
                          </p>
                        </div>
                      )}

                      {application.status === "pending" && (
                        <div className="space-y-4">
                          <div>
                            <label className="mb-2 block text-sm font-medium text-gray-300">
                              Комментарий модератора
                            </label>
                            <textarea
                              rows={3}
                              value={comments[application.id] || ""}
                              onChange={(event) =>
                                setComments((previous) => ({
                                  ...previous,
                                  [application.id]: event.target.value,
                                }))
                              }
                              placeholder="Укажи причину решения или рекомендации заявителю..."
                              className="w-full resize-y rounded-xl border border-white/10 bg-[#101827] px-4 py-3 text-sm outline-none transition placeholder:text-gray-600 focus:border-blue-500"
                            />
                          </div>

                          <div className="flex flex-wrap gap-3">
                            <button
                              disabled={processingId === application.id}
                              onClick={() =>
                                updateApplication(application.id, "approved")
                              }
                              className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold transition hover:bg-emerald-500 disabled:opacity-50"
                            >
                              {processingId === application.id
                                ? "Обработка..."
                                : "✓ Одобрить заявку"}
                            </button>

                            <button
                              disabled={processingId === application.id}
                              onClick={() =>
                                updateApplication(application.id, "rejected")
                              }
                              className="rounded-xl bg-red-600/90 px-5 py-3 text-sm font-semibold transition hover:bg-red-500 disabled:opacity-50"
                            >
                              ✕ Отклонить заявку
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
