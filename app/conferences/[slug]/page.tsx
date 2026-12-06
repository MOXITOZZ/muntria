
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import { useLanguage } from "../../i18n/LanguageProvider";
import { supabase } from "../../../lib/supabase";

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
  registration_deadline: string | null;
  language: string | null;
  format: string | null;
  status: string;
  organizer_id: string;
};

export default function ConferenceDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const { language, t } = useLanguage();

  const [conference, setConference] = useState<Conference | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const content = {
    ru: {
      loading: "Загружаем конференцию...",
      loadError: "Не удалось загрузить конференцию.",
      notFound: "Эта конференция не найдена или ещё не опубликована.",
      notFoundTitle: "Конференция не найдена",
      back: "← Назад к конференциям",
      dateTba: "Будет объявлено",
      dateTitle: "Дата проведения",
      dateUnknown: "Дата будет объявлена",
      locationTitle: "Место проведения",
      locationUnknown: "Не указано",
      venueTitle: "Площадка",
      venueUnknown: "Не указана",
      languageTitle: "Язык конференции",
      languageUnknown: "Не указан",
      deadlineTitle: "Дедлайн регистрации",
      registrationTitle: "Регистрация делегатов",
      registrationDescription:
        "Подай заявку на участие в конференции. Организаторы рассмотрят твою анкету и сообщат результат.",
      registrationClosed: "Регистрация на эту конференцию закрыта.",
      apply: "Подать заявку делегата",
      descriptionUnknown: "Описание пока не добавлено.",
      online: "Онлайн",
      offline: "Оффлайн",
      hybrid: "Гибридный",
      formatUnknown: "Не указан",
    },
    kz: {
      loading: "Конференция жүктелуде...",
      loadError: "Конференцияны жүктеу мүмкін болмады.",
      notFound: "Бұл конференция табылмады немесе әлі жарияланған жоқ.",
      notFoundTitle: "Конференция табылмады",
      back: "← Конференцияларға оралу",
      dateTba: "Кейін хабарланады",
      dateTitle: "Өткізу күні",
      dateUnknown: "Күні кейін хабарланады",
      locationTitle: "Өткізу орны",
      locationUnknown: "Көрсетілмеген",
      venueTitle: "Өтетін алаң",
      venueUnknown: "Көрсетілмеген",
      languageTitle: "Конференция тілі",
      languageUnknown: "Көрсетілмеген",
      deadlineTitle: "Тіркелудің соңғы мерзімі",
      registrationTitle: "Делегаттарды тіркеу",
      registrationDescription:
        "Конференцияға қатысу үшін өтінім беріңіз. Ұйымдастырушылар өтініміңізді қарап, нәтижесін хабарлайды.",
      registrationClosed: "Бұл конференцияға тіркелу жабылды.",
      apply: "Делегат ретінде өтінім беру",
      descriptionUnknown: "Сипаттама әлі қосылмаған.",
      online: "Онлайн",
      offline: "Офлайн",
      hybrid: "Аралас",
      formatUnknown: "Көрсетілмеген",
    },
    en: {
      loading: "Loading conference...",
      loadError: "Could not load the conference.",
      notFound: "This conference was not found or has not been published yet.",
      notFoundTitle: "Conference not found",
      back: "← Back to conferences",
      dateTba: "To be announced",
      dateTitle: "Conference dates",
      dateUnknown: "Dates to be announced",
      locationTitle: "Location",
      locationUnknown: "Not specified",
      venueTitle: "Venue",
      venueUnknown: "Not specified",
      languageTitle: "Conference language",
      languageUnknown: "Not specified",
      deadlineTitle: "Registration deadline",
      registrationTitle: "Delegate registration",
      registrationDescription:
        "Apply to participate in this conference. The organizers will review your application and notify you of the result.",
      registrationClosed: "Registration for this conference is closed.",
      apply: "Apply as a delegate",
      descriptionUnknown: "No description has been added yet.",
      online: "Online",
      offline: "Offline",
      hybrid: "Hybrid",
      formatUnknown: "Not specified",
    },
  };

  const text = content[language] ?? content.en;

  useEffect(() => {
    let active = true;

    async function loadConference() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("conferences")
        .select(
          "id, slug, name, description, city, country, venue, start_date, end_date, registration_deadline, language, format, status, organizer_id"
        )
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("CONFERENCE DETAIL ERROR:", error);
        setError(text.loadError);
        setConference(null);
      } else if (!data) {
        setConference(null);
      } else {
        setConference(data);
      }

      setLoading(false);
    }

    if (slug) loadConference();

    return () => {
      active = false;
    };
  }, [slug, language]);

  function formatDate(date: string | null) {
    if (!date) return text.dateTba;

    const parsed = new Date(`${date}T12:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    const locales = {
      ru: "ru-RU",
      kz: "kk-KZ",
      en: "en-US",
    };

    return new Intl.DateTimeFormat(locales[language], {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(parsed);
  }

  function getDateRange() {
    if (!conference) return "";

    if (!conference.start_date && !conference.end_date) {
      return text.dateUnknown;
    }

    const start = formatDate(conference.start_date);
    const end = formatDate(conference.end_date);

    if (!conference.end_date || conference.start_date === conference.end_date) {
      return start;
    }

    if (!conference.start_date) return end;

    return `${start} — ${end}`;
  }

  function getLocation() {
    if (!conference) return "";

    if (conference.format?.toLowerCase() === "online") {
      return text.online;
    }

    const parts = [conference.city, conference.country].filter(Boolean);

    return parts.length ? parts.join(", ") : text.locationUnknown;
  }

  function getFormat() {
    switch (conference?.format?.toLowerCase()) {
      case "offline":
        return text.offline;
      case "online":
        return text.online;
      case "hybrid":
        return text.hybrid;
      default:
        return conference?.format || text.formatUnknown;
    }
  }

  const registrationClosed =
    !!conference?.registration_deadline &&
    new Date(`${conference.registration_deadline}T23:59:59`) < new Date();

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080d18] text-white">
        <Navbar />
        <div className="mx-auto max-w-5xl px-6 py-20 text-gray-400">
          {text.loading}
        </div>
      </main>
    );
  }

  if (error || !conference) {
    return (
      <main className="min-h-screen bg-[#080d18] text-white">
        <Navbar />
        <div className="mx-auto max-w-5xl px-6 py-20">
          <h1 className="text-3xl font-bold">{text.notFoundTitle}</h1>
          <p className="mt-4 text-gray-400">
            {error || text.notFound}
          </p>
          <Link
            href="/conferences"
            className="mt-6 inline-block text-blue-400 hover:text-blue-300"
          >
            {text.back}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-5xl px-6 py-16">
        <Link
          href="/conferences"
          className="text-sm text-blue-400 hover:text-blue-300"
        >
          {text.back}
        </Link>

        <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-8 md:p-12">
          <span className="rounded-full bg-blue-500/15 px-4 py-2 text-xs text-blue-300">
            {getFormat()}
          </span>

          <h1 className="mt-8 text-4xl font-bold md:text-6xl">
            {conference.name}
          </h1>

          <p className="mt-6 max-w-2xl whitespace-pre-wrap text-lg leading-8 text-gray-400">
            {conference.description || text.descriptionUnknown}
          </p>

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">
                📅 {text.dateTitle}
              </p>
              <p className="mt-3 text-lg font-semibold">{getDateRange()}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">
                📍 {text.locationTitle}
              </p>
              <p className="mt-3 text-lg font-semibold">{getLocation()}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">
                🏛️ {text.venueTitle}
              </p>
              <p className="mt-3 text-lg font-semibold">
                {conference.venue || text.venueUnknown}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">
                🌐 {text.languageTitle}
              </p>
              <p className="mt-3 text-lg font-semibold">
                {conference.language?.toUpperCase() || text.languageUnknown}
              </p>
            </div>
          </div>

          {conference.registration_deadline && (
            <div className="mt-5 rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">
                ⏳ {text.deadlineTitle}
              </p>
              <p className="mt-3 text-lg font-semibold">
                {formatDate(conference.registration_deadline)}
              </p>
            </div>
          )}

          <div className="mt-8 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6">
            <p className="text-xl font-bold text-white">
              {text.registrationTitle}
            </p>

            <p className="mt-2 text-sm leading-6 text-gray-400">
              {text.registrationDescription}
            </p>

            {registrationClosed ? (
              <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
                {text.registrationClosed}
              </div>
            ) : (
              <Link
                href={`/conferences/${conference.slug}/apply`}
                className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-500 sm:w-auto"
              >
                {text.apply} →
              </Link>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
