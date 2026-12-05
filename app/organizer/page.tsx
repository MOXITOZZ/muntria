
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

type Club = {
  id: string;
  name: string;
  slug: string;
  status: "pending" | "approved" | "rejected";
};

type ApplicationStatus =
  | "loading"
  | "not_applied"
  | "pending"
  | "approved"
  | "rejected";

type Tab = "conferences" | "drafts";

export default function OrganizerDashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [conferenceStatus, setConferenceStatus] =
    useState<ApplicationStatus>("loading");

  const [clubStatus, setClubStatus] =
    useState<ApplicationStatus>("loading");

  const [conferences, setConferences] = useState<Conference[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);

  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("conferences");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        // Проверяем администратора платформы
        const { data: admin, error: adminError } = await supabase
          .from("platform_roles")
          .select("role")
          .eq("user_id", user.id)
          .eq("role", "platform_admin")
          .limit(1)
          .maybeSingle();

        // Проверяем одобрение организатора конференций
        const { data: conferenceApproval, error: conferenceApprovalError } =
          await supabase
            .from("approved_organizers")
            .select("user_id")
            .eq("user_id", user.id)
            .limit(1)
            .maybeSingle();

        // Проверяем заявку на организатора конференций
        const {
          data: conferenceApplication,
          error: conferenceApplicationError,
        } = await supabase
          .from("organizer_applications")
          .select("id, status")
          .eq("user_id", user.id)
          .limit(1)
          .maybeSingle();

        // Проверяем отдельную заявку на организатора клуба
        const { data: clubApplication, error: clubApplicationError } =
          await supabase
            .from("club_organizer_applications")
            .select("id, status")
            .eq("user_id", user.id)
            .limit(1)
            .maybeSingle();

        if (!active) return;

        const checkErrors = [
          adminError,
          conferenceApprovalError,
          conferenceApplicationError,
          clubApplicationError,
        ].filter(Boolean);

        if (checkErrors.length > 0) {
          setError(
            checkErrors
              .map((item) => item?.message)
              .join(" | ")
          );
          setLoading(false);
          return;
        }

        const userIsAdmin = !!admin;
        setIsAdmin(userIsAdmin);

        // Статус роли организатора конференций
        let currentConferenceStatus: ApplicationStatus = "not_applied";

        if (userIsAdmin || conferenceApproval) {
          currentConferenceStatus = "approved";
        } else if (conferenceApplication) {
          currentConferenceStatus =
            conferenceApplication.status === "pending"
              ? "pending"
              : conferenceApplication.status === "rejected"
              ? "rejected"
              : "not_applied";
        }

        // Статус роли организатора клуба
        let currentClubStatus: ApplicationStatus = "not_applied";

        if (userIsAdmin) {
          currentClubStatus = "approved";
        } else if (clubApplication) {
          currentClubStatus =
            clubApplication.status === "approved"
              ? "approved"
              : clubApplication.status === "pending"
              ? "pending"
              : clubApplication.status === "rejected"
              ? "rejected"
              : "not_applied";
        }

        setConferenceStatus(currentConferenceStatus);
        setClubStatus(currentClubStatus);

        const canManageConferences =
          userIsAdmin || currentConferenceStatus === "approved";

        const canManageClubs =
          userIsAdmin || currentClubStatus === "approved";

        // Загружаем конференции
        if (canManageConferences) {
          const { data, error: conferencesError } = await supabase
            .from("conferences")
            .select(
              "id, name, city, start_date, end_date, status, format"
            )
            .eq("organizer_id", user.id)
            .order("created_at", { ascending: false });

          if (!active) return;

          if (conferencesError) {
            setError(
              `Ошибка загрузки конференций: ${conferencesError.message}`
            );
          } else {
            setConferences((data || []) as Conference[]);
          }
        }

        // Загружаем клубы
        if (canManageClubs) {
          const { data, error: clubsError } = await supabase
            .from("clubs")
            .select("id, name, slug, status")
            .eq("created_by", user.id)
            .order("created_at", { ascending: false });

          if (!active) return;

          if (clubsError) {
            setError((previous) =>
              previous
                ? `${previous} | Ошибка загрузки клубов: ${clubsError.message}`
                : `Ошибка загрузки клубов: ${clubsError.message}`
            );
          } else {
            setClubs((data || []) as Club[]);
          }
        }

        if (!active) return;
        setLoading(false);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Неизвестная ошибка загрузки кабинета"
        );
        setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [router]);

  const isConferenceOrganizer =
    isAdmin || conferenceStatus === "approved";

  const isClubOrganizer =
    isAdmin || clubStatus === "approved";

  const publishedConferences = conferences.filter(
    (item) => item.status !== "draft"
  );

  const drafts = conferences.filter(
    (item) => item.status === "draft"
  );

  const visibleConferences =
    activeTab === "drafts" ? drafts : publishedConferences;

  const publishedClubs = clubs.filter(
    (club) => club.status === "approved"
  );

  const pendingClubs = clubs.filter(
    (club) => club.status === "pending"
  );

  const statusLabels: Record<string, string> = {
    draft: "Черновик",
    published: "Опубликована",
    ongoing: "Идёт",
    completed: "Завершена",
    cancelled: "Отменена",
  };

  const clubStatusLabels: Record<string, string> = {
    pending: "На модерации",
    approved: "Опубликован",
    rejected: "Отклонён",
  };

  const applicationStatusLabels: Record<ApplicationStatus, string> = {
    loading: "Загрузка...",
    not_applied: "Не подана",
    pending: "На рассмотрении",
    approved: "Одобрена",
    rejected: "Отклонена",
  };

  function StatusBadge({
    status,
  }: {
    status: ApplicationStatus;
  }) {
    const styles: Record<ApplicationStatus, string> = {
      loading: "bg-white/10 text-gray-400",
      not_applied: "bg-white/10 text-gray-400",
      pending: "bg-amber-500/10 text-amber-300",
      approved: "bg-emerald-500/10 text-emerald-300",
      rejected: "bg-red-500/10 text-red-300",
    };

    return (
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
      >
        {applicationStatusLabels[status]}
      </span>
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d18] text-white">
        Проверяем заявки и доступы...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-blue-400">
            MUNTRIA ORGANIZER CENTER
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Кабинет организатора
          </h1>

          <p className="mt-3 max-w-2xl text-gray-400">
            Управляй своими ролями, заявками, конференциями
            и MUN-клубами в одном месте.
          </p>

          {isAdmin && (
            <span className="mt-4 inline-flex rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-300">
              PLATFORM ADMIN
            </span>
          )}
        </div>

        {/* ROLE CARDS */}

        <div className="mt-10">
          <h2 className="text-2xl font-bold">
            Мои роли и заявки
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            Каждая роль оформляется и одобряется отдельно.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-3xl">🌐</div>
                  <h3 className="mt-4 text-xl font-bold">
                    Conference Organizer
                  </h3>
                </div>

                <StatusBadge status={conferenceStatus} />
              </div>

              <p className="mt-3 min-h-[48px] text-sm leading-6 text-gray-400">
                Получи возможность создавать собственные
                MUN-конференции и управлять ими.
              </p>

              <div className="mt-6">
                {conferenceStatus === "approved" ? (
                  <Link
                    href="/organizer/create"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500"
                  >
                    + Создать конференцию
                  </Link>
                ) : conferenceStatus === "pending" ? (
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">
                    Твоя заявка рассматривается администрацией MUNTRIA.
                  </div>
                ) : conferenceStatus === "rejected" ? (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
                    Твоя заявка была отклонена. Если ты считаешь,
                    что это ошибка, обратись к администрации.
                  </div>
                ) : (
                  <Link
                    href="/become-organizer"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500"
                  >
                    Подать заявку →
                  </Link>
                )}
              </div>
            </article>

            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-3xl">🏛️</div>
                  <h3 className="mt-4 text-xl font-bold">
                    Club Organizer
                  </h3>
                </div>

                <StatusBadge status={clubStatus} />
              </div>

              <p className="mt-3 min-h-[48px] text-sm leading-6 text-gray-400">
                Основывай собственный MUN-клуб, собирай участников
                и развивай MUN-сообщество.
              </p>

              <div className="mt-6">
                {clubStatus === "approved" ? (
                  <Link
                    href="/clubs/create"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 font-semibold transition hover:bg-emerald-500"
                  >
                    + Создать MUN-клуб
                  </Link>
                ) : clubStatus === "pending" ? (
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">
                    Твоя заявка на роль организатора клуба
                    находится на рассмотрении.
                  </div>
                ) : clubStatus === "rejected" ? (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
                    Твоя заявка была отклонена. Если у тебя
                    есть вопросы, обратись к администрации.
                  </div>
                ) : (
                  <Link
                    href="/become-club-organizer"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 font-semibold transition hover:bg-emerald-500"
                  >
                    Подать заявку →
                  </Link>
                )}
              </div>
            </article>
          </div>
        </div>

        {/* CONFERENCE MANAGEMENT */}

        {isConferenceOrganizer && (
          <div className="mt-16 border-t border-white/10 pt-12">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-blue-400">
                  CONFERENCE MANAGEMENT
                </p>

                <h2 className="mt-3 text-2xl font-bold">
                  Управление конференциями
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  Создавай конференции и управляй своими мероприятиями.
                </p>
              </div>

              <Link
                href="/organizer/create"
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
              >
                + Создать конференцию
              </Link>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-3">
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

            <div className="mt-8 flex flex-wrap gap-3 border-b border-white/10">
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

            {visibleConferences.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-14 text-center">
                <div className="text-4xl">
                  {activeTab === "drafts" ? "📝" : "🌐"}
                </div>

                <h3 className="mt-5 text-xl font-semibold">
                  {activeTab === "drafts"
                    ? "Пока нет черновиков"
                    : "Пока нет конференций"}
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                  Создай свою первую MUN-конференцию.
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

                      <span className="shrink-0 rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
                        {statusLabels[conference.status] ||
                          conference.status}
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
        )}

        {/* CLUB MANAGEMENT */}

        {isClubOrganizer && (
          <div className="mt-16 border-t border-white/10 pt-12">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-emerald-400">
                  CLUB MANAGEMENT
                </p>

                <h2 className="mt-3 text-2xl font-bold">
                  Управление MUN-клубами
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  Управляй своими клубами и развивай сообщество.
                </p>
              </div>

              <Link
                href="/clubs/create"
                className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 font-semibold transition hover:bg-emerald-500"
              >
                + Создать MUN-клуб
              </Link>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <p className="text-sm text-gray-400">
                  Всего клубов
                </p>
                <p className="mt-2 text-3xl font-bold">
                  {clubs.length}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <p className="text-sm text-gray-400">
                  Опубликовано
                </p>
                <p className="mt-2 text-3xl font-bold text-emerald-400">
                  {publishedClubs.length}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <p className="text-sm text-gray-400">
                  На модерации
                </p>
                <p className="mt-2 text-3xl font-bold text-amber-400">
                  {pendingClubs.length}
                </p>
              </div>
            </div>

            {clubs.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-14 text-center">
                <div className="text-4xl">🏛️</div>

                <h3 className="mt-5 text-xl font-semibold">
                  У тебя пока нет клубов
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                  Создай свой первый MUN-клуб.
                </p>

                <Link
                  href="/clubs/create"
                  className="mt-6 inline-block rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold hover:bg-emerald-500"
                >
                  Создать MUN-клуб
                </Link>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {clubs.map((club) => (
                  <article
                    key={club.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-lg font-bold">
                        {club.name}
                      </h3>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs ${
                          club.status === "approved"
                            ? "bg-emerald-500/10 text-emerald-300"
                            : club.status === "rejected"
                            ? "bg-red-500/10 text-red-300"
                            : "bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        {clubStatusLabels[club.status]}
                      </span>
                    </div>

                    {club.status === "approved" ? (
                      <Link
                        href={`/clubs/${club.slug || club.id}`}
                        className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold transition hover:bg-white/[0.06]"
                      >
                        Открыть клуб →
                      </Link>
                    ) : (
                      <p className="mt-5 text-sm text-gray-400">
                        {club.status === "pending"
                          ? "Клуб ожидает проверки модератора."
                          : "Клуб не опубликован. Обратись к модератору."}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ACTIVITY SUMMARY */}

        <div className="mt-16 border-t border-white/10 pt-10">
          <h2 className="text-xl font-bold">
            Моя активность
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="text-sm text-gray-400">
                Мои конференции
              </p>
              <p className="mt-2 text-3xl font-bold">
                {isConferenceOrganizer ? conferences.length : "—"}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="text-sm text-gray-400">
                Мои клубы
              </p>
              <p className="mt-2 text-3xl font-bold">
                {isClubOrganizer ? clubs.length : "—"}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            Ошибка загрузки: {error}
          </div>
        )}
      </section>
    </main>
  );
}
