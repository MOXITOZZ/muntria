
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type Application = {
  id: string;
  user_id: string;
  organization: string;
  experience: string;
  motivation: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

type Organizer = {
  user_id: string;
  first_name: string | null;
  last_name: string | null;
  username: string | null;
  organization: string | null;
  approved_at: string;
};

export default function OrganizersPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [organizers, setOrganizers] = useState<Organizer[]>([]);
  const [processing, setProcessing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadApplications = useCallback(async () => {
    const { data, error } = await supabase
      .from("organizer_applications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      return;
    }

    setApplications((data || []) as Application[]);
  }, []);

  const loadOrganizers = useCallback(async () => {
    const { data, error } = await supabase.rpc("get_approved_organizers");

    if (error) {
      setError(error.message);
      return;
    }

    setOrganizers((data || []) as Organizer[]);
  }, []);

  const refreshData = useCallback(async () => {
    await Promise.all([loadApplications(), loadOrganizers()]);
  }, [loadApplications, loadOrganizers]);

  useEffect(() => {
    async function initialize() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: role, error: roleError } = await supabase
        .from("platform_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (roleError || role?.role !== "platform_admin") {
        setLoading(false);
        return;
      }

      setIsAdmin(true);
      await refreshData();
      setLoading(false);
    }

    initialize();
  }, [router, refreshData]);

  async function reviewApplication(
    applicationId: string,
    decision: "approved" | "rejected"
  ) {
    const action = decision === "approved" ? "одобрить" : "отклонить";

    if (!window.confirm(`Ты действительно хочешь ${action} эту заявку?`)) {
      return;
    }

    setProcessing(applicationId);
    setError("");
    setSuccess("");

    const { error } = await supabase.rpc("review_organizer_application", {
      application_id: applicationId,
      decision,
    });

    if (error) {
      setError(error.message);
    } else {
      setSuccess(
        decision === "approved"
          ? "Заявка одобрена. Пользователь получил права организатора."
          : "Заявка отклонена."
      );

      await refreshData();
    }

    setProcessing(null);
  }

  async function changePermission(userId: string, allow: boolean) {
    const action = allow ? "вернуть" : "отозвать";

    if (
      !window.confirm(
        `Ты действительно хочешь ${action} право создавать конференции у этого пользователя?`
      )
    ) {
      return;
    }

    setProcessing(userId);
    setError("");
    setSuccess("");

    const { error } = await supabase.rpc("set_organizer_permission", {
      target_user_id: userId,
      allow_permission: allow,
    });

    if (error) {
      setError(error.message);
    } else {
      setSuccess(
        allow
          ? "Права организатора восстановлены."
          : "Права организатора отозваны. Аккаунт и конференции сохранены."
      );

      await refreshData();
    }

    setProcessing(null);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#090d18] text-white flex items-center justify-center">
        Загрузка...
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

  const pending = applications.filter((item) => item.status === "pending");
  const reviewed = applications.filter((item) => item.status !== "pending");

  return (
    <main className="min-h-screen bg-[#090d18] text-white">
      <header className="border-b border-white/10 px-6 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-widest">
            MUNTRIA
          </Link>
          <Link href="/admin" className="text-sm text-gray-400 hover:text-white">
            ← Dashboard
          </Link>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-10">
        <p className="text-sm text-blue-400 mb-2">ADMINISTRATION / ORGANIZERS</p>
        <h1 className="text-3xl font-bold">Управление организаторами</h1>
        <p className="text-gray-400 mt-2">
          Проверяй заявки и управляй разрешениями на создание конференций.
        </p>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300 text-sm">
            {success}
          </div>
        )}

        {/* ACTIVE ORGANIZERS */}
        <div className="mt-10">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
            <div>
              <h2 className="text-xl font-semibold">
                Действующие организаторы ({organizers.length})
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Здесь можно отозвать или вернуть право создавать конференции.
              </p>
            </div>

            <button
              onClick={refreshData}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/5"
            >
              Обновить список
            </button>
          </div>

          {organizers.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#111827] p-8 text-center text-gray-400">
              Одобренных организаторов пока нет.
            </div>
          ) : (
            <div className="space-y-3">
              {organizers.map((organizer) => {
                const fullName = [
                  organizer.first_name,
                  organizer.last_name,
                ].filter(Boolean).join(" ");

                return (
                  <article
                    key={organizer.user_id}
                    className="rounded-xl border border-white/10 bg-[#111827] p-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <h3 className="font-semibold text-lg">
                        {fullName || organizer.username || "Без имени"}
                      </h3>
                      {organizer.username && (
                        <p className="text-sm text-blue-300">
                          @{organizer.username}
                        </p>
                      )}
                      <p className="text-sm text-gray-400 mt-1">
                        {organizer.organization || "Организация не указана"}
                      </p>
                      <p className="text-xs text-gray-500 mt-2 break-all">
                        ID: {organizer.user_id}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Одобрен:{" "}
                        {new Date(organizer.approved_at).toLocaleDateString("ru-RU")}
                      </p>
                    </div>

                    <button
                      onClick={() => changePermission(organizer.user_id, false)}
                      disabled={processing === organizer.user_id}
                      className="rounded-lg bg-red-600/80 hover:bg-red-500 disabled:opacity-50 px-5 py-2.5 text-sm font-medium"
                    >
                      {processing === organizer.user_id
                        ? "Обработка..."
                        : "Отозвать права"}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* PENDING APPLICATIONS */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold mb-5">
            Новые заявки ({pending.length})
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
              <p className="text-gray-400 text-sm">Ожидают проверки</p>
              <p className="text-3xl font-bold text-amber-400 mt-2">
                {pending.length}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
              <p className="text-gray-400 text-sm">Всего рассмотрено</p>
              <p className="text-3xl font-bold text-blue-400 mt-2">
                {reviewed.length}
              </p>
            </div>
          </div>

          {pending.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#111827] p-10 text-center">
              <p className="text-3xl mb-3">📭</p>
              <p className="text-gray-300 font-medium">Новых заявок пока нет</p>
              <p className="text-gray-500 text-sm mt-2">
                Когда пользователи подадут заявки, они появятся здесь.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {pending.map((application) => (
                <article
                  key={application.id}
                  className="rounded-2xl border border-white/10 bg-[#111827] p-6"
                >
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-semibold">
                        {application.organization}
                      </h3>
                      <p className="text-xs text-gray-500 mt-2 break-all">
                        ID: {application.user_id}
                      </p>
                    </div>
                    <span className="h-fit rounded-full bg-amber-400/10 text-amber-400 px-3 py-1 text-xs">
                      Ожидает проверки
                    </span>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Опыт</p>
                      <p className="text-gray-200 whitespace-pre-wrap">
                        {application.experience}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Мотивация</p>
                      <p className="text-gray-200 whitespace-pre-wrap">
                        {application.motivation}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 mt-5">
                    Подана: {new Date(application.created_at).toLocaleString("ru-RU")}
                  </p>

                  <div className="flex flex-wrap gap-3 mt-6">
                    <button
                      onClick={() => reviewApplication(application.id, "approved")}
                      disabled={processing === application.id}
                      className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-5 py-2.5 text-sm font-medium"
                    >
                      {processing === application.id ? "Обработка..." : "Одобрить"}
                    </button>

                    <button
                      onClick={() => reviewApplication(application.id, "rejected")}
                      disabled={processing === application.id}
                      className="rounded-lg bg-red-600/80 hover:bg-red-500 disabled:opacity-50 px-5 py-2.5 text-sm font-medium"
                    >
                      Отклонить
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* REVIEW HISTORY */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold mb-5">
            История рассмотрения ({reviewed.length})
          </h2>

          {reviewed.length === 0 ? (
            <p className="text-gray-500 text-sm">
              Рассмотренных заявок пока нет.
            </p>
          ) : (
            <div className="space-y-3">
              {reviewed.map((application) => (
                <div
                  key={application.id}
                  className="rounded-xl border border-white/10 bg-[#111827] p-5 flex flex-wrap justify-between gap-3"
                >
                  <div>
                    <p className="font-medium">{application.organization}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(application.created_at).toLocaleDateString("ru-RU")}
                    </p>
                  </div>
                  <span className={`text-sm ${
                    application.status === "approved"
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}>
                    {application.status === "approved" ? "Одобрена" : "Отклонена"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
