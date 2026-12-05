
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

type Stats = {
  total_users: number;
  total_conferences: number;
  pending_organizer_applications: number;
  total_clubs: number;
};

const sections = [
  {
    icon: "👥",
    title: "Пользователи",
    description: "Аккаунты и профили",
  },
  {
    icon: "🛡️",
    title: "Организаторы",
    description: "Заявки, одобрение и удаление",
    href: "/admin/organizers",
  },
  {
    icon: "🌐",
    title: "Конференции",
    description: "Заявки, публикация и модерация MUN",
    href: "/admin/conferences",
  },
  {
    icon: "🏛️",
    title: "Клубы",
    description: "Модерация, публикация и управление клубами",
    href: "/admin/clubs",
  },
  {
    icon: "🎓",
    title: "Академия",
    description: "Учебные материалы",
  },
  {
    icon: "🏆",
    title: "Достижения",
    description: "Сертификаты и награды",
  },
  {
    icon: "📊",
    title: "Аналитика",
    description: "Активность платформы",
  },
  {
    icon: "⚙️",
    title: "Настройки",
    description: "Безопасность и роли",
  },
];

export default function AdminPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      setEmail(user.email || "");

      const { data: role, error: roleError } = await supabase
        .from("platform_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "platform_admin")
        .limit(1)
        .maybeSingle();

      if (roleError || !role) {
        setLoading(false);
        return;
      }

      setIsAdmin(true);
      setLoading(false);

      const { data, error: statsError } = await supabase.rpc(
        "get_admin_dashboard_stats"
      );

      if (statsError) {
        setError(statsError.message);
      } else {
        const result = Array.isArray(data) ? data[0] : data;

        if (result) {
          setStats({
            total_users: Number(result.total_users),
            total_conferences: Number(result.total_conferences),
            pending_organizer_applications: Number(
              result.pending_organizer_applications
            ),
            total_clubs: Number(result.total_clubs),
          });
        }
      }

      setStatsLoading(false);
    }

    loadDashboard();
  }, [router]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#090d18] text-white flex items-center justify-center">
        Проверяем доступ...
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-[#090d18] text-white flex flex-col items-center justify-center">
        <h1 className="text-3xl font-bold">Доступ запрещён</h1>
        <Link href="/" className="text-blue-400 mt-5">
          Вернуться на главную
        </Link>
      </main>
    );
  }

  const statCards = [
    {
      title: "Пользователи",
      value: stats?.total_users,
      icon: "👥",
      color: "text-blue-400",
    },
    {
      title: "Конференции",
      value: stats?.total_conferences,
      icon: "🌐",
      color: "text-purple-400",
      href: "/admin/conferences",
    },
    {
      title: "Заявки организаторов",
      value: stats?.pending_organizer_applications,
      icon: "🛡️",
      color: "text-amber-400",
      href: "/admin/organizers",
    },
    {
      title: "MUN-клубы",
      value: stats?.total_clubs,
      icon: "🏛️",
      color: "text-emerald-400",
      href: "/admin/clubs",
    },
  ];

  return (
    <main className="min-h-screen bg-[#090d18] text-white">
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 border-r border-white/10 bg-[#0c1220] p-6 flex-col">
        <Link href="/" className="text-2xl font-bold tracking-widest">
          MUNTRIA
        </Link>

        <p className="text-xs text-gray-500 mt-2 mb-10">
          PLATFORM CONTROL CENTER
        </p>

        <p className="text-xs uppercase tracking-widest text-gray-500 mb-4">
          Управление
        </p>

        <div className="space-y-2">
          {sections.map((section) =>
            section.href ? (
              <Link
                key={section.title}
                href={section.href}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white bg-blue-500/10 border border-blue-400/20 hover:bg-blue-500/20 transition"
              >
                <span>{section.icon}</span>
                <span>{section.title}</span>
                <span className="ml-auto text-xs text-blue-300">→</span>
              </Link>
            ) : (
              <div
                key={section.title}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-500 cursor-default"
              >
                <span>{section.icon}</span>
                <span>{section.title}</span>
                <span className="ml-auto text-xs">Скоро</span>
              </div>
            )
          )}
        </div>

        <div className="mt-auto border-t border-white/10 pt-5">
          <p className="text-xs text-gray-500">Вы вошли как</p>
          <p className="text-sm mt-1 truncate">{email}</p>
          <p className="text-xs text-blue-400 mt-1">Platform Admin</p>

          <Link
            href="/organizer"
            className="mt-5 flex items-center gap-2 rounded-xl border border-blue-400/30 bg-blue-500/10 px-3 py-3 text-sm font-semibold text-blue-300 hover:bg-blue-500/20 transition"
          >
            🗂️ Кабинет организатора →
          </Link>

          <Link
            href="/"
            className="block text-sm text-gray-400 mt-5 hover:text-white"
          >
            ← На главную
          </Link>
        </div>
      </aside>

      <div className="lg:ml-64">
        <header className="h-20 border-b border-white/10 flex items-center justify-between px-6 lg:px-10">
          <div>
            <p className="text-sm text-gray-400">MUNTRIA / Dashboard</p>
            <h1 className="text-xl font-semibold">Обзор платформы</h1>
          </div>

          <span className="text-xs sm:text-sm text-blue-400 border border-blue-400/20 rounded-full px-4 py-2">
            Platform Admin
          </span>
        </header>

        <section className="p-6 lg:p-10 max-w-7xl">
          <div className="mb-10">
            <h2 className="text-3xl font-bold">Добро пожаловать!</h2>
            <p className="text-gray-400 mt-2">
              Центр управления экосистемой MUNTRIA.
            </p>

            <Link
              href="/organizer"
              className="mt-6 inline-flex items-center gap-3 rounded-xl border border-blue-400/30 bg-blue-500/10 px-5 py-3 font-semibold text-blue-300 hover:bg-blue-500/20 transition"
            >
              🗂️ Перейти в кабинет организатора →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {statCards.map((card) => {
              const content = (
                <>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-400">{card.title}</p>
                    <span className="text-2xl">{card.icon}</span>
                  </div>

                  <p className={`text-4xl font-bold mt-5 ${card.color}`}>
                    {statsLoading ? "..." : card.value ?? "—"}
                  </p>

                  <p className="text-xs text-gray-500 mt-3">
                    Данные из базы MUNTRIA
                  </p>

                  {card.href && (
                    <p className="text-xs text-blue-400 mt-4">
                      Открыть управление →
                    </p>
                  )}
                </>
              );

              return card.href ? (
                <Link
                  key={card.title}
                  href={card.href}
                  className="rounded-2xl border border-white/10 bg-[#111827] p-6 hover:border-blue-400/40 hover:bg-[#172033] transition cursor-pointer"
                >
                  {content}
                </Link>
              ) : (
                <div
                  key={card.title}
                  className="rounded-2xl border border-white/10 bg-[#111827] p-6"
                >
                  {content}
                </div>
              );
            })}
          </div>

          {error && (
            <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              Не удалось загрузить статистику: {error}
            </div>
          )}

          <div className="mt-12">
            <h2 className="text-xl font-semibold mb-5">
              Управление платформой
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {sections.map((section) =>
                section.href ? (
                  <Link
                    key={section.title}
                    href={section.href}
                    className="rounded-xl border border-blue-400/30 bg-[#111827] p-5 hover:border-blue-400 hover:bg-[#172033] transition"
                  >
                    <span className="text-3xl">{section.icon}</span>
                    <h3 className="font-semibold mt-4">{section.title}</h3>
                    <p className="text-sm text-gray-400 mt-1">
                      {section.description}
                    </p>
                    <p className="text-xs text-blue-400 mt-4">
                      Перейти к управлению →
                    </p>
                  </Link>
                ) : (
                  <div
                    key={section.title}
                    className="rounded-xl border border-white/10 bg-[#111827] p-5 opacity-50"
                  >
                    <span className="text-3xl">{section.icon}</span>
                    <h3 className="font-semibold mt-4">{section.title}</h3>
                    <p className="text-sm text-gray-400 mt-1">
                      {section.description}
                    </p>
                    <p className="text-xs text-gray-500 mt-4">
                      Раздел в разработке
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
