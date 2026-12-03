
"use client";

import Link from "next/link";
import Navbar from "./components/Navbar";
import { useLanguage } from "./i18n/LanguageProvider";

const clubs = [
  {
    name: "NIS Pavlodar MUN Club",
    location: {
      ru: "Павлодар, Казахстан",
      kz: "Павлодар, Қазақстан",
      en: "Pavlodar, Kazakhstan",
    },
    description: {
      ru: "Сообщество молодых дипломатов, развивающих навыки переговоров и публичных выступлений.",
      kz: "Келіссөздер мен көпшілік алдында сөйлеу дағдыларын дамытатын жас дипломаттар қауымдастығы.",
      en: "A community of young diplomats developing negotiation and public speaking skills.",
    },
    initials: "NP",
    gradient: "from-blue-600 to-cyan-500",
  },
  {
    name: "Central Asia Diplomacy Club",
    location: {
      ru: "Алматы, Казахстан",
      kz: "Алматы, Қазақстан",
      en: "Almaty, Kazakhstan",
    },
    description: {
      ru: "Клуб для участников MUN, интересующихся международными отношениями и дипломатией.",
      kz: "Халықаралық қатынастар мен дипломатияға қызығатын MUN қатысушыларына арналған клуб.",
      en: "A club for MUN participants interested in international relations and diplomacy.",
    },
    initials: "CA",
    gradient: "from-purple-600 to-pink-500",
  },
  {
    name: "Global Youth Diplomats",
    location: {
      ru: "Онлайн",
      kz: "Онлайн",
      en: "Online",
    },
    description: {
      ru: "Международное сообщество молодых людей, объединённых интересом к глобальным вопросам.",
      kz: "Жаһандық мәселелерге қызығушылық танытатын жастардың халықаралық қауымдастығы.",
      en: "An international community of young people interested in global challenges.",
    },
    initials: "GY",
    gradient: "from-emerald-600 to-teal-500",
  },
];

const clubTranslations = {
  ru: {
    label: "СООБЩЕСТВО",
    title: "Найди своё MUN-сообщество",
    description: "MUN — это не только конференции. Это люди, идеи и сообщества, которые меняют мир.",
    location: "Локация",
    explore: "Открыть клуб",
    all: "Все MUN-клубы",
    create: "Представляешь клуб? Присоединяй его к MUNTRIA.",
  },
  kz: {
    label: "ҚАУЫМДАСТЫҚ",
    title: "Өз MUN қауымдастығыңды тап",
    description: "MUN — бұл тек конференциялар емес. Бұл әлемді өзгертетін адамдар, идеялар мен қауымдастықтар.",
    location: "Орналасқан жері",
    explore: "Клубты ашу",
    all: "Барлық MUN клубтары",
    create: "Клубың бар ма? Оны MUNTRIA-ға қос.",
  },
  en: {
    label: "COMMUNITY",
    title: "Find your MUN community",
    description: "MUN is more than conferences. It's people, ideas and communities shaping the future.",
    location: "Location",
    explore: "Explore club",
    all: "Explore all MUN clubs",
    create: "Represent a club? Bring it to MUNTRIA.",
  },
};

export default function Home() {
  const { language, t } = useLanguage();
  const ct = clubTranslations[language];

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute left-1/2 top-10 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/20 blur-[120px]" />

        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-6 py-28 text-center md:py-36">
          <div className="mb-8 rounded-full border border-blue-400/30 bg-blue-500/10 px-5 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-blue-300">
            {t("badge")}
          </div>

          <h1 className="max-w-5xl text-5xl font-bold leading-tight tracking-tight md:text-7xl">
            {t("title")}
          </h1>

          <p className="mt-8 max-w-2xl text-lg leading-8 text-gray-400 md:text-xl">
            {t("description")}
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/conferences"
              className="rounded-xl bg-blue-600 px-8 py-4 font-semibold transition hover:bg-blue-500"
            >
              {t("explore")} →
            </Link>

            <Link
              href="/clubs"
              className="rounded-xl border border-white/20 px-8 py-4 font-semibold transition hover:bg-white/10"
            >
              {t("join")}
            </Link>
          </div>

          <div className="mt-20 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <div className="text-3xl font-bold text-blue-400">Global</div>
              <div className="mt-2 text-sm text-gray-400">{t("global")}</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <div className="text-3xl font-bold text-blue-400">3</div>
              <div className="mt-2 text-sm text-gray-400">{t("languages")}</div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <div className="text-3xl font-bold text-blue-400">Online</div>
              <div className="mt-2 text-sm text-gray-400">{t("online")}</div>
            </div>
          </div>
        </div>
      </section>

      {/* MUN CLUBS */}
      <section className="border-t border-white/10 bg-[#0b1020] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">
                {ct.label}
              </p>

              <h2 className="mt-5 max-w-2xl text-3xl font-bold md:text-5xl">
                {ct.title}
              </h2>

              <p className="mt-5 max-w-2xl leading-7 text-gray-400">
                {ct.description}
              </p>
            </div>

            <Link
              href="/clubs"
              className="w-fit rounded-xl border border-blue-500/50 px-6 py-3 font-semibold text-blue-300 transition hover:bg-blue-500/10"
            >
              {ct.all} →
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {clubs.map((club) => (
              <article
                key={club.name}
                className="group rounded-2xl border border-white/10 bg-[#111827] p-7 transition duration-300 hover:-translate-y-1 hover:border-blue-500/40"
              >
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${club.gradient} text-xl font-black`}
                >
                  {club.initials}
                </div>

                <h3 className="mt-7 text-xl font-bold">{club.name}</h3>

                <p className="mt-2 text-sm text-blue-300">
                  {club.location[language]}
                </p>

                <p className="mt-5 min-h-20 text-sm leading-7 text-gray-400">
                  {club.description[language]}
                </p>

                <Link
                  href="/clubs"
                  className="mt-7 block rounded-xl border border-white/10 px-5 py-3 text-center text-sm font-semibold transition hover:border-blue-400 hover:bg-blue-400/10"
                >
                  {ct.explore} →
                </Link>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-blue-500/20 bg-blue-500/[0.06] p-7 text-center md:flex-row md:text-left">
            <p className="font-medium text-gray-300">{ct.create}</p>

            <Link
              href="/clubs"
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold transition hover:bg-blue-500"
            >
              {ct.all} →
            </Link>
          </div>
        </div>
      </section>

      {/* MISSION */}
      <section
        id="mission"
        className="border-t border-white/10 bg-[#0b1020] px-6 py-24"
      >
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-400">
            {t("mission")}
          </p>

          <h2 className="mt-6 text-3xl font-bold md:text-5xl">MUNTRIA</h2>

          <p className="mx-auto mt-8 max-w-3xl text-lg leading-8 text-gray-400">
            {t("missionText")}
          </p>

          <Link
            href="/conferences"
            className="mt-10 inline-block rounded-xl border border-blue-500/50 px-7 py-3 font-medium text-blue-300 transition hover:bg-blue-500/10"
          >
            {t("discover")} →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-gray-500 sm:flex-row">
          <p>© 2026 MUNTRIA. All rights reserved.</p>
          <p>Connect. Debate. Lead.</p>
        </div>
      </footer>
    </main>
  );
}
