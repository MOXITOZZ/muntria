
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import Navbar from "../../components/Navbar";

type Club = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  city: string | null;
  country: string | null;
  logo_url: string | null;
  created_by: string;
  created_at: string;
  status: "pending" | "approved" | "rejected";
};

export default function AdminClubsPage() {
  const router = useRouter();

  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    async function initialize() {
      try {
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
          .eq("role", "platform_admin")
          .maybeSingle();

        if (roleError) throw roleError;

        if (!role) {
          setError("У вас нет доступа к этой странице.");
          setLoading(false);
          return;
        }

        setAuthorized(true);
        await loadClubs();
      } catch (err) {
        console.error(err);
        setError("Не удалось проверить права доступа.");
        setLoading(false);
      }
    }

    initialize();
  }, [router]);

  async function loadClubs() {
    const { data, error } = await supabase
      .from("clubs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setClubs((data || []) as Club[]);
      setError("");
    }

    setLoading(false);
  }

  async function updateStatus(id: string, status: Club["status"]) {
    setProcessing(id);
    setError("");

    const { error } = await supabase
      .from("clubs")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      await loadClubs();
    }

    setProcessing(null);
  }

  async function deleteClub(id: string) {
    const confirmed = window.confirm(
      "Ты действительно хочешь удалить этот клуб? Это действие нельзя отменить."
    );

    if (!confirmed) return;

    setProcessing(id);
    setError("");

    const { error } = await supabase
      .from("clubs")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      setClubs((previous) =>
        previous.filter((club) => club.id !== id)
      );
    }

    setProcessing(null);
  }

  const pendingCount = clubs.filter(
    (club) => club.status === "pending"
  ).length;

  const approvedCount = clubs.filter(
    (club) => club.status === "approved"
  ).length;

  const rejectedCount = clubs.filter(
    (club) => club.status === "rejected"
  ).length;

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-[#090d18] text-white flex items-center justify-center">
          <p className="text-gray-400">Загрузка...</p>
        </main>
      </>
    );
  }

  if (!authorized) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-[#090d18] text-white flex items-center justify-center px-5">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-3">
              Доступ запрещён
            </h1>

            <p className="text-gray-400">
              {error || "У вас нет прав администратора."}
            </p>

            <Link
              href="/"
              className="text-blue-400 mt-5 inline-block"
            >
              На главную
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#090d18] text-white px-5 py-10">
        <div className="max-w-7xl mx-auto">

          <Link
            href="/admin"
            className="text-sm text-gray-400 hover:text-white transition"
          >
            ← Назад в админ-панель
          </Link>

          <div className="mt-8 mb-10">
            <p className="text-blue-400 text-sm uppercase tracking-[0.25em] mb-3">
              MUNTRIA ADMINISTRATION
            </p>

            <h1 className="text-4xl md:text-5xl font-bold mb-3">
              Управление клубами
            </h1>

            <p className="text-gray-400">
              Проверяй заявки, управляй публикациями и модерируй клубы.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">

            <div className="bg-[#111827] border border-white/10 rounded-2xl p-5">
              <p className="text-gray-400 text-sm">
                На рассмотрении
              </p>
              <p className="text-3xl font-bold mt-2 text-yellow-400">
                {pendingCount}
              </p>
            </div>

            <div className="bg-[#111827] border border-white/10 rounded-2xl p-5">
              <p className="text-gray-400 text-sm">
                Опубликовано
              </p>
              <p className="text-3xl font-bold mt-2 text-green-400">
                {approvedCount}
              </p>
            </div>

            <div className="bg-[#111827] border border-white/10 rounded-2xl p-5">
              <p className="text-gray-400 text-sm">
                Отклонено
              </p>
              <p className="text-3xl font-bold mt-2 text-red-400">
                {rejectedCount}
              </p>
            </div>

          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl p-4 mb-6">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl font-bold">
              Все клубы ({clubs.length})
            </h2>

            <button
              onClick={loadClubs}
              className="text-sm text-blue-400 hover:text-blue-300"
            >
              Обновить список ↻
            </button>
          </div>

          {clubs.length === 0 ? (
            <div className="bg-[#111827] border border-white/10 rounded-2xl p-10 text-center">
              <p className="text-gray-400">
                Пока заявок на создание клубов нет.
              </p>
            </div>
          ) : (
            <div className="space-y-5">

              {clubs.map((club) => (
                <div
                  key={club.id}
                  className="bg-[#111827] border border-white/10 rounded-2xl p-6"
                >
                  <div className="flex flex-col md:flex-row md:items-start gap-5">

                    {club.logo_url ? (
                      <img
                        src={club.logo_url}
                        alt={club.name}
                        className="w-20 h-20 rounded-xl object-cover bg-white/5"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-[#1e293b] flex items-center justify-center text-3xl font-bold text-blue-400">
                        {club.name.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">

                      <div className="flex flex-wrap items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold">
                          {club.name}
                        </h3>

                        <span
                          className={`text-xs px-3 py-1 rounded-full ${
                            club.status === "approved"
                              ? "bg-green-500/10 text-green-400"
                              : club.status === "rejected"
                              ? "bg-red-500/10 text-red-400"
                              : "bg-yellow-500/10 text-yellow-400"
                          }`}
                        >
                          {club.status === "approved"
                            ? "Опубликован"
                            : club.status === "rejected"
                            ? "Отклонён"
                            : "На рассмотрении"}
                        </span>
                      </div>

                      <p className="text-sm text-gray-400 mb-3">
                        {club.city}, {club.country}
                      </p>

                      <p className="text-gray-300 text-sm whitespace-pre-wrap mb-4">
                        {club.description}
                      </p>

                      <div className="text-xs text-gray-500 space-y-1">
                        <p>Slug: {club.slug}</p>
                        <p>Создатель: {club.created_by}</p>
                        <p>
                          Дата подачи:{" "}
                          {new Date(club.created_at).toLocaleString("ru-RU")}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-3 mt-6">

                        {club.status === "pending" && (
                          <>
                            <button
                              onClick={() =>
                                updateStatus(club.id, "approved")
                              }
                              disabled={processing === club.id}
                              className="px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-500 disabled:opacity-50 text-sm font-semibold transition"
                            >
                              Одобрить
                            </button>

                            <button
                              onClick={() =>
                                updateStatus(club.id, "rejected")
                              }
                              disabled={processing === club.id}
                              className="px-5 py-2.5 rounded-xl bg-red-600/20 hover:bg-red-600/40 text-red-300 disabled:opacity-50 text-sm font-semibold transition"
                            >
                              Отклонить
                            </button>
                          </>
                        )}

                        {club.status === "approved" && (
                          <button
                            onClick={() =>
                              updateStatus(club.id, "pending")
                            }
                            disabled={processing === club.id}
                            className="px-5 py-2.5 rounded-xl bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-300 disabled:opacity-50 text-sm font-semibold transition"
                          >
                            Снять с публикации
                          </button>
                        )}

                        {club.status === "rejected" && (
                          <button
                            onClick={() =>
                              updateStatus(club.id, "pending")
                            }
                            disabled={processing === club.id}
                            className="px-5 py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 disabled:opacity-50 text-sm font-semibold transition"
                          >
                            Вернуть на модерацию
                          </button>
                        )}

                        <button
                          onClick={() => deleteClub(club.id)}
                          disabled={processing === club.id}
                          className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/10 disabled:opacity-50 text-sm transition"
                        >
                          Удалить
                        </button>

                      </div>

                      {processing === club.id && (
                        <p className="text-xs text-gray-500 mt-3">
                          Выполняется операция...
                        </p>
                      )}

                    </div>
                  </div>
                </div>
              ))}

            </div>
          )}

        </div>
      </main>
    </>
  );
}
