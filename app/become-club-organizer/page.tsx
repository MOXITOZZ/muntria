
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import Navbar from "../components/Navbar";

type Application = {
  id: string;
  status: "pending" | "approved" | "rejected";
  moderator_comment: string | null;
  created_at: string;
};

export default function BecomeClubOrganizerPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [application, setApplication] = useState<Application | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    club_name: "",
    city: "",
    country: "",
    experience: "",
    motivation: "",
    activity_plan: "",
  });

  useEffect(() => {
    async function loadPage() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      setUserId(user.id);

      const { data, error: applicationError } = await supabase
        .from("club_organizer_applications")
        .select("id, status, moderator_comment, created_at")
        .eq("user_id", user.id)
        .maybeSingle();

      if (applicationError) {
        setError(applicationError.message);
      } else if (data) {
        setApplication(data as Application);
      }

      setLoading(false);
    }

    loadPage();
  }, [router]);

  function updateField(
    field: keyof typeof form,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function submitApplication(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!userId) {
      setError("Не удалось определить пользователя. Войди в аккаунт заново.");
      return;
    }

    setError("");
    setSuccess("");

    const cleanedForm = {
      club_name: form.club_name.trim(),
      city: form.city.trim(),
      country: form.country.trim(),
      experience: form.experience.trim(),
      motivation: form.motivation.trim(),
      activity_plan: form.activity_plan.trim(),
    };

    if (
      !cleanedForm.club_name ||
      !cleanedForm.city ||
      !cleanedForm.country ||
      !cleanedForm.experience ||
      !cleanedForm.motivation ||
      !cleanedForm.activity_plan
    ) {
      setError("Заполни все поля перед отправкой.");
      return;
    }

    if (
      cleanedForm.motivation.length < 30 ||
      cleanedForm.activity_plan.length < 30
    ) {
      setError(
        "Расскажи подробнее: мотивация и план деятельности должны содержать минимум 30 символов."
      );
      return;
    }

    setSubmitting(true);

    const { data, error: submitError } = await supabase
      .from("club_organizer_applications")
      .insert({
        user_id: userId,
        ...cleanedForm,
        status: "pending",
      })
      .select("id, status, moderator_comment, created_at")
      .single();

    if (submitError) {
      if (submitError.code === "23505") {
        setError("Ты уже отправлял заявку на создание клуба.");
      } else {
        setError(submitError.message);
      }

      setSubmitting(false);
      return;
    }

    setApplication(data as Application);
    setSuccess("Заявка успешно отправлена на рассмотрение!");
    setSubmitting(false);
  }

  const statusInfo = {
    pending: {
      title: "Заявка рассматривается",
      description:
        "Модераторы MUNTRIA получили твою заявку. Дождись решения — пока создавать клуб нельзя.",
      style: "border-amber-500/30 bg-amber-500/10 text-amber-300",
      icon: "⏳",
    },
    approved: {
      title: "Заявка одобрена!",
      description:
        "Поздравляем! Теперь ты можешь создать собственный MUN-клуб.",
      style: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
      icon: "✓",
    },
    rejected: {
      title: "Заявка отклонена",
      description:
        "К сожалению, модераторы не одобрили твою заявку.",
      style: "border-red-500/30 bg-red-500/10 text-red-300",
      icon: "✕",
    },
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d18] text-white">
        Загружаем страницу...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-3xl px-6 py-12">
        <Link
          href="/"
          className="text-sm text-gray-400 transition hover:text-white"
        >
          ← На главную
        </Link>

        <div className="mt-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
            MUNTRIA CLUB PROGRAM
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Стань организатором MUN-клуба
          </h1>

          <p className="mt-4 leading-7 text-gray-400">
            Хочешь создать собственное MUN-сообщество?
            Расскажи нам о своей идее. Модераторы рассмотрят
            заявку и предоставят возможность создать клуб
            после одобрения.
          </p>
        </div>

        {error && (
          <div className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-8 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            {success}
          </div>
        )}

        {application ? (
          <div className="mt-10">
            <div
              className={`rounded-2xl border p-6 ${statusInfo[application.status].style}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">
                  {statusInfo[application.status].icon}
                </span>

                <h2 className="text-xl font-bold">
                  {statusInfo[application.status].title}
                </h2>
              </div>

              <p className="mt-3 leading-7 opacity-90">
                {statusInfo[application.status].description}
              </p>

              <p className="mt-4 text-sm opacity-70">
                Отправлена:{" "}
                {new Date(application.created_at).toLocaleDateString("ru-RU")}
              </p>

              {application.moderator_comment && (
                <div className="mt-5 rounded-xl border border-white/10 bg-black/10 p-4">
                  <p className="text-sm font-semibold">
                    Комментарий модератора
                  </p>

                  <p className="mt-2 text-sm leading-6">
                    {application.moderator_comment}
                  </p>
                </div>
              )}

              {application.status === "approved" && (
                <Link
                  href="/clubs/create"
                  className="mt-6 inline-flex rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-500"
                >
                  Создать MUN-клуб →
                </Link>
              )}

              <Link
                href="/profile"
                className="mt-5 block text-sm text-gray-300 underline underline-offset-4 hover:text-white"
              >
                Перейти в профиль
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={submitApplication}
            className="mt-10 space-y-6"
          >
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <h2 className="text-xl font-bold">
                Информация о будущем клубе
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                Расскажи, какой клуб ты планируешь создать.
              </p>

              <div className="mt-7 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Название клуба
                  </label>

                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={form.club_name}
                    onChange={(e) =>
                      updateField("club_name", e.target.value)
                    }
                    placeholder="Например, Pavlodar MUN Club"
                    className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-3 outline-none transition placeholder:text-gray-600 focus:border-blue-500"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Город
                    </label>

                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={form.city}
                      onChange={(e) =>
                        updateField("city", e.target.value)
                      }
                      placeholder="Павлодар"
                      className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-3 outline-none transition placeholder:text-gray-600 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Страна
                    </label>

                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={form.country}
                      onChange={(e) =>
                        updateField("country", e.target.value)
                      }
                      placeholder="Казахстан"
                      className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-3 outline-none transition placeholder:text-gray-600 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <h2 className="text-xl font-bold">
                Информация об организаторе
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                Нам важно понять твой опыт и цели.
              </p>

              <div className="mt-7 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Опыт в MUN и дебатах
                  </label>

                  <textarea
                    required
                    rows={4}
                    maxLength={2000}
                    value={form.experience}
                    onChange={(e) =>
                      updateField("experience", e.target.value)
                    }
                    placeholder="Участвовал ли ты в MUN-конференциях? Есть ли опыт организации мероприятий или дебатов?"
                    className="w-full resize-y rounded-xl border border-white/10 bg-[#101827] px-4 py-3 outline-none transition placeholder:text-gray-600 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Почему ты хочешь создать MUN-клуб?
                  </label>

                  <textarea
                    required
                    rows={4}
                    maxLength={2000}
                    value={form.motivation}
                    onChange={(e) =>
                      updateField("motivation", e.target.value)
                    }
                    placeholder="Расскажи о своей мотивации и о том, какую проблему или потребность решит твой клуб."
                    className="w-full resize-y rounded-xl border border-white/10 bg-[#101827] px-4 py-3 outline-none transition placeholder:text-gray-600 focus:border-blue-500"
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    Минимум 30 символов.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    План деятельности клуба
                  </label>

                  <textarea
                    required
                    rows={5}
                    maxLength={3000}
                    value={form.activity_plan}
                    onChange={(e) =>
                      updateField("activity_plan", e.target.value)
                    }
                    placeholder="Какие мероприятия, тренировки, встречи и внутренние конференции ты планируешь проводить?"
                    className="w-full resize-y rounded-xl border border-white/10 bg-[#101827] px-4 py-3 outline-none transition placeholder:text-gray-600 focus:border-blue-500"
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    Минимум 30 символов.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-blue-500/20 bg-blue-500/[0.06] p-5">
              <p className="text-sm leading-6 text-gray-300">
                <strong className="text-blue-300">
                  Обрати внимание:
                </strong>{" "}
                отправка заявки ещё не означает автоматического
                одобрения. После проверки модератора ты получишь
                возможность создать клуб. Сам клуб также будет
                проходить отдельную модерацию.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-blue-600 px-6 py-4 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Отправляем заявку..."
                : "Отправить заявку на рассмотрение →"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
