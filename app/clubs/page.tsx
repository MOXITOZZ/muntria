
"use client";

import Link from "next/link";
import { useLanguage } from "../i18n/LanguageProvider";
import Navbar from "../components/Navbar";

const clubs = [
  {
    name: "NIS Pavlodar MUN Club",
    location: "Pavlodar, Kazakhstan",
    members: 28,
    conferences: 3,
    description: {
      ru: "Клуб молодых дипломатов, развивающих навыки публичных выступлений, переговоров и международных отношений.",
      kz: "Көпшілік алдында сөйлеу, келіссөздер және халықаралық қатынастар дағдыларын дамытатын жас дипломаттар клубы.",
      en: "A community of young diplomats developing public speaking, negotiation and international relations skills.",
    },
    initials: "NP",
    color: "from-blue-600 to-cyan-500",
  },
  {
    name: "Central Asia Diplomacy Club",
    location: "Almaty, Kazakhstan",
    members: 42,
    conferences: 5,
    description: {
      ru: "Сообщество, объединяющее участников MUN и будущих лидеров Центральной Азии.",
      kz: "MUN қатысушыларын және Орталық Азияның болашақ көшбасшыларын біріктіретін қауымдастық.",
      en: "A community connecting MUN participants and future leaders across Central Asia.",
    },
    initials: "CA",
    color: "from-purple-600 to-pink-500",
  },
  {
    name: "Global Youth Diplomats",
    location: "Online",
    members: 65,
    conferences: 7,
    description: {
      ru: "Международное онлайн-сообщество для тех, кто интересуется дипломатией и глобальными проблемами.",
      kz: "Дипломатия мен жаһандық мәселелерге қызығатын жастарға арналған халықаралық онлайн қауымдастық.",
      en: "An international online community for young people interested in diplomacy and global challenges.",
    },
    initials: "GY",
    color: "from-emerald-600 to-teal-500",
  },
];

const translations = {
  ru: {
    badge: "СООБЩЕСТВО",
    title: "MUN-клубы",
    subtitle: "Находи единомышленников, открывай новые сообщества и развивай дипломатическое движение вместе с MUNTRIA.",
    search: "Поиск клубов...",
    all: "Все клубы",
    members: "участников",
    conferences: "конференций",
    open: "Открыть клуб",
    create: "Создать клуб",
    empty: "Клубы не найдены",
    demo: "Демонстрационный клуб",
  },
  kz: {
    badge: "ҚАУЫМДАСТЫҚ",
    title: "MUN клубтары",
    subtitle: "Пікірлес адамдарды тауып, жаңа қауымдастықтарды аш және MUN қозғалысын бірге дамыт.",
    search: "Клубтарды іздеу...",
    all: "Барлық клубтар",
    members: "қатысушы",
    conferences: "конференция",
    open: "Клубты ашу",
    create: "Клуб құру",
    empty: "Клубтар табылмады",
    demo: "Демонстрациялық клуб",
  },
  en: {
    badge: "COMMUNITY",
    title: "MUN Clubs",
    subtitle: "Find like-minded people, discover new communities and grow the diplomatic movement with MUNTRIA.",
    search: "Search clubs...",
    all: "All clubs",
    members: "members",
    conferences: "conferences",
    open: "Open club",
    create: "Create a club",
    empty: "No clubs found",
    demo: "Demo club",
  },
};

export default function ClubsPage() {
  const { language } = useLanguage();
  const [unused] = [null];
  const t = translations[language];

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
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold">{t.all}</h2>
            <span className="text-sm text-gray-500">{clubs.length} clubs</span>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {clubs.map((club) => (
              <article
                key={club.name}
                className="group rounded-2xl border border-white/10 bg-[#101a2b] p-6 transition hover:-translate-y-1 hover:border-blue-500/40"
              >
                <div className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${club.color} text-xl font-black`}>
                  {club.initials}
                </div>

                <div className="mb-3">
                  <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-xs font-medium text-blue-300">
                    {t.demo}
                  </span>
                </div>

                <h3 className="text-xl font-bold">{club.name}</h3>
                <p className="mt-2 text-sm text-gray-500">{club.location}</p>

                <p className="mt-5 min-h-20 text-sm leading-6 text-gray-400">
                  {club.description[language]}
                </p>

                <div className="mt-6 flex gap-6 border-t border-white/10 pt-5 text-sm text-gray-400">
                  <div>
                    <p className="text-lg font-bold text-white">{club.members}</p>
                    {t.members}
                  </div>
                  <div>
                    <p className="text-lg font-bold text-white">{club.conferences}</p>
                    {t.conferences}
                  </div>
                </div>

                <Link
                  href={`/clubs/${club.name.toLowerCase().replaceAll(" ", "-")}`}
                  className="mt-6 block rounded-xl border border-white/10 py-3 text-center text-sm font-semibold transition hover:border-blue-400 hover:bg-blue-400/10"
                >
                  {t.open} →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
