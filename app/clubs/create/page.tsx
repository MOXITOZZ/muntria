
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import Navbar from "../../components/Navbar";

export default function CreateClubPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [logoUrl, setLogoUrl] = useState("");

  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function checkAccess() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: admin, error: adminError } = await supabase.rpc(
        "is_platform_admin"
      );

      if (adminError) {
        setError(adminError.message);
        setChecking(false);
        return;
      }

      if (admin === true) {
        setChecking(false);
        return;
      }

      const { data: organizer, error: organizerError } = await supabase
        .from("approved_organizers")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (organizerError) {
        setError(organizerError.message);
        setChecking(false);
        return;
      }

      if (!organizer) {
        router.replace("/conferences");
        return;
      }

      setChecking(false);
    }

    checkAccess();
  }, [router]);

  function createSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const cleanName = name.trim();
    const slug = createSlug(cleanName);

    if (!slug) {
      setError("Название должно содержать латинские буквы или цифры.");
      return;
    }

    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { error: insertError } = await supabase.from("clubs").insert({
        name: cleanName,
        slug,
        description: description.trim(),
        city: city.trim(),
        country: country.trim(),
        logo_url: logoUrl.trim() || null,
        created_by: user.id,
        status: "pending",
      });

      if (insertError) throw insertError;

      setSuccess(true);
    } catch (err: unknown) {
      console.error(err);

      const message =
        err instanceof Error ? err.message : "Не удалось создать клуб.";

      if (message.toLowerCase().includes("duplicate")) {
        setError("Клуб с таким названием или адресом уже существует.");
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-[#080b14] text-white flex items-center justify-center">
          <p className="text-gray-400">Проверяем доступ...</p>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#080b14] text-white px-5 py-12">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/clubs"
            className="text-sm text-gray-400 hover:text-white transition"
          >
            ← Назад к клубам
          </Link>

          <div className="mt-8 mb-10">
            <p className="text-sm uppercase tracking-[0.25em] text-blue-400 mb-3">
              MUNTRIA COMMUNITY
            </p>

            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Создать клуб
            </h1>

            <p className="text-gray-400 text-lg">
              Расскажи о своём MUN-клубе и присоединись к сообществу
              дипломатии и международных отношений.
            </p>
          </div>

          {success ? (
            <div className="border border-green-500/30 bg-green-500/10 rounded-2xl p-8">
              <div className="text-3xl mb-4">✓</div>

              <h2 className="text-2xl font-bold mb-3">
                Заявка отправлена!
              </h2>

              <p className="text-gray-300 mb-6">
                Клуб отправлен на модерацию. После одобрения он появится
                в публичном каталоге MUNTRIA.
              </p>

              <Link
                href="/clubs"
                className="inline-block bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl font-semibold transition"
              >
                Вернуться к клубам
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-[#111827] border border-white/10 rounded-2xl p-6 md:p-8 space-y-6"
            >
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Название клуба *
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={100}
                  placeholder="Например, NIS Pavlodar MUN Club"
                  className="w-full bg-[#080b14] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Описание клуба *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  maxLength={2000}
                  rows={5}
                  placeholder="Расскажи о деятельности, целях и участниках клуба..."
                  className="w-full bg-[#080b14] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 resize-y"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Город *
                  </label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    placeholder="Павлодар"
                    className="w-full bg-[#080b14] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">
                    Страна *
                  </label>
                  <input
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                    placeholder="Казахстан"
                    className="w-full bg-[#080b14] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Ссылка на логотип (необязательно)
                </label>
                <input
                  type="url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://example.com/logo.png"
                  className="w-full bg-[#080b14] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl p-4 text-sm">
                  {error}
                </div>
              )}

              <div className="border-t border-white/10 pt-6">
                <p className="text-sm text-gray-400 mb-5">
                  После отправки клуб получит статус «На модерации».
                  Он станет публичным только после одобрения администрацией.
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl py-4 font-semibold transition"
                >
                  {loading ? "Отправляем..." : "Отправить на модерацию"}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
