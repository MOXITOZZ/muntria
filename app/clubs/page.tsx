
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../i18n/LanguageProvider";
import Navbar from "../components/Navbar";
import { supabase } from "../../lib/supabase";

type Club = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  city: string | null;
  country: string | null;
  logo_url: string | null;
  created_at: string;
};

const translations = {
  ru: {
    badge: "СООБЩЕСТВО",
    title: "MUN-клубы",
    subtitle: "Находи единомышленников, открывай новые сообщества и развивай дипломатическое движение вместе с MUNTRIA.",
    search: "Поиск клубов...",
    all: "Все клубы",
    create: "Создать клуб",
    open: "Открыть клуб",
    empty: "Клубы пока не найдены",
    emptyDescription: "Пока нет опубликованных клубов. Загляни сюда немного позже!",
    loading: "Загружаем клубы...",
    error: "Не удалось загрузить клубы.",
    location: "Местоположение не указано",
    count: "клубов",
  },
  kz: {
    badge: "ҚАУЫМДАСТЫҚ",
    title: "MUN клубтары",
    subtitle: "Пікірлес адамдарды тауып, жаңа қауымдастықтарды аш және MUN қозғалысын бірге дамыт.",
    search: "Клубтарды іздеу...",
    all: "Барлық клубтар",
    create: "Клуб құру",
    open: "Клубты ашу",
    empty: "Клубтар табылмады",
    emptyDescription: "Әзірге жарияланған клубтар жоқ. Кейінірек қайта кіріп көр!",
    loading: "Клубтар жүктелуде...",
    error: "Клубтарды жүктеу мүмкін болмады.",
    location: "Орналасқан жері көрсетілмеген",
    count: "клуб",
  },
  en: {
    badge: "COMMUNITY",
    title: "MUN Clubs",
    subtitle: "Find like-minded people, discover new communities and grow the diplomatic movement with MUNTRIA.",
    search: "Search clubs...",
    all: "All clubs",
    create: "Create a club",
    open: "Open club",
    empty: "No clubs found",
    emptyDescription: "There are no published clubs yet. Check back later!",
    loading: "Loading clubs...",
    error: "Failed to load clubs.",
    location: "Location not specified",
    count: "clubs",
  },
};

export default function ClubsPage() {
  const { language } = useLanguage();
  const t = translations[language];

  const [clubs, setClubs] = useState<Club[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadClubs() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("clubs")
        .select(
          "id, name, slug, description, city, country, logo_url, created_at"
        )
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading clubs:", error);
        setError(t.error);
      } else {
        setClubs((data || []) as Club[]);
      }

      setLoading(false);
    }

    loadClubs();
  }, [t.error]);

  const filteredClubs = clubs.filter((club) => {
    const query = search.toLowerCase().trim();

    if (!query) return true;

    return [
      club.name,
      club.city || "",
      club.country || "",
      club.description || "",
    ].some((value) => value.toLowerCase().includes(query));
  });

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-4 text-sm font-bold tracking-[0.25em] text-blue-400">
              {t.badge}
            </p>

            <h1 className="text-4xl font-black tracking-tight md:text-6xl">
              {t.title}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-gray-400">
              {t.subtitle}
            </p>
          </div>

          <Link
            href="/clubs/create"
            className="inline-flex w-fit items-center rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
          >
            + {t.create}
          </Link>
        </div>

        <div className="mt-12">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold">{t.all}</h2>

            <span className="text-sm text-gray-500">
              {filteredClubs.length} {t.count}
            </span>
          </div>

          <div className="mb-8">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.search}
              className="w-full rounded-xl border border-white/10 bg-[#101a2b] px-5 py-4 text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500 sm:max-w-md"
            />
          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#101a2b] p-12 text-center">
              <p className="text-gray-400">{t.loading}</p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-10 text-center">
              <p className="text-red-300">{error}</p>
            </div>
          ) : filteredClubs.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#101a2b] p-12 text-center">
              <div className="mb-5 text-5xl">🌐</div>

              <h3 className="text-xl font-bold">{t.empty}</h3>

              <p className="mt-3 text-gray-400">
                {t.emptyDescription}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredClubs.map((club) => (
                <article
                  key={club.id}
                  className="group rounded-2xl border border-white/10 bg-[#101a2b] p-6 transition hover:-translate-y-1 hover:border-blue-500/40"
                >
                  {club.logo_url ? (
                    <img
                      src={club.logo_url}
                      alt={club.name}
                      className="mb-6 h-16 w-16 rounded-2xl bg-white/5 object-cover"
                    />
                  ) : (
                    <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-xl font-black">
                      {club.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}

                  <div className="mb-3">
                    <span className="rounded-full border border-green-400/20 bg-green-400/10 px-3 py-1 text-xs font-medium text-green-300">
                      MUN CLUB
                    </span>
                  </div>

                  <h3 className="text-xl font-bold">{club.name}</h3>

                  <p className="mt-2 text-sm text-gray-500">
                    {[club.city, club.country].filter(Boolean).join(", ") ||
                      t.location}
                  </p>

                  <p className="mt-5 min-h-20 text-sm leading-6 text-gray-400">
                    {club.description || ""}
                  </p>

                  <Link
                    href={`/clubs/${club.slug}`}
                    className="mt-6 block rounded-xl border border-white/10 py-3 text-center text-sm font-semibold transition hover:border-blue-400 hover:bg-blue-400/10"
                  >
                    {t.open} →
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
