
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import Navbar from "../components/Navbar";
import { supabase } from "../../lib/supabase";

type Conference = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  city: string | null;
  country: string | null;
  venue: string | null;
  start_date: string | null;
  end_date: string | null;
  language: string | null;
  format: string | null;
  status: string;
};

type OrganizerStatus =
  | "loading"
  | "not_organizer"
  | "pending"
  | "approved";

export default function ConferencesPage() {
  const { language, t } = useLanguage();

  const [filter, setFilter] = useState("All");
  const [organizerStatus, setOrganizerStatus] =
    useState<OrganizerStatus>("loading");

  const [conferences, setConferences] = useState<Conference[]>([]);
  const [loadingConferences, setLoadingConferences] = useState(true);
  const [conferenceError, setConferenceError] = useState("");

  const content = {
    ru: {
      organizerProgram: "ПРОГРАММА ОРГАНИЗАТОРОВ MUNTRIA",
      organizerQuestion: "Организуете MUN-конференции?",
      organizerDescription:
        "Хотите провести собственную Model United Nations конференцию? Подайте заявку на получение роли организатора конференций на MUNTRIA.",
      becomeOrganizer: "Стать организатором",
      pendingTitle: "Заявка на рассмотрении",
      pendingDescription:
        "Ты уже отправил заявку на получение роли организатора конференций. Администрация MUNTRIA рассматривает её. После одобрения ты сможешь создавать собственные конференции.",
      welcomeOrganizer: "Добро пожаловать, организатор!",
      approvedDescription:
        "Твоя роль организатора конференций подтверждена. Теперь ты можешь создавать собственные MUN-конференции на платформе MUNTRIA.",
      createConference: "Создать конференцию",
      loading: "Загружаем конференции...",
      loadError: "Не удалось загрузить конференции.",
      emptyTitle: "Пока нет конференций",
      emptyDescription:
        "Здесь появятся MUN-конференции после одобрения администрацией MUNTRIA.",
      locationTba: "Место проведения уточняется",
      dateTba: "Дата уточняется",
      online: "Онлайн",
      details: "Подробнее",
      defaultDescription: "Конференция Model United Nations.",
    },
    kz: {
      organizerProgram: "MUNTRIA ҰЙЫМДАСТЫРУШЫЛАР БАҒДАРЛАМАСЫ",
      organizerQuestion: "MUN конференцияларын ұйымдастырасыз ба?",
      organizerDescription:
        "Өзіңіздің Model United Nations конференцияңызды өткізгіңіз келе ме? MUNTRIA платформасында конференция ұйымдастырушы мәртебесін алу үшін өтінім беріңіз.",
      becomeOrganizer: "Ұйымдастырушы болу",
      pendingTitle: "Өтінім қарастырылуда",
      pendingDescription:
        "Сіз конференция ұйымдастырушы мәртебесін алу үшін өтінім жібердіңіз. MUNTRIA әкімшілігі оны қарастыруда. Мақұлданғаннан кейін өз конференцияларыңызды құра аласыз.",
      welcomeOrganizer: "Қош келдіңіз, ұйымдастырушы!",
      approvedDescription:
        "Конференция ұйымдастырушы мәртебеңіз расталды. Енді MUNTRIA платформасында өз MUN конференцияларыңызды құра аласыз.",
      createConference: "Конференция құру",
      loading: "Конференциялар жүктелуде...",
      loadError: "Конференцияларды жүктеу мүмкін болмады.",
      emptyTitle: "Әзірге конференциялар жоқ",
      emptyDescription:
        "MUNTRIA әкімшілігі мақұлдағаннан кейін мұнда MUN конференциялары пайда болады.",
      locationTba: "Өтетін орны нақтылануда",
      dateTba: "Күні нақтылануда",
      online: "Онлайн",
      details: "Толығырақ",
      defaultDescription: "Model United Nations конференциясы.",
    },
    en: {
      organizerProgram: "MUNTRIA ORGANIZER PROGRAM",
      organizerQuestion: "Do you organize MUN conferences?",
      organizerDescription:
        "Would you like to host your own Model United Nations conference? Apply for the conference organizer role on MUNTRIA.",
      becomeOrganizer: "Become an organizer",
      pendingTitle: "Application under review",
      pendingDescription:
        "You have already submitted an application for the conference organizer role. The MUNTRIA administration is reviewing it. Once approved, you will be able to create your own conferences.",
      welcomeOrganizer: "Welcome, organizer!",
      approvedDescription:
        "Your conference organizer role has been approved. You can now create your own MUN conferences on MUNTRIA.",
      createConference: "Create conference",
      loading: "Loading conferences...",
      loadError: "Could not load conferences.",
      emptyTitle: "No conferences yet",
      emptyDescription:
        "MUN conferences will appear here after approval by the MUNTRIA administration.",
      locationTba: "Location TBA",
      dateTba: "Date TBA",
      online: "Online",
      details: "View details",
      defaultDescription: "Model United Nations conference.",
    },
  };

  const text = content[language] ?? content.en;

  useEffect(() => {
    let active = true;

    async function loadConferences() {
      setLoadingConferences(true);
      setConferenceError("");

      const { data, error } = await supabase
        .from("conferences")
        .select(
          "id, slug, name, description, city, country, venue, start_date, end_date, language, format, status"
        )
        .eq("status", "published")
        .order("start_date", { ascending: true });

      if (!active) return;

      if (error) {
        console.error("CONFERENCES LOAD ERROR:", error);
        setConferenceError(text.loadError);
        setConferences([]);
      } else {
        setConferences(data || []);
      }

      setLoadingConferences(false);
    }

    loadConferences();

    return () => {
      active = false;
    };
  }, [language]);

  useEffect(() => {
    let active = true;

    async function checkOrganizerStatus() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        setOrganizerStatus("not_organizer");
        return;
      }

      const { data: approved, error: approvedError } = await supabase
        .from("approved_organizers")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) return;

      if (approvedError) {
        console.error(
          "Conference organizer permission check failed:",
          approvedError.message
        );
        setOrganizerStatus("not_organizer");
        return;
      }

      if (approved) {
        setOrganizerStatus("approved");
        return;
      }

      const { data: application, error: applicationError } =
        await supabase
          .from("organizer_applications")
          .select("id")
          .eq("user_id", user.id)
          .eq("status", "pending")
          .maybeSingle();

      if (!active) return;

      if (applicationError) {
        console.error(
          "Conference organizer application check failed:",
          applicationError.message
        );
        setOrganizerStatus("not_organizer");
        return;
      }

      setOrganizerStatus(
        application ? "pending" : "not_organizer"
      );
    }

    checkOrganizerStatus();

    return () => {
      active = false;
    };
  }, []);

  function getFormat(format: string | null) {
    switch (format?.toLowerCase()) {
      case "offline":
        return t("offline");
      case "online":
        return t("onlineFormat");
      case "hybrid":
        return t("hybrid");
      default:
        return format || "MUN";
    }
  }

  function getLocation(conference: Conference) {
    if (conference.format?.toLowerCase() === "online") {
      return text.online;
    }

    const parts = [conference.city, conference.country].filter(Boolean);

    return parts.length > 0 ? parts.join(", ") : text.locationTba;
  }

  function formatDate(date: string | null) {
    if (!date) return null;

    const locales = {
      ru: "ru-RU",
      kz: "kk-KZ",
      en: "en-US",
    };

    const parsedDate = new Date(`${date}T12:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return new Intl.DateTimeFormat(locales[language], {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(parsedDate);
  }

  function getDateRange(conference: Conference) {
    const start = formatDate(conference.start_date);
    const end = formatDate(conference.end_date);

    if (start && end) {
      return start === end ? start : `${start} — ${end}`;
    }

    return start || end || text.dateTba;
  }

  const filters = [
    { value: "All", label: t("all") },
    { value: "offline", label: t("offline") },
    { value: "online", label: t("onlineFormat") },
    { value: "hybrid", label: t("hybrid") },
  ];

  const filtered = conferences.filter((conference) => {
    if (filter === "All") return true;

    return conference.format?.toLowerCase() === filter;
  });

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-16">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-blue-400">
          {t("discover")}
        </p>

        <h1 className="text-4xl font-bold md:text-6xl">
          {t("conferences")}
        </h1>

        <p className="mt-5 max-w-2xl text-gray-400">
          {t("conferenceDescription")}
        </p>

        {organizerStatus === "not_organizer" && (
          <div className="relative mt-10 overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-r from-blue-950/70 via-[#111827] to-[#111827] p-7 sm:p-9">
            <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                  {text.organizerProgram}
                </p>

                <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                  {text.organizerQuestion}
                </h2>

                <p className="mt-3 text-sm leading-7 text-gray-400 sm:text-base">
                  {text.organizerDescription}
                </p>
              </div>

              <Link
                href="/become-organizer"
                className="shrink-0 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                {text.becomeOrganizer} →
              </Link>
            </div>
          </div>
        )}

        {organizerStatus === "pending" && (
          <div className="mt-10 rounded-3xl border border-yellow-500/20 bg-yellow-500/5 p-7 sm:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-yellow-400">
              {text.organizerProgram}
            </p>

            <h2 className="mt-3 text-2xl font-bold">
              {text.pendingTitle}
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-400">
              {text.pendingDescription}
            </p>
          </div>
        )}

        {organizerStatus === "approved" && (
          <div className="mt-10 rounded-3xl border border-blue-500/20 bg-gradient-to-r from-blue-950/70 via-[#111827] to-[#111827] p-7 sm:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
              {text.organizerProgram}
            </p>

            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              {text.welcomeOrganizer}
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-400">
              {text.approvedDescription}
            </p>

            <Link
              href="/organizer/create"
              className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              + {text.createConference}
            </Link>
          </div>
        )}

        <div className="mt-10 flex flex-wrap gap-3">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`rounded-full px-5 py-2 text-sm transition ${
                filter === item.value
                  ? "bg-blue-500 text-white"
                  : "border border-white/15 text-gray-400 hover:bg-white/5"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {loadingConferences ? (
          <div className="py-20 text-center text-gray-400">
            {text.loading}
          </div>
        ) : conferenceError ? (
          <div className="mt-10 rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center text-red-300">
            {conferenceError}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-16 text-center">
            <div className="text-4xl">🌍</div>

            <h2 className="mt-5 text-xl font-semibold">
              {text.emptyTitle}
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-400">
              {text.emptyDescription}
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((conference) => (
              <Link
                href={`/conferences/${conference.slug}`}
                key={conference.id}
                className="group block"
              >
                <article className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-500/50 hover:bg-white/[0.07]">
                  <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs text-blue-300">
                    {getFormat(conference.format)}
                  </span>

                  <h2 className="mt-6 text-xl font-bold transition group-hover:text-blue-300">
                    {conference.name}
                  </h2>

                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-400">
                    {conference.description || text.defaultDescription}
                  </p>

                  <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm text-gray-300">
                    <p>📅 {getDateRange(conference)}</p>
                    <p>📍 {getLocation(conference)}</p>

                    {conference.venue && (
                      <p>🏛️ {conference.venue}</p>
                    )}
                  </div>

                  <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                    <span className="text-xs text-gray-500">
                      MUNTRIA
                    </span>

                    <span className="text-sm text-blue-400 transition group-hover:translate-x-1">
                      {text.details} →
                    </span>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
