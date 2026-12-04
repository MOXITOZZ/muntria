
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import Navbar from "../../components/Navbar";
import { translations } from "../../i18n/translations";

const conferences = [
  {
    slug: "pavlodar-mun-2027",
    name: "Pavlodar MUN 2027",
    host: "NIS Pavlodar",
    date: "February 14–15, 2027",
    location: "Pavlodar, Kazakhstan",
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
    committees: 6,
    description:
      "An online conference connecting delegates from different countries.",
  },
];

export default function ConferenceDetailPage() {
  const params = useParams<{ slug: string }>();
  const conference = conferences.find(
    (item) => item.slug === params.slug
  );

  const t = translations.ru;

  if (!conference) {
    return (
      <main className="min-h-screen bg-[#080d18] text-white">
        <Navbar />
        <div className="mx-auto max-w-5xl px-6 py-20">
          <h1 className="text-3xl font-bold">Conference not found</h1>
          <Link href="/conferences" className="mt-6 inline-block text-blue-400">
            Back to conferences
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
            {t.demo}
          </span>

          <h1 className="mt-8 text-4xl font-bold md:text-6xl">
            {conference.name}
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-400">
            {conference.description}
          </p>

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">📅 Date</p>
              <p className="mt-3 text-lg font-semibold">{conference.date}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">📍 Location</p>
              <p className="mt-3 text-lg font-semibold">{conference.location}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">Organized by</p>
              <p className="mt-3 text-lg font-semibold">{conference.host}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
              <p className="text-sm text-gray-500">🏛️ Committees</p>
              <p className="mt-3 text-lg font-semibold">
                {conference.committees}
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6">
            <p className="font-semibold text-blue-300">{t.demo}</p>
            <p className="mt-2 text-sm text-gray-400">
              Registration functionality will be available in a future update.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
