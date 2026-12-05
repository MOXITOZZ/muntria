
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "../../i18n/LanguageProvider";
import Navbar from "../../components/Navbar";
import { supabase } from "../../../lib/supabase";

type Club = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  city: string | null;
  country: string | null;
  logo_url: string | null;
  created_at: string;
};

type Membership = {
  id: string;
  status: "pending" | "approved" | "rejected";
};

const translations = {
  ru: {
    back: "Все клубы",
    loading: "Загружаем клуб...",
    notFound: "Клуб не найден",
    notFoundDescription: "Возможно, клуб не существует или ещё не опубликован.",
    location: "Местоположение",
    about: "О клубе",
    created: "Дата публикации",
    home: "На главную",
    join: "Вступить в клуб",
    joining: "Отправляем заявку...",
    pending: "Заявка на рассмотрении",
    approved: "Вы участник клуба",
    rejected: "Заявка отклонена",
    applyAgain: "Подать заявку повторно",
    login: "Войдите, чтобы вступить в клуб",
    success: "Заявка успешно отправлена!",
    error: "Не удалось отправить заявку. Попробуйте ещё раз.",
    alreadyExists: "Вы уже отправляли заявку в этот клуб.",
  },
  kz: {
    back: "Барлық клубтар",
    loading: "Клуб жүктелуде...",
    notFound: "Клуб табылмады",
    notFoundDescription: "Клуб жоқ немесе әлі жарияланбаған болуы мүмкін.",
    location: "Орналасқан жері",
    about: "Клуб туралы",
    created: "Жарияланған күні",
    home: "Басты бетке",
    join: "Клубқа қосылу",
    joining: "Өтінім жіберілуде...",
    pending: "Өтінім қаралуда",
    approved: "Сіз клуб мүшесісіз",
    rejected: "Өтінім қабылданбады",
    applyAgain: "Қайта өтінім беру",
    login: "Клубқа қосылу үшін жүйеге кіріңіз",
    success: "Өтінім сәтті жіберілді!",
    error: "Өтінімді жіберу мүмкін болмады. Қайталап көріңіз.",
    alreadyExists: "Сіз бұл клубқа өтінім жібергенсіз.",
  },
  en: {
    back: "All clubs",
    loading: "Loading club...",
    notFound: "Club not found",
    notFoundDescription: "The club may not exist or has not been published yet.",
    location: "Location",
    about: "About the club",
    created: "Publication date",
    home: "Home",
    join: "Join club",
    joining: "Sending application...",
    pending: "Application pending",
    approved: "You are a club member",
    rejected: "Application rejected",
    applyAgain: "Apply again",
    login: "Log in to join this club",
    success: "Application sent successfully!",
    error: "Could not send your application. Please try again.",
    alreadyExists: "You have already applied to this club.",
  },
};

export default function ClubDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const { language } = useLanguage();
  const t = translations[language];

  const [club, setClub] = useState<Club | null>(null);
  const [loading, setLoading] = useState(true);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [message, setMessage] = useState("");

  async function loadMembership(clubId: string) {
    const { data: authData } = await supabase.auth.getUser();
    const user = authData.user;

    setUserId(user?.id ?? null);

    if (!user) {
      setMembership(null);
      return;
    }

    const { data, error } = await supabase
      .from("club_memberships")
      .select("id, status")
      .eq("club_id", clubId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Error loading membership:", error);
      return;
    }

    setMembership(data as Membership | null);
  }

  useEffect(() => {
    async function loadClub() {
      setLoading(true);

      const { data, error } = await supabase
        .from("clubs")
        .select(
          "id, name, slug, description, city, country, logo_url, created_at"
        )
        .eq("slug", slug)
        .eq("status", "approved")
        .maybeSingle();

      if (error) {
        console.error("Error loading club:", error);
      }

      const loadedClub = data as Club | null;
      setClub(loadedClub);

      if (loadedClub) {
        await loadMembership(loadedClub.id);
      }

      setLoading(false);
    }

    if (slug) {
      loadClub();
    }
  }, [slug]);

  async function joinClub() {
    if (!club || joining) return;

    setMessage("");

    if (!userId) {
      router.push("/login");
      return;
    }

    setJoining(true);

    const { data, error } = await supabase
      .from("club_memberships")
      .insert({
        club_id: club.id,
        user_id: userId,
        status: "pending",
      })
      .select("id, status")
      .single();

    if (error) {
      console.error("Error joining club:", error);

      if (error.code === "23505") {
        setMessage(t.alreadyExists);
        await loadMembership(club.id);
      } else {
        setMessage(t.error);
      }

      setJoining(false);
      return;
    }

    setMembership(data as Membership);
    setMessage(t.success);
    setJoining(false);
  }

  async function applyAgain() {
    if (!club || !membership || membership.status !== "rejected") return;

    setJoining(true);
    setMessage("");

    const { data, error } = await supabase
      .from("club_memberships")
      .update({
        status: "pending",
        requested_at: new Date().toISOString(),
        reviewed_at: null,
        reviewed_by: null,
      })
      .eq("id", membership.id)
      .select("id, status")
      .single();

    if (error) {
      console.error("Error applying again:", error);
      setMessage(t.error);
    } else {
      setMembership(data as Membership);
      setMessage(t.success);
    }

    setJoining(false);
  }

  function renderMembershipAction() {
    if (!userId) {
      return (
        <button
          onClick={() => router.push("/login")}
          className="rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
        >
          {t.login}
        </button>
      );
    }

    if (!membership) {
      return (
        <button
          onClick={joinClub}
          disabled={joining}
          className="rounded-xl bg-blue-600 px-8 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {joining ? t.joining : t.join}
        </button>
      );
    }

    if (membership.status === "pending") {
      return (
        <div className="rounded-xl border border-yellow-400/20 bg-yellow-400/10 px-6 py-3 font-semibold text-yellow-300">
          ⏳ {t.pending}
        </div>
      );
    }

    if (membership.status === "approved") {
      return (
        <div className="rounded-xl border border-green-400/20 bg-green-400/10 px-6 py-3 font-semibold text-green-300">
          ✓ {t.approved}
        </div>
      );
    }

    return (
      <button
        onClick={applyAgain}
        disabled={joining}
        className="rounded-xl bg-blue-600 px-8 py-3 font-semibold transition hover:bg-blue-500 disabled:opacity-50"
      >
        {joining ? t.joining : t.applyAgain}
      </button>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-5xl px-6 py-12">
        <Link
          href="/clubs"
          className="text-sm text-gray-400 transition hover:text-blue-400"
        >
          ← {t.back}
        </Link>

        {loading ? (
          <div className="py-32 text-center text-gray-400">
            {t.loading}
          </div>
        ) : !club ? (
          <div className="py-32 text-center">
            <div className="mb-6 text-6xl">🌐</div>
            <h1 className="text-3xl font-bold">{t.notFound}</h1>
            <p className="mt-4 text-gray-400">
              {t.notFoundDescription}
            </p>
            <Link
              href="/clubs"
              className="mt-8 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
            >
              {t.back}
            </Link>
          </div>
        ) : (
          <div className="mt-10">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#101a2b]">
              <div className="h-2 bg-gradient-to-r from-blue-600 via-cyan-500 to-purple-500" />

              <div className="p-8 md:p-12">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                  {club.logo_url ? (
                    <img
                      src={club.logo_url}
                      alt={club.name}
                      className="h-28 w-28 rounded-3xl bg-white/5 object-cover"
                    />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-cyan-500 text-3xl font-black">
                      {club.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}

                  <div>
                    <span className="rounded-full border border-green-400/20 bg-green-400/10 px-3 py-1 text-xs font-semibold text-green-300">
                      MUN CLUB
                    </span>

                    <h1 className="mt-4 text-3xl font-black md:text-5xl">
                      {club.name}
                    </h1>

                    <p className="mt-3 text-gray-400">
                      {[club.city, club.country].filter(Boolean).join(", ") ||
                        t.location + ": —"}
                    </p>
                  </div>
                </div>

                <div className="my-10 border-t border-white/10" />

                <div>
                  <h2 className="text-2xl font-bold">{t.about}</h2>

                  <p className="mt-5 whitespace-pre-wrap text-base leading-8 text-gray-300">
                    {club.description || "—"}
                  </p>
                </div>

                <div className="mt-10 rounded-2xl border border-white/10 bg-[#080d18] p-6">
                  <p className="text-sm text-gray-500">{t.created}</p>
                  <p className="mt-2 font-semibold">
                    {new Date(club.created_at).toLocaleDateString(
                      language === "ru"
                        ? "ru-RU"
                        : language === "kz"
                        ? "kk-KZ"
                        : "en-US"
                    )}
                  </p>
                </div>

                <div className="mt-8 border-t border-white/10 pt-8">
                  {renderMembershipAction()}

                  {message && (
                    <p className="mt-4 text-sm text-gray-300">
                      {message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <Link
              href="/clubs"
              className="mt-8 inline-flex text-sm text-blue-400 transition hover:text-blue-300"
            >
              ← {t.back}
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
