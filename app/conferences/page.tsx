
"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import Navbar from "../components/Navbar";

const conferences = [
  {
    slug: "pavlodar-mun-2027",
    name: "Pavlodar MUN 2027",
    host: "NIS Pavlodar",
    date: "February 14–15, 2027",
    location: "Pavlodar, Kazakhstan",
    format: "Offline",
    committees: 5,
    description:
      "A Model United Nations conference bringing together young diplomats in Pavlodar.",
  },
  {
    slug: "central-asia-youth-mun",
    name: "Central Asia Youth MUN",
    host: "Demo MUN Club",
    date: "March 20–22, 2027",
    location: "Almaty, Kazakhstan",
    format: "Hybrid",
    committees: 8,
    description:
      "A regional MUN conference focused on international cooperation and global challenges.",
  },
  {
    slug: "global-online-mun",
    name: "Global Online MUN",
    host: "Demo MUN Community",
    date: "April 10–11, 2027",
    location: "Online",
    format: "Online",
    committees: 6,
    description:
      "An online conference connecting delegates from different countries.",
  },
];

export default function ConferencesPage() {
  const { t } = useLanguage();
  const [filter, setFilter] = useState("All");

  const filtered = conferences.filter(
    (conference) =>
      filter === "All" || conference.format === filter
  );

  const filters = [
    { value: "All", label: t("all") },
    { value: "Offline", label: t("offline") },
    { value: "Online", label: t("onlineFormat") },
    { value: "Hybrid", label: t("hybrid") },
  ];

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

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((conference) => (
            <Link
              href={`/conferences/${conference.slug}`}
              key={conference.slug}
              className="group block"
            >
              <article className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-500/50 hover:bg-white/[0.07]">
                <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs text-blue-300">
                  {conference.format === "Offline"
                    ? t("offline")
                    : conference.format === "Online"
                    ? t("onlineFormat")
                    : t("hybrid")}
                </span>

                <h2 className="mt-6 text-xl font-bold group-hover:text-blue-300">
                  {conference.name}
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  {t("organizedBy")}: {conference.host}
                </p>

                <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm text-gray-300">
                  <p>📅 {conference.date}</p>
                  <p>📍 {conference.location}</p>
                  <p>🏛️ {conference.committees} {t("committees")}</p>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-xs text-gray-500">
                    {t("demo")}
                  </span>
                  <span className="text-sm text-blue-400">
                    →
                  </span>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
