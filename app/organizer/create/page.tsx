
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import Navbar from "../../components/Navbar";

export default function CreateConferencePage() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("Kazakhstan");
  const [venue, setVenue] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [deadline, setDeadline] = useState("");
  const [language, setLanguage] = useState("en");
  const [format, setFormat] = useState("offline");

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        const { data: admin, error: adminError } = await supabase
          .from("platform_roles")
          .select("role")
          .eq("user_id", user.id)
          .eq("role", "platform_admin")
          .limit(1)
          .maybeSingle();

        if (adminError) throw adminError;

        const { data: organizer, error: organizerError } =
          await supabase
            .from("approved_organizers")
            .select("user_id")
            .eq("user_id", user.id)
            .limit(1)
            .maybeSingle();

        if (organizerError) throw organizerError;

        if (!active) return;

        setAuthorized(!!admin || !!organizer);
        setChecking(false);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Не удалось проверить права доступа."
        );
        setChecking(false);
      }
    }

    checkAccess();

    return () => {
      active = false;
    };
  }, [router]);

  function makeSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "");
  }

  async function generateUniqueSlug(value: string) {
    const baseSlug = makeSlug(value) || "conference";
    let slug = baseSlug;
    let counter = 2;

    while (true) {
      const { data, error } = await supabase
        .from("conferences")
        .select("id")
        .eq("slug", slug)
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (!data) return slug;

      slug = `${baseSlug}-${counter}`;
      counter++;

      if (counter > 1000) {
        throw new Error("Не удалось создать уникальную ссылку.");
      }
    }
  }

  async function saveConference(status: "draft" | "pending") {
    setError("");

    if (!name.trim()) {
      setError("Введи название конференции.");
      return;
    }

    if (status === "pending") {
      if (!description.trim()) {
        setError("Добавь описание конференции.");
        return;
      }

      if (!city.trim() || !country.trim()) {
        setError("Укажи город и страну.");
        return;
      }

      if (!startDate || !endDate) {
        setError("Укажи даты начала и окончания.");
        return;
      }

      if (endDate < startDate) {
        setError("Дата окончания не может быть раньше даты начала.");
        return;
      }

      if (deadline && deadline > startDate) {
        setError("Дедлайн регистрации не может быть позже даты начала.");
        return;
      }
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Необходимо войти в аккаунт.");
      }

      const { data: admin, error: adminError } = await supabase
        .from("platform_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "platform_admin")
        .limit(1)
        .maybeSingle();

      if (adminError) throw adminError;

      const { data: organizer, error: organizerError } =
        await supabase
          .from("approved_organizers")
          .select("user_id")
          .eq("user_id", user.id)
          .limit(1)
          .maybeSingle();

      if (organizerError) throw organizerError;

      if (!admin && !organizer) {
        throw new Error(
          "У тебя больше нет прав организатора конференций."
        );
      }

      const slug = await generateUniqueSlug(name);

      const { error: insertError } = await supabase
        .from("conferences")
        .insert({
          id: crypto.randomUUID(),
          name: name.trim(),
          slug,
          description: description.trim() || null,
          city: city.trim() || null,
          country: country.trim() || null,
          venue: venue.trim() || null,
          start_date: startDate || null,
          end_date: endDate || null,
          registration_deadline: deadline || null,
          language,
          format,
          status,
          organizer_id: user.id,
          created_at: new Date().toISOString(),
        });

      if (insertError) {
        console.error("SUPABASE INSERT ERROR:", insertError);

        throw new Error(
          `Код: ${insertError.code || "нет"} | ` +
          `Сообщение: ${insertError.message} | ` +
          `Детали: ${insertError.details || "нет"} | ` +
          `Подсказка: ${insertError.hint || "нет"}`
        );
      }

      router.push("/organizer");
      router.refresh();
    } catch (err) {
      console.error("CONFERENCE SAVE ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Не удалось сохранить конференцию."
      );

      setSaving(false);
    }
  }

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d18] text-white">
        Проверка доступа...
      </main>
    );
  }

  if (!authorized) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-3xl px-6 py-16 text-white">
          <h1 className="text-2xl font-bold">Нет доступа</h1>

          <p className="mt-3 text-gray-400">
            Для создания конференции необходимо получить
            одобрение администрации MUNTRIA.
          </p>

          {error && (
            <p className="mt-4 text-red-400">{error}</p>
          )}

          <Link
            href="/organizer"
            className="mt-6 inline-block rounded-xl bg-blue-600 px-5 py-3 font-semibold"
          >
            Вернуться в кабинет
          </Link>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 py-10 text-white">
        <Link
          href="/organizer"
          className="text-sm text-gray-400 transition hover:text-white"
        >
          ← Назад в кабинет
        </Link>

        <p className="mt-8 text-sm uppercase tracking-[0.2em] text-blue-400">
          MUNTRIA CONFERENCE CENTER
        </p>

        <h1 className="mt-3 text-3xl font-bold">
          Создать конференцию
        </h1>

        <p className="mt-3 text-gray-400">
          Заполни информацию о своей конференции.
          Перед публикацией она пройдёт проверку администрации MUNTRIA.
        </p>

        <div className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Название конференции *
            </label>

            <input
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] p-3 outline-none transition focus:border-blue-500"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например, Pavlodar MUN 2027"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Описание (включите номер телефона для связи, Instagram, WhatsApp) *
            </label>

            <textarea
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] p-3 outline-none transition focus:border-blue-500"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Расскажи о своей конференции..."
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Город *
              </label>

              <input
                className="w-full rounded-xl border border-white/10 bg-white/[0.05] p-3 outline-none focus:border-blue-500"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Pavlodar"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Страна *
              </label>

              <input
                className="w-full rounded-xl border border-white/10 bg-white/[0.05] p-3 outline-none focus:border-blue-500"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Kazakhstan"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Место проведения
            </label>

            <input
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] p-3 outline-none focus:border-blue-500"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Школа, университет или адрес"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Дата начала *
              </label>

              <input
                type="date"
                className="w-full rounded-xl border border-white/10 bg-white/[0.05] p-3 outline-none focus:border-blue-500"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Дата окончания *
              </label>

              <input
                type="date"
                className="w-full rounded-xl border border-white/10 bg-white/[0.05] p-3 outline-none focus:border-blue-500"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Дедлайн регистрации
            </label>

            <input
              type="date"
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] p-3 outline-none focus:border-blue-500"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Язык конференции
              </label>

              <select
                className="w-full rounded-xl border border-white/10 bg-[#111827] p-3 outline-none focus:border-blue-500"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="kk">Қазақша</option>
                <option value="ru">Русский</option>
                <option value="en">English</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Формат
              </label>

              <select
                className="w-full rounded-xl border border-white/10 bg-[#111827] p-3 outline-none focus:border-blue-500"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
              >
                <option value="offline">Оффлайн</option>
                <option value="online">Онлайн</option>
                <option value="hybrid">Гибридный</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300 break-words">
            {error}
          </div>
        )}

        <div className="mt-8 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
          <p className="font-semibold text-blue-300">
            Как работает модерация?
          </p>

          <p className="mt-2 text-sm leading-6 text-gray-400">
            Черновик доступен только тебе. После отправки на
            модерацию администрация проверит информацию и
            примет решение о публикации конференции.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            disabled={saving}
            onClick={() => saveConference("draft")}
            className="rounded-xl border border-white/15 px-6 py-3 font-semibold transition hover:bg-white/[0.06] disabled:opacity-50"
          >
            {saving ? "Сохранение..." : "Сохранить черновик"}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveConference("pending")}
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500 disabled:opacity-50"
          >
            {saving ? "Отправка..." : "Отправить на модерацию →"}
          </button>
        </div>
      </main>
    </>
  );
}
