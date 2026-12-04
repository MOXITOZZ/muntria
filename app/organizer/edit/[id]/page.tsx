
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "../../../../lib/supabase";
import Navbar from "../../../components/Navbar";

type Conference = {
  id: string;
  name: string;
  description: string | null;
  city: string | null;
  country: string | null;
  venue: string | null;
  start_date: string | null;
  end_date: string | null;
  registration_deadline: string | null;
  language: string;
  format: string;
  status: string;
};

export default function EditConferencePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [conference, setConference] = useState<Conference | null>(null);

  useEffect(() => {
    async function loadConference() {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data: permission, error: permissionError } = await supabase
        .from("approved_organizers")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (permissionError || !permission) {
        setError(permissionError?.message || "Нет прав организатора.");
        setLoading(false);
        return;
      }

      setAuthorized(true);

      const { data, error: queryError } = await supabase
        .from("conferences")
        .select("*")
        .eq("id", id)
        .eq("organizer_id", user.id)
        .maybeSingle();

      if (queryError || !data) {
        setError(queryError?.message || "Конференция не найдена.");
      } else {
        setConference(data);
      }

      setLoading(false);
    }

    loadConference();
  }, [id, router]);

  function updateField(field: keyof Conference, value: string) {
    setConference((current) =>
      current ? { ...current, [field]: value } : current
    );
  }

  async function save(status: "draft" | "published") {
    if (!conference) return;

    setError("");

    if (!conference.name.trim()) {
      setError("Введи название конференции.");
      return;
    }

    if (status === "published") {
      if (!conference.start_date || !conference.end_date) {
        setError("Укажи даты начала и окончания.");
        return;
      }

      if (conference.end_date < conference.start_date) {
        setError("Дата окончания не может быть раньше даты начала.");
        return;
      }

      if (
        conference.registration_deadline &&
        conference.registration_deadline > conference.start_date
      ) {
        setError("Дедлайн регистрации не может быть позже даты начала.");
        return;
      }
    }

    setSaving(true);

    try {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Необходимо войти в аккаунт.");
      }

      const { data: permission, error: permissionError } = await supabase
        .from("approved_organizers")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (permissionError) throw permissionError;
      if (!permission) throw new Error("Нет прав организатора.");

      const { error: updateError } = await supabase
        .from("conferences")
        .update({
          name: conference.name.trim(),
          description: conference.description || null,
          city: conference.city || null,
          country: conference.country || null,
          venue: conference.venue || null,
          start_date: conference.start_date || null,
          end_date: conference.end_date || null,
          registration_deadline: conference.registration_deadline || null,
          language: conference.language,
          format: conference.format,
          status,
        })
        .eq("id", conference.id)
        .eq("organizer_id", user.id);

      if (updateError) throw updateError;

      router.push(status === "draft" ? "/organizer/drafts" : "/organizer");
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось сохранить изменения."
      );
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080d18] text-white flex items-center justify-center">
        Загружаем конференцию...
      </main>
    );
  }

  if (error && !conference) {
    return (
      <main className="min-h-screen bg-[#080d18] text-white">
        <Navbar />
        <section className="mx-auto max-w-3xl px-6 py-12">
          <p className="text-red-400">{error}</p>
          <Link
            href="/organizer/drafts"
            className="mt-6 inline-block text-blue-400 hover:text-blue-300"
          >
            ← Назад к черновикам
          </Link>
        </section>
      </main>
    );
  }

  if (!authorized || !conference) return null;

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-4xl px-6 py-12">
        <Link
          href="/organizer/drafts"
          className="text-sm text-gray-400 transition hover:text-white"
        >
          ← Назад к черновикам
        </Link>

        <div className="mt-6">
          <p className="text-sm uppercase tracking-[0.2em] text-blue-400">
            MUNTRIA ORGANIZER CENTER
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Редактирование конференции
          </h1>
          <p className="mt-3 text-gray-400">
            Все изменения сохраняются в твоей конференции.
          </p>
        </div>

        <div className="mt-10 space-y-6 rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Название конференции
            </label>
            <input
              className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none transition focus:border-blue-500"
              value={conference.name}
              onChange={(e) => updateField("name", e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Описание
            </label>
            <textarea
              className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none transition focus:border-blue-500"
              rows={5}
              value={conference.description || ""}
              onChange={(e) => updateField("description", e.target.value)}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Город
              </label>
              <input
                className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-blue-500"
                value={conference.city || ""}
                onChange={(e) => updateField("city", e.target.value)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Страна
              </label>
              <input
                className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-blue-500"
                value={conference.country || ""}
                onChange={(e) => updateField("country", e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Место проведения
            </label>
            <input
              className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-blue-500"
              value={conference.venue || ""}
              onChange={(e) => updateField("venue", e.target.value)}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Дата начала
              </label>
              <input
                type="date"
                className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-blue-500"
                value={conference.start_date || ""}
                onChange={(e) => updateField("start_date", e.target.value)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Дата окончания
              </label>
              <input
                type="date"
                className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-blue-500"
                value={conference.end_date || ""}
                onChange={(e) => updateField("end_date", e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Дедлайн регистрации
            </label>
            <input
              type="date"
              className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-blue-500"
              value={conference.registration_deadline || ""}
              onChange={(e) =>
                updateField("registration_deadline", e.target.value)
              }
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Язык конференции
              </label>
              <select
                className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-blue-500"
                value={conference.language}
                onChange={(e) => updateField("language", e.target.value)}
              >
                <option value="kk">Қазақша</option>
                <option value="ru">Русский</option>
                <option value="en">English</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Формат
              </label>
              <select
                className="w-full rounded-xl border border-white/10 bg-[#080d18] p-3 text-white outline-none focus:border-blue-500"
                value={conference.format}
                onChange={(e) => updateField("format", e.target.value)}
              >
                <option value="offline">Оффлайн</option>
                <option value="online">Онлайн</option>
                <option value="hybrid">Гибридный</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-3 border-t border-white/10 pt-6">
            <button
              type="button"
              disabled={saving}
              onClick={() => save("draft")}
              className="rounded-xl border border-white/15 px-6 py-3 font-semibold transition hover:bg-white/10 disabled:opacity-50"
            >
              {saving ? "Сохранение..." : "Сохранить изменения"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => save("published")}
              className="rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500 disabled:opacity-50"
            >
              {saving ? "Сохранение..." : "Опубликовать конференцию"}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
