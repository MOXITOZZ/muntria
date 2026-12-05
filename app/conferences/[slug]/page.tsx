
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import { translations } from "../../i18n/translations";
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

  const t = translations.ru;

  const [conference, setConference] = useState<Conference | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        setError("Не удалось загрузить конференцию.");
        setConference(null);
      } else if (!data) {
        setConference(null);
      } else {
        setConference(data);
      }

      setLoading(false);
    }

    if (slug) {
      loadConference();
    }

    return () => {
      active = false;
    };
  }, [slug]);

  function formatDate(date: string | null) {
    if (!date) return "Будет объявлено";

    const parsed = new Date(`${date}T12:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(parsed);
  }

  function getDateRange() {
    if (!conference) return "";

    const start = formatDate(conference.start_date);
    const end = formatDate(conference.end_date);

    if (!conference.start_date && !conference.end_date) {
      return "Дата будет объявлена";
    }

    if (!conference.end_date || conference.start_date === conference.end_date) {
      return start;
    }

    if (!conference.start_date) return end;

    return `${start} — ${end}`;
  }

  function getLocation() {
    if (!conference) return "";

    if (conference.format?.toLowerCase() === "online") {
      return "Online";
    }

    const parts = [conference.city, conference.country].filter(Boolean);

    return parts.length ? parts.join(", ") : "Не указано";
  }

  function getFormat() {
    switch (conference?.format?.toLowerCase()) {
      case "offline":
        return "Оффлайн";
      case "online":
        return "Онлайн";
      case "hybrid":
        return "Гибридный";
      default:
        return conference?.format || "Не указан";
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080d18] text-white">
        <Navbar />
        <div className="mx-auto max-w-5xl px-6 py-20 text-gray-400">
          Загружаем конференцию...
        </div>
      </main>
    );
  }

  if (error || !conference) {
    return (
      <main className="min-h-screen bg-[#080d18] text-white">
        <Navbar />

        <div className="mx-auto max-w-5xl px-6 py-20">
          <h1 className="text-3xl font-bold">
            Conference not found
          </h1>

          <p className="mt-4 text-gray-400">
            {error ||
              "Эта конференция не найдена или ещё не опубликована."}
          </p>

          <Link
            href="/conferences"
            className="mt-6 inline-block text-blue-400 hover:text-blue-300"
          >
            ← Back to conferences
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
          {t.homeBack}
        </Link>

        <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-8 md:p-12">
          <span className="rounded-full bg-blue-500/15 px-4 py-2 text-xs text-blue-300">
            {getFormat()}
          </span>

          <h1 className="mt-8 text-4xl font-bold md:text-6xl">
            {conference.name}
          </h1>

          <p className="mt-6 max-w-2xl whitespace-pre-wrap text-lg leading-8 text-gray-400">
            {conference.description || "Описание пока не добавлено."}
          </p>

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">📅 Дата проведения</p>
              <p className="mt-3 text-lg font-semibold">
                {getDateRange()}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">📍 Место проведения</p>
              <p className="mt-3 text-lg font-semibold">
                {getLocation()}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">🏛️ Площадка</p>
              <p className="mt-3 text-lg font-semibold">
                {conference.venue || "Не указана"}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">🌐 Язык конференции</p>
              <p className="mt-3 text-lg font-semibold">
                {conference.language?.toUpperCase() || "Не указан"}
              </p>
            </div>
          </div>

          {conference.registration_deadline && (
            <div className="mt-5 rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">
                ⏳ Дедлайн регистрации
              </p>
              <p className="mt-3 text-lg font-semibold">
                {formatDate(conference.registration_deadline)}
              </p>
            </div>
          )}

          <div className="mt-8 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6">
            <p className="font-semibold text-blue-300">
              MUNTRIA
            </p>

            <p className="mt-2 text-sm leading-6 text-gray-400">
              Информация о регистрации участников появится здесь
              после запуска системы регистрации.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
