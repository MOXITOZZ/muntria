
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function BecomeOrganizerPage() {
  const router = useRouter();

  const [organization, setOrganization] = useState("");
  const [experience, setExperience] = useState("");
  const [motivation, setMotivation] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkAuthorization() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !user) {
        router.replace("/login");
        return;
      }

      setAuthorized(true);
      setCheckingAuth(false);
    }

    checkAuthorization();

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess(false);
    setLoading(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data: approved } = await supabase
        .from("approved_organizers")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (approved) {
        setError("Ты уже являешься одобренным организатором.");
        return;
      }

      const { data: existing, error: checkError } = await supabase
        .from("organizer_applications")
        .select("id")
        .eq("user_id", user.id)
        .eq("status", "pending")
        .maybeSingle();

      if (checkError) {
        setError(checkError.message);
        return;
      }

      if (existing) {
        setError("У тебя уже есть заявка на рассмотрении.");
        return;
      }

      const { error: insertError } = await supabase
        .from("organizer_applications")
        .insert({
          user_id: user.id,
          organization: organization.trim(),
          experience: experience.trim(),
          motivation: motivation.trim(),
        });

      if (insertError) {
        setError(insertError.message);
        return;
      }

      setSuccess(true);
      setOrganization("");
      setExperience("");
      setMotivation("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Что-то пошло не так."
      );
    } finally {
      setLoading(false);
    }
  }

  if (checkingAuth) {
    return (
      <main className="min-h-screen bg-[#090d18] flex items-center justify-center text-white">
        <p className="text-gray-400">Проверяем авторизацию...</p>
      </main>
    );
  }

  if (!authorized) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#090d18] text-white">
      <header className="border-b border-white/10 px-6 py-5">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold tracking-widest">
            MUNTRIA
          </Link>

          <Link href="/" className="text-sm text-gray-400 hover:text-white">
            ← На главную
          </Link>
        </div>
      </header>

      <section className="max-w-3xl mx-auto px-6 py-12">
        <p className="text-sm text-blue-400 tracking-widest mb-3">
          MUNTRIA ORGANIZER PROGRAM
        </p>

        <h1 className="text-3xl sm:text-4xl font-bold">
          Стать организатором
        </h1>

        <p className="text-gray-400 mt-4 leading-7">
          Подай заявку, чтобы получить возможность создавать и
          управлять собственными MUN-конференциями на платформе MUNTRIA.
          Каждая заявка проходит проверку администрацией.
        </p>

        <div className="mt-8 rounded-xl border border-blue-400/20 bg-blue-400/5 p-5">
          <h2 className="font-semibold mb-2">Как это работает?</h2>
          <p className="text-sm text-gray-400 leading-6">
            Заполни форму → администрация рассмотрит заявку →
            при одобрении ты получишь доступ к созданию конференций.
          </p>
        </div>

        {success ? (
          <div className="mt-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-7">
            <div className="text-3xl mb-3">✓</div>
            <h2 className="text-xl font-bold text-emerald-400">
              Заявка отправлена!
            </h2>
            <p className="text-gray-300 mt-3 leading-6">
              Спасибо за интерес к MUNTRIA. Администрация рассмотрит
              твою заявку. Результат будет доступен после проверки.
            </p>
            <button
              onClick={() => router.push("/profile")}
              className="mt-6 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-5 py-3 text-sm font-medium"
            >
              Вернуться в профиль
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-2xl border border-white/10 bg-[#111827] p-6 sm:p-8 space-y-6"
          >
            <div>
              <label className="block text-sm font-medium mb-2">
                Организация или MUN-клуб / Школьный клуб
              </label>
              <input
                required
                maxLength={150}
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Например, Pavlodar MUN Club"
                className="w-full rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 outline-none focus:border-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Опыт организации
              </label>
              <textarea
                required
                minLength={10}
                maxLength={2000}
                rows={5}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Расскажи о своём опыте в MUN, организации мероприятий и работе с командами..."
                className="w-full rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 outline-none focus:border-blue-400 resize-y"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Почему ты хочешь стать организатором?
              </label>
              <textarea
                required
                minLength={20}
                maxLength={2000}
                rows={5}
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                placeholder="Расскажи о своих целях и о том, какие конференции планируешь создавать..."
                className="w-full rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 outline-none focus:border-blue-400 resize-y"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 py-3.5 font-semibold transition"
            >
              {loading ? "Отправка..." : "Отправить заявку"}
            </button>

            <p className="text-xs text-gray-500 text-center">
              Отправляя заявку, ты соглашаешься на её рассмотрение
              администрацией MUNTRIA.
            </p>
          </form>
        )}
      </section>
    </main>
  );
}
