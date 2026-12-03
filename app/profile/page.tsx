
"use client";

import Link from "next/link";
import { useLanguage } from "../i18n/LanguageProvider";

export default function ProfilePage() {
  const { language, setLanguage } = useLanguage();

  const content = {
    ru: {
      back: "← На главную",
      profile: "Личный кабинет",
      edit: "Редактировать профиль",
      member: "Участник MUNTRIA",
      school: "Школа",
      country: "Страна",
      experience: "Опыт MUN",
      conferences: "Мои конференции",
      achievements: "Достижения",
      clubs: "Мои клубы",
      settings: "Настройки",
      upcoming: "Предстоящие конференции",
      empty: "Пока здесь ничего нет",
      emptyText: "Когда ты начнёшь участвовать в конференциях, они появятся здесь.",
      demo: "Демонстрационный профиль",
      role: "Роли",
      delegate: "Делегат",
      chair: "Председатель",
      organizer: "Организатор",
    },
    kz: {
      back: "← Басты бетке",
      profile: "Жеке кабинет",
      edit: "Профильді өңдеу",
      member: "MUNTRIA мүшесі",
      school: "Мектеп",
      country: "Ел",
      experience: "MUN тәжірибесі",
      conferences: "Менің конференцияларым",
      achievements: "Жетістіктер",
      clubs: "Менің клубтарым",
      settings: "Баптаулар",
      upcoming: "Алдағы конференциялар",
      empty: "Әзірге ештеңе жоқ",
      emptyText: "Конференцияларға қатыса бастағанда, олар осында көрсетіледі.",
      demo: "Демонстрациялық профиль",
      role: "Рөлдер",
      delegate: "Делегат",
      chair: "Төраға",
      organizer: "Ұйымдастырушы",
    },
    en: {
      back: "← Home",
      profile: "Personal dashboard",
      edit: "Edit profile",
      member: "MUNTRIA Member",
      school: "School",
      country: "Country",
      experience: "MUN experience",
      conferences: "My conferences",
      achievements: "Achievements",
      clubs: "My clubs",
      settings: "Settings",
      upcoming: "Upcoming conferences",
      empty: "Nothing here yet",
      emptyText: "Your conferences will appear here when you start participating.",
      demo: "Demo profile",
      role: "Roles",
      delegate: "Delegate",
      chair: "Chair",
      organizer: "Organizer",
    },
  };

  const t = content[language];

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <header className="border-b border-white/10 px-6 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="text-2xl font-black">
            MUN<span className="text-blue-400">TRIA</span>
          </Link>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as "ru" | "kz" | "en")}
            className="rounded-lg border border-white/10 bg-[#111b2c] px-3 py-2"
          >
            <option value="ru">RU</option>
            <option value="kz">KZ</option>
            <option value="en">EN</option>
          </select>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link href="/" className="text-sm text-blue-400 hover:text-blue-300">
          {t.back}
        </Link>

        <h1 className="mt-8 text-3xl font-bold">{t.profile}</h1>

        <p className="mt-2 text-sm text-gray-500">{t.demo}</p>

        <section className="mt-8 rounded-3xl border border-white/10 bg-gradient-to-br from-[#14233b] to-[#101827] p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-500/20 text-4xl font-bold text-blue-300">
              M
            </div>

            <div className="flex-1">
              <span className="text-xs uppercase tracking-widest text-blue-300">
                {t.member}
              </span>
              <h2 className="mt-2 text-3xl font-bold">MUNTRIA User</h2>
              <p className="mt-2 text-gray-400">user@muntria.com</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {[t.delegate, t.chair, t.organizer].map((role) => (
                  <span key={role} className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-xs text-blue-300">
                    {role}
                  </span>
                ))}
              </div>
            </div>

            <button
              disabled
              className="rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-400"
            >
              {t.edit}
            </button>
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: t.school, value: "Not specified" },
            { label: t.country, value: "Kazakhstan" },
            { label: t.experience, value: "—" },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="mt-3 text-lg font-semibold">{item.value}</p>
            </div>
          ))}
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold">{t.upcoming}</h2>
          <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-12 text-center">
            <div className="text-4xl">🌍</div>
            <h3 className="mt-4 text-lg font-semibold">{t.empty}</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              {t.emptyText}
            </p>
            <Link
              href="/conferences"
              className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold hover:bg-blue-500"
            >
              {language === "ru" ? "Найти конференции" : language === "kz" ? "Конференцияларды табу" : "Explore conferences"}
            </Link>
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { icon: "🏆", label: t.achievements },
            { icon: "🏛️", label: t.clubs },
            { icon: "⚙️", label: t.settings },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <span className="text-2xl">{item.icon}</span>
              <h3 className="mt-4 font-semibold">{item.label}</h3>
              <p className="mt-2 text-sm text-gray-500">
                {language === "ru" ? "Скоро появится" : language === "kz" ? "Жақында" : "Coming soon"}
              </p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
