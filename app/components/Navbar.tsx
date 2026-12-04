
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../i18n/LanguageProvider";
import { supabase } from "../../lib/supabase";

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const router = useRouter();

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [isOrganizer, setIsOrganizer] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  async function loadAccess(userId: string) {
    const [organizerResult, adminResult] = await Promise.all([
      supabase
        .from("approved_organizers")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle(),

      supabase
        .from("platform_roles")
        .select("role")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

    setIsOrganizer(!!organizerResult.data);
    setIsAdmin(adminResult.data?.role === "platform_admin");
  }

  useEffect(() => {
    async function checkUser() {
      const { data } = await supabase.auth.getUser();

      if (data.user) {
        setUserEmail(data.user.email ?? null);
        await loadAccess(data.user.id);
      }

      setChecked(true);
    }

    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user;

      setUserEmail(user?.email ?? null);

      if (user) {
        loadAccess(user.id);
      } else {
        setIsOrganizer(false);
        setIsAdmin(false);
      }

      setChecked(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  const labels = {
    ru: {
      profile: "Профиль",
      login: "Войти",
      logout: "Выйти",
      loggingOut: "Выходим...",
      organizer: "Стать организатором",
      organizerPanel: "Кабинет организатора",
      admin: "Админ-панель",
    },
    kz: {
      profile: "Профиль",
      login: "Кіру",
      logout: "Шығу",
      loggingOut: "Шығу...",
      organizer: "Ұйымдастырушы болу",
      organizerPanel: "Ұйымдастырушы кабинеті",
      admin: "Әкімші панелі",
    },
    en: {
      profile: "Profile",
      login: "Sign in",
      logout: "Sign out",
      loggingOut: "Signing out...",
      organizer: "Become an organizer",
      organizerPanel: "Organizer Center",
      admin: "Admin Panel",
    },
  };

  const text = labels[language];

  async function handleLogout() {
    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      setLoggingOut(false);
      return;
    }

    setUserEmail(null);
    setIsOrganizer(false);
    setIsAdmin(false);
    router.push("/");
    router.refresh();
    setLoggingOut(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080d18]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
        <Link href="/" className="text-2xl font-black tracking-tight text-white">
          MUN<span className="text-blue-400">TRIA</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-5">
          <Link href="/" className="text-sm text-gray-300 transition hover:text-white">
            {t("home")}
          </Link>

          <Link href="/conferences" className="text-sm text-gray-300 transition hover:text-white">
            {t("conferences")}
          </Link>

          <Link href="/clubs" className="text-sm text-gray-300 transition hover:text-white">
            {t("clubs")}
          </Link>

          {checked && userEmail && (
            <>
              <Link
                href="/profile"
                className="text-sm text-blue-400 transition hover:text-blue-300"
              >
                {text.profile}
              </Link>

              {isAdmin ? (
                <Link
                  href="/admin"
                  className="text-sm font-semibold text-amber-400 hover:text-amber-300"
                >
                  {text.admin}
                </Link>
              ) : isOrganizer ? (
                <Link
                  href="/organizer"
                  className="text-sm font-semibold text-emerald-400 hover:text-emerald-300"
                >
                  {text.organizerPanel}
                </Link>
              ) : (
                <Link
                  href="/become-organizer"
                  className="text-sm text-emerald-400 hover:text-emerald-300"
                >
                  {text.organizer}
                </Link>
              )}

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="text-sm text-red-400 transition hover:text-red-300 disabled:opacity-50"
              >
                {loggingOut ? text.loggingOut : text.logout}
              </button>
            </>
          )}

          {checked && !userEmail && (
            <>
              <Link
                href="/become-organizer"
                className="text-sm text-emerald-400 hover:text-emerald-300"
              >
                {text.organizer}
              </Link>

              <Link
                href="/login"
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                {text.login}
              </Link>
            </>
          )}

          <select
            value={language}
            onChange={(e) =>
              setLanguage(e.target.value as "ru" | "kz" | "en")
            }
            aria-label="Choose language"
            className="rounded-lg border border-white/10 bg-[#111b2c] px-3 py-2 text-sm text-white outline-none"
          >
            <option value="ru">RU</option>
            <option value="kz">KZ</option>
            <option value="en">EN</option>
          </select>
        </nav>
      </div>
    </header>
  );
}
