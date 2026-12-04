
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
    async function checkAccess() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data, error } = await supabase
        .from("approved_organizers")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        setError(error.message);
        setChecking(false);
        return;
      }

      setAuthorized(!!data);
      setChecking(false);
    }

    checkAccess();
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

  async function saveConference(status: "draft" | "published") {
    setError("");

    if (status === "published") {
      if (!name.trim()) {
        setError("Введи название конференции.");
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

      if (!permission) {
        throw new Error("У тебя больше нет прав организатора.");
      }

      const baseSlug = makeSlug(name) || "conference";
      let slug = baseSlug;

      if (status === "draft" && !name.trim()) {
        slug = `draft-${crypto.randomUUID()}`;
      } else {
        let counter = 2;

        while (true) {
          const { data: existing, error: slugError } = await supabase
            .from("conferences")
            .select("id")
            .eq("slug", slug)
            .maybeSingle();

          if (slugError) throw slugError;
          if (!existing) break;

          slug = `${baseSlug}-${counter}`;
          counter++;
        }
      }

      const { error: insertError } = await supabase
        .from("conferences")
        .insert({
          id: crypto.randomUUID(),
          name: name.trim() || "Без названия",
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

      if (insertError) throw insertError;

      router.push("/organizer/drafts");
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось сохранить конференцию."
      );
      setSaving(false);
    }
  }

  if (checking) {
    return <main className="p-10">Проверка доступа...</main>;
  }

  if (!authorized) {
    return (
      <main className="p-10">
        <p>У тебя нет прав организатора.</p>
        <Link href="/organizer">Вернуться в кабинет</Link>
      </main>
    );
  }

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/organizer" className="text-sm text-gray-500">
          ← Назад в кабинет
        </Link>

        <h1 className="mt-5 text-3xl font-bold">
          Создать конференцию
        </h1>

        <p className="mt-2 text-gray-500">
          Можешь заполнить информацию сейчас или сохранить черновик
          и вернуться к нему позже.
        </p>

        <div className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block">Название конференции</label>
            <input
              className="w-full rounded-lg border p-3"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например, Pavlodar MUN 2027"
            />
          </div>

          <div>
            <label className="mb-2 block">Описание</label>
            <textarea
              className="w-full rounded-lg border p-3"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Расскажи о своей конференции..."
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block">Город</label>
              <input
                className="w-full rounded-lg border p-3"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-2 block">Страна</label>
              <input
                className="w-full rounded-lg border p-3"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block">Место проведения</label>
            <input
              className="w-full rounded-lg border p-3"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Школа, университет или адрес"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block">Дата начала</label>
              <input
                type="date"
                className="w-full rounded-lg border p-3"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-2 block">Дата окончания</label>
              <input
                type="date"
                className="w-full rounded-lg border p-3"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block">Дедлайн регистрации</label>
            <input
              type="date"
              className="w-full rounded-lg border p-3"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block">Язык конференции</label>
              <select
                className="w-full rounded-lg border p-3"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="kk">Қазақша</option>
                <option value="ru">Русский</option>
                <option value="en">English</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block">Формат</label>
              <select
                className="w-full rounded-lg border p-3"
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
          <p className="mt-5 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => saveConference("draft")}
            className="rounded-lg border px-6 py-3 font-medium disabled:opacity-50"
          >
            {saving ? "Сохранение..." : "Сохранить черновик"}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveConference("published")}
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white disabled:opacity-50"
          >
            {saving ? "Сохранение..." : "Опубликовать"}
          </button>
        </div>
      </main>
    </>
  );
}

