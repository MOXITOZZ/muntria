
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type Conference = {
  id: string;
  name: string;
  slug: string;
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
  banner_url: string | null;
  organizer_id: string;
  created_at: string;
};

type Filter = "all" | "pending" | "published" | "draft" | "rejected";

const filters: { label: string; value: Filter }[] = [
  { label: "Все", value: "all" },
  { label: "На рассмотрении", value: "pending" },
  { label: "Опубликованные", value: "published" },
  { label: "Черновики", value: "draft" },
  { label: "Отклонённые", value: "rejected" },
];

function statusLabel(status: string) {
  switch (status) {
    case "pending":
      return "На рассмотрении";
    case "published":
      return "Опубликована";
    case "draft":
      return "Черновик";
    case "rejected":
      return "Отклонена";
    case "cancelled":
      return "Отменена";
    case "completed":
      return "Завершена";
    default:
      return status;
  }
}

function statusStyle(status: string) {
  switch (status) {
    case "pending":
      return "bg-amber-500/10 text-amber-300 border-amber-500/20";
    case "published":
      return "bg-emerald-500/10 text-emerald-300 border-emerald-500/20";
    case "draft":
      return "bg-gray-500/10 text-gray-300 border-gray-500/20";
    case "rejected":
      return "bg-red-500/10 text-red-300 border-red-500/20";
    default:
      return "bg-blue-500/10 text-blue-300 border-blue-500/20";
  }
}

function formatDate(date: string | null) {
  if (!date) return "Не указана";

  return new Date(`${date}T00:00:00`).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function AdminConferencesPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [conferences, setConferences] = useState<Conference[]>([]);
  const [filter, setFilter] = useState<Filter>("pending");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Conference | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadConferences = useCallback(async () => {
    setError("");

    const { data, error: fetchError } = await supabase
      .from("conferences")
      .select(
        "id, name, slug, description, city, country, venue, start_date, end_date, registration_deadline, language, format, status, banner_url, organizer_id, created_at"
      )
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError("Не удалось загрузить конференции: " + fetchError.message);
      return;
    }

    setConferences((data || []) as Conference[]);
  }, []);

  useEffect(() => {
    async function initialize() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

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

      await loadConferences();
      setLoading(false);
    }

    initialize();
  }, [router, loadConferences]);

  const counts = useMemo(() => {
    return {
      all: conferences.length,
      pending: conferences.filter((c) => c.status === "pending").length,
      published: conferences.filter((c) => c.status === "published").length,
      draft: conferences.filter((c) => c.status === "draft").length,
      rejected: conferences.filter((c) => c.status === "rejected").length,
    };
  }, [conferences]);

  const filteredConferences = useMemo(() => {
    return conferences.filter((conference) => {
      const matchesFilter =
        filter === "all" || conference.status === filter;

      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        conference.name.toLowerCase().includes(query) ||
        (conference.city || "").toLowerCase().includes(query) ||
        (conference.country || "").toLowerCase().includes(query) ||
        conference.slug.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [conferences, filter, search]);

  async function updateStatus(
    conference: Conference,
    newStatus: string
  ) {
    const messages: Record<string, string> = {
      published:
        conference.status === "draft"
          ? "Вернуть эту конференцию в опубликованные?"
          : "Одобрить и опубликовать эту конференцию?",
      rejected: "Отклонить заявку на эту конференцию?",
      draft: "Снять конференцию с публикации и вернуть в черновики?",
    };

    if (
      messages[newStatus] &&
      !window.confirm(messages[newStatus])
    ) {
      return;
    }

    setProcessingId(conference.id);
    setError("");
    setSuccess("");

    const { error: updateError } = await supabase
      .from("conferences")
      .update({ status: newStatus })
      .eq("id", conference.id);

    if (updateError) {
      setError("Не удалось изменить статус: " + updateError.message);
      setProcessingId(null);
      return;
    }

    const updatedConference = {
      ...conference,
      status: newStatus,
    };

    setSuccess(
      newStatus === "published"
        ? "Конференция успешно опубликована."
        : newStatus === "rejected"
        ? "Заявка отклонена."
        : "Конференция снята с публикации."
    );

    if (selected?.id === conference.id) {
      setSelected(updatedConference);
    }

    await loadConferences();
    setProcessingId(null);
  }

  async function deleteConference(conference: Conference) {
    const confirmed = window.confirm(
      `Удалить конференцию «${conference.name}» навсегда? Это действие нельзя отменить.`
    );

    if (!confirmed) return;

    setProcessingId(conference.id);
    setError("");
    setSuccess("");

    const { error: deleteError } = await supabase
      .from("conferences")
      .delete()
      .eq("id", conference.id);

    if (deleteError) {
      setError("Не удалось удалить конференцию: " + deleteError.message);
      setProcessingId(null);
      return;
    }

    setConferences((current) =>
      current.filter((item) => item.id !== conference.id)
    );

    if (selected?.id === conference.id) {
      setSelected(null);
    }

    setSuccess("Конференция удалена.");
    setProcessingId(null);
  }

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
        <Link href="/admin" className="text-blue-400 mt-5">
          Вернуться в админ-панель
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#090d18] text-white">
      <header className="border-b border-white/10 bg-[#0c1220]">
        <div className="max-w-7xl mx-auto px-5 lg:px-10 py-6">
          <Link href="/admin" className="text-sm text-gray-400 hover:text-white">
            ← Админ-панель
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-5">
            <div>
              <p className="text-xs text-blue-400 tracking-widest uppercase">
                MUNTRIA / Administration
              </p>
              <h1 className="text-3xl font-bold mt-2">
                Модерация конференций
              </h1>
              <p className="text-gray-400 mt-2">
                Управление заявками и опубликованными MUN-конференциями.
              </p>
            </div>

            <button
              onClick={loadConferences}
              className="rounded-xl border border-white/10 px-5 py-3 text-sm hover:bg-white/5 transition"
            >
              ↻ Обновить список
            </button>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-5 lg:px-10 py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Всего", value: counts.all, color: "text-white" },
            { label: "На рассмотрении", value: counts.pending, color: "text-amber-300" },
            { label: "Опубликовано", value: counts.published, color: "text-emerald-300" },
            { label: "Отклонено", value: counts.rejected, color: "text-red-300" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-[#111827] p-5"
            >
              <p className="text-sm text-gray-400">{item.label}</p>
              <p className={`text-3xl font-bold mt-3 ${item.color}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            {success}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-4 justify-between mb-6">
          <div className="flex gap-2 flex-wrap">
            {filters.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-xl px-4 py-2.5 text-sm border transition ${
                  filter === item.value
                    ? "bg-blue-500/15 border-blue-400/40 text-blue-300"
                    : "bg-[#111827] border-white/10 text-gray-400 hover:text-white"
                }`}
              >
                {item.label}
                <span className="ml-2 text-xs opacity-70">
                  {counts[item.value]}
                </span>
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск конференции..."
            className="w-full lg:max-w-xs rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-sm outline-none focus:border-blue-400/50"
          />
        </div>

        <div className="space-y-4">
          {filteredConferences.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#111827] p-12 text-center">
              <div className="text-4xl mb-4">🌐</div>
              <h2 className="text-xl font-semibold">
                Конференции не найдены
              </h2>
              <p className="text-gray-400 text-sm mt-2">
                В этой категории пока нет конференций.
              </p>
            </div>
          ) : (
            filteredConferences.map((conference) => (
              <article
                key={conference.id}
                className="rounded-2xl border border-white/10 bg-[#111827] p-5 lg:p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-xl font-semibold">
                        {conference.name}
                      </h2>

                      <span
                        className={`text-xs border rounded-full px-3 py-1 ${statusStyle(
                          conference.status
                        )}`}
                      >
                        {statusLabel(conference.status)}
                      </span>
                    </div>

                    <p className="text-sm text-gray-400 mt-3">
                      📍 {[conference.city, conference.country]
                        .filter(Boolean)
                        .join(", ") || "Место не указано"}
                    </p>

                    <p className="text-sm text-gray-400 mt-2">
                      📅 {formatDate(conference.start_date)}
                      {conference.end_date
                        ? ` — ${formatDate(conference.end_date)}`
                        : ""}
                    </p>

                    <p className="text-xs text-gray-500 mt-3 break-all">
                      ID организатора: {conference.organizer_id}
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      Создана: {new Date(conference.created_at).toLocaleString("ru-RU")}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    <button
                      onClick={() => setSelected(conference)}
                      className="rounded-xl border border-white/10 px-4 py-2.5 text-sm hover:bg-white/5 transition"
                    >
                      Подробнее
                    </button>

                    {conference.status === "pending" && (
                      <>
                        <button
                          disabled={processingId === conference.id}
                          onClick={() => updateStatus(conference, "published")}
                          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold hover:bg-emerald-500 disabled:opacity-50 transition"
                        >
                          Одобрить
                        </button>

                        <button
                          disabled={processingId === conference.id}
                          onClick={() => updateStatus(conference, "rejected")}
                          className="rounded-xl bg-red-600/15 border border-red-500/30 text-red-300 px-4 py-2.5 text-sm hover:bg-red-600/25 disabled:opacity-50 transition"
                        >
                          Отклонить
                        </button>
                      </>
                    )}

                    {conference.status === "published" && (
                      <button
                        disabled={processingId === conference.id}
                        onClick={() => updateStatus(conference, "draft")}
                        className="rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300 px-4 py-2.5 text-sm hover:bg-amber-500/20 disabled:opacity-50 transition"
                      >
                        Снять с публикации
                      </button>
                    )}

                    {conference.status === "draft" && (
                      <button
                        disabled={processingId === conference.id}
                        onClick={() => updateStatus(conference, "published")}
                        className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold hover:bg-emerald-500 disabled:opacity-50 transition"
                      >
                        Опубликовать
                      </button>
                    )}

                    <button
                      disabled={processingId === conference.id}
                      onClick={() => deleteConference(conference)}
                      className="rounded-xl border border-red-500/30 text-red-400 px-4 py-2.5 text-sm hover:bg-red-500/10 disabled:opacity-50 transition"
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-blue-400">
                  Информация о конференции
                </p>
                <h2 className="text-2xl font-bold mt-2">
                  {selected.name}
                </h2>
              </div>

              <button
                onClick={() => setSelected(null)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            {selected.banner_url && (
              <img
                src={selected.banner_url}
                alt={selected.name}
                className="w-full max-h-64 object-cover rounded-xl mt-5"
              />
            )}

            <div className="mt-5">
              <span
                className={`text-xs border rounded-full px-3 py-1 ${statusStyle(
                  selected.status
                )}`}
              >
                {statusLabel(selected.status)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              {[
                ["Город", selected.city],
                ["Страна", selected.country],
                ["Площадка", selected.venue],
                ["Формат", selected.format],
                ["Язык", selected.language],
                ["Начало", formatDate(selected.start_date)],
                ["Окончание", formatDate(selected.end_date)],
                ["Дедлайн регистрации", formatDate(selected.registration_deadline)],
                ["Slug", selected.slug],
                ["ID организатора", selected.organizer_id],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl bg-[#090d18] p-4 min-w-0"
                >
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="text-sm mt-2 break-words">
                    {value || "Не указано"}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-xl bg-[#090d18] p-4">
              <p className="text-xs text-gray-500">Описание</p>
              <p className="text-sm text-gray-300 mt-2 whitespace-pre-wrap">
                {selected.description || "Описание отсутствует"}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 mt-6">
              {selected.status === "pending" && (
                <>
                  <button
                    disabled={processingId === selected.id}
                    onClick={() => updateStatus(selected, "published")}
                    className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold hover:bg-emerald-500 disabled:opacity-50"
                  >
                    Одобрить конференцию
                  </button>

                  <button
                    disabled={processingId === selected.id}
                    onClick={() => updateStatus(selected, "rejected")}
                    className="rounded-xl bg-red-600/15 border border-red-500/30 text-red-300 px-5 py-3 text-sm hover:bg-red-600/25 disabled:opacity-50"
                  >
                    Отклонить
                  </button>
                </>
              )}

              {selected.status === "published" && (
                <button
                  disabled={processingId === selected.id}
                  onClick={() => updateStatus(selected, "draft")}
                  className="rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300 px-5 py-3 text-sm hover:bg-amber-500/20 disabled:opacity-50"
                >
                  Снять с публикации
                </button>
              )}

              {selected.status === "draft" && (
                <button
                  disabled={processingId === selected.id}
                  onClick={() => updateStatus(selected, "published")}
                  className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold hover:bg-emerald-500 disabled:opacity-50"
                >
                  Опубликовать конференцию
                </button>
              )}

              <button
                disabled={processingId === selected.id}
                onClick={() => deleteConference(selected)}
                className="rounded-xl border border-red-500/30 text-red-400 px-5 py-3 text-sm hover:bg-red-500/10 disabled:opacity-50"
              >
                Удалить конференцию
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
