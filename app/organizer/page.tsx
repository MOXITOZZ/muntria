
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import Navbar from "../components/Navbar";
import { useLanguage } from "../i18n/LanguageProvider";

type Language = "ru" | "kz" | "en";

type Conference = {
  id: string;
  name: string;
  city: string | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  format: string;
};

type Club = {
  id: string;
  name: string;
  slug: string;
  status: "pending" | "approved" | "rejected";
};

type ApplicationStatus =
  | "loading"
  | "not_applied"
  | "pending"
  | "approved"
  | "rejected";

type Tab = "conferences" | "drafts";

const translations: Record<Language, Record<string, string>> = {
  ru: {
    loading: "Проверяем заявки и доступы...",
    pageLabel: "MUNTRIA ORGANIZER CENTER",
    pageTitle: "Кабинет организатора",
    pageDescription:
      "Управляй своими ролями, заявками, конференциями и MUN-клубами в одном месте.",
    admin: "PLATFORM ADMIN",
    rolesTitle: "Мои роли и заявки",
    rolesDescription: "Каждая роль оформляется и одобряется отдельно.",

    conferenceOrganizer: "Организатор конференций",
    conferenceRoleDescription:
      "Получи возможность создавать собственные MUN-конференции и управлять ими.",
    createConference: "+ Создать конференцию",
    applicationPending:
      "Твоя заявка рассматривается администрацией MUNTRIA.",
    applicationRejected:
      "Твоя заявка была отклонена. Если ты считаешь, что это ошибка, обратись к администрации.",
    apply: "Подать заявку →",

    clubOrganizer: "Организатор клуба",
    clubRoleDescription:
      "Основывай собственный MUN-клуб, собирай участников и развивай MUN-сообщество.",
    createClub: "+ Создать MUN-клуб",
    clubApplicationPending:
      "Твоя заявка на роль организатора клуба находится на рассмотрении.",
    clubApplicationRejected:
      "Твоя заявка была отклонена. Если у тебя есть вопросы, обратись к администрации.",

    conferenceManagement: "CONFERENCE MANAGEMENT",
    conferenceManagementTitle: "Управление конференциями",
    conferenceManagementDescription:
      "Создавай конференции и управляй своими мероприятиями.",
    delegateApplications: "Заявки делегатов →",
    totalConferences: "Всего конференций",
    published: "Опубликовано",
    drafts: "Черновики",
    myConferences: "Мои конференции",
    draftTab: "Черновики",
    noDrafts: "Пока нет черновиков",
    noConferences: "Пока нет конференций",
    createFirstConference: "Создай свою первую MUN-конференцию.",
    openDraft: "Открыть черновик →",
    openConference: "Открыть конференцию →",

    draft: "Черновик",
    statusPublished: "Опубликована",
    ongoing: "Идёт",
    completed: "Завершена",
    cancelled: "Отменена",

    locationNotSpecified: "Место не указано",
    dateNotSpecified: "Дата не указана",
    format: "Формат",

    clubManagement: "CLUB MANAGEMENT",
    clubManagementTitle: "Управление MUN-клубами",
    clubManagementDescription:
      "Управляй своими клубами и развивай сообщество.",
    totalClubs: "Всего клубов",
    clubsPublished: "Опубликовано",
    underModeration: "На модерации",
    noClubs: "У тебя пока нет клубов",
    createFirstClub: "Создай свой первый MUN-клуб.",
    openClub: "Открыть клуб →",
    clubWaiting: "Клуб ожидает проверки модератора.",
    clubNotPublished:
      "Клуб не опубликован. Обратись к модератору.",

    clubPending: "На модерации",
    clubApproved: "Опубликован",
    clubRejected: "Отклонён",

    activity: "Моя активность",
    myClubs: "Мои клубы",

    statusLoading: "Загрузка...",
    statusNotApplied: "Не подана",
    statusPending: "На рассмотрении",
    statusApproved: "Одобрена",
    statusRejected: "Отклонена",

    errorLoading: "Ошибка загрузки",
    unknownError: "Неизвестная ошибка загрузки кабинета",
    conferenceLoadError: "Ошибка загрузки конференций",
    clubsLoadError: "Ошибка загрузки клубов",

    formatOffline: "Офлайн",
    formatOnline: "Онлайн",
    formatHybrid: "Гибридный",
  },

  kz: {
    loading: "Өтінімдер мен рұқсаттарды тексеріп жатырмыз...",
    pageLabel: "MUNTRIA ORGANIZER CENTER",
    pageTitle: "Ұйымдастырушы кабинеті",
    pageDescription:
      "Рөлдеріңді, өтінімдеріңді, конференцияларың мен MUN-клубтарыңды бір жерден басқар.",
    admin: "PLATFORM ADMIN",
    rolesTitle: "Менің рөлдерім мен өтінімдерім",
    rolesDescription: "Әр рөл жеке рәсімделіп, жеке мақұлданады.",

    conferenceOrganizer: "Конференция ұйымдастырушысы",
    conferenceRoleDescription:
      "Өз MUN-конференцияларыңды құру және басқару мүмкіндігін ал.",
    createConference: "+ Конференция құру",
    applicationPending:
      "Өтініміңді MUNTRIA әкімшілігі қарастырып жатыр.",
    applicationRejected:
      "Өтінімің қабылданбады. Егер бұл қате деп ойласаң, әкімшілікке хабарлас.",
    apply: "Өтінім беру →",

    clubOrganizer: "Клуб ұйымдастырушысы",
    clubRoleDescription:
      "Өз MUN-клубыңды құр, қатысушыларды жина және MUN қауымдастығын дамыт.",
    createClub: "+ MUN-клуб құру",
    clubApplicationPending:
      "Клуб ұйымдастырушысы рөліне берген өтінімің қарастырылып жатыр.",
    clubApplicationRejected:
      "Өтінімің қабылданбады. Сұрақтарың болса, әкімшілікке хабарлас.",

    conferenceManagement: "CONFERENCE MANAGEMENT",
    conferenceManagementTitle: "Конференцияларды басқару",
    conferenceManagementDescription:
      "Конференциялар құрып, іс-шараларыңды басқар.",
    delegateApplications: "Делегат өтінімдері →",
    totalConferences: "Конференциялар саны",
    published: "Жарияланған",
    drafts: "Жобалар",
    myConferences: "Менің конференцияларым",
    draftTab: "Жобалар",
    noDrafts: "Әзірге жобалар жоқ",
    noConferences: "Әзірге конференциялар жоқ",
    createFirstConference: "Алғашқы MUN-конференцияңды құр.",
    openDraft: "Жобаны ашу →",
    openConference: "Конференцияны ашу →",

    draft: "Жоба",
    statusPublished: "Жарияланған",
    ongoing: "Өтуде",
    completed: "Аяқталған",
    cancelled: "Болдырылмаған",

    locationNotSpecified: "Өтетін орны көрсетілмеген",
    dateNotSpecified: "Күні көрсетілмеген",
    format: "Формат",

    clubManagement: "CLUB MANAGEMENT",
    clubManagementTitle: "MUN-клубтарды басқару",
    clubManagementDescription:
      "Клубтарыңды басқарып, қауымдастықты дамыт.",
    totalClubs: "Клубтар саны",
    clubsPublished: "Жарияланған",
    underModeration: "Модерацияда",
    noClubs: "Әзірге клубтарың жоқ",
    createFirstClub: "Алғашқы MUN-клубыңды құр.",
    openClub: "Клубты ашу →",
    clubWaiting: "Клуб модератордың тексеруін күтіп жатыр.",
    clubNotPublished:
      "Клуб жарияланбаған. Модераторға хабарлас.",

    clubPending: "Модерацияда",
    clubApproved: "Жарияланған",
    clubRejected: "Қабылданбаған",

    activity: "Менің белсенділігім",
    myClubs: "Менің клубтарым",

    statusLoading: "Жүктелуде...",
    statusNotApplied: "Өтінім берілмеген",
    statusPending: "Қарастырылуда",
    statusApproved: "Мақұлданған",
    statusRejected: "Қабылданбаған",

    errorLoading: "Жүктеу қатесі",
    unknownError: "Кабинетті жүктеу кезінде белгісіз қате пайда болды",
    conferenceLoadError: "Конференцияларды жүктеу қатесі",
    clubsLoadError: "Клубтарды жүктеу қатесі",

    formatOffline: "Офлайн",
    formatOnline: "Онлайн",
    formatHybrid: "Аралас",
  },

  en: {
    loading: "Checking applications and permissions...",
    pageLabel: "MUNTRIA ORGANIZER CENTER",
    pageTitle: "Organizer Dashboard",
    pageDescription:
      "Manage your roles, applications, conferences, and MUN clubs in one place.",
    admin: "PLATFORM ADMIN",
    rolesTitle: "My Roles & Applications",
    rolesDescription: "Each role is submitted and approved separately.",

    conferenceOrganizer: "Conference Organizer",
    conferenceRoleDescription:
      "Get the opportunity to create and manage your own MUN conferences.",
    createConference: "+ Create Conference",
    applicationPending:
      "Your application is being reviewed by the MUNTRIA administration.",
    applicationRejected:
      "Your application was rejected. If you believe this was a mistake, contact the administration.",
    apply: "Apply now →",

    clubOrganizer: "Club Organizer",
    clubRoleDescription:
      "Start your own MUN club, bring members together, and grow the MUN community.",
    createClub: "+ Create MUN Club",
    clubApplicationPending:
      "Your application for the club organizer role is under review.",
    clubApplicationRejected:
      "Your application was rejected. If you have any questions, contact the administration.",

    conferenceManagement: "CONFERENCE MANAGEMENT",
    conferenceManagementTitle: "Conference Management",
    conferenceManagementDescription:
      "Create conferences and manage your events.",
    delegateApplications: "Delegate Applications →",
    totalConferences: "Total Conferences",
    published: "Published",
    drafts: "Drafts",
    myConferences: "My Conferences",
    draftTab: "Drafts",
    noDrafts: "No drafts yet",
    noConferences: "No conferences yet",
    createFirstConference: "Create your first MUN conference.",
    openDraft: "Open Draft →",
    openConference: "Open Conference →",

    draft: "Draft",
    statusPublished: "Published",
    ongoing: "Ongoing",
    completed: "Completed",
    cancelled: "Cancelled",

    locationNotSpecified: "Location not specified",
    dateNotSpecified: "Date not specified",
    format: "Format",

    clubManagement: "CLUB MANAGEMENT",
    clubManagementTitle: "MUN Club Management",
    clubManagementDescription:
      "Manage your clubs and grow the community.",
    totalClubs: "Total Clubs",
    clubsPublished: "Published",
    underModeration: "Under Review",
    noClubs: "You don't have any clubs yet",
    createFirstClub: "Create your first MUN club.",
    openClub: "Open Club →",
    clubWaiting: "Your club is waiting for moderator review.",
    clubNotPublished:
      "Your club has not been published. Contact a moderator.",

    clubPending: "Under Review",
    clubApproved: "Published",
    clubRejected: "Rejected",

    activity: "My Activity",
    myClubs: "My Clubs",

    statusLoading: "Loading...",
    statusNotApplied: "Not Applied",
    statusPending: "Under Review",
    statusApproved: "Approved",
    statusRejected: "Rejected",

    errorLoading: "Loading error",
    unknownError: "An unknown error occurred while loading the dashboard",
    conferenceLoadError: "Error loading conferences",
    clubsLoadError: "Error loading clubs",

    formatOffline: "Offline",
    formatOnline: "Online",
    formatHybrid: "Hybrid",
  },
};

export default function OrganizerDashboard() {
  const router = useRouter();
  const { language } = useLanguage();

  const lang = (language || "ru") as Language;
  const t = translations[lang] || translations.ru;

  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [conferenceStatus, setConferenceStatus] =
    useState<ApplicationStatus>("loading");

  const [clubStatus, setClubStatus] =
    useState<ApplicationStatus>("loading");

  const [conferences, setConferences] = useState<Conference[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);

  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<Tab>("conferences");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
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

        const { data: conferenceApproval, error: conferenceApprovalError } =
          await supabase
            .from("approved_organizers")
            .select("user_id")
            .eq("user_id", user.id)
            .limit(1)
            .maybeSingle();

        const {
          data: conferenceApplication,
          error: conferenceApplicationError,
        } = await supabase
          .from("organizer_applications")
          .select("id, status")
          .eq("user_id", user.id)
          .limit(1)
          .maybeSingle();

        const { data: clubApplication, error: clubApplicationError } =
          await supabase
            .from("club_organizer_applications")
            .select("id, status")
            .eq("user_id", user.id)
            .limit(1)
            .maybeSingle();

        if (!active) return;

        const checkErrors = [
          adminError,
          conferenceApprovalError,
          conferenceApplicationError,
          clubApplicationError,
        ].filter(Boolean);

        if (checkErrors.length > 0) {
          setError(
            checkErrors
              .map((item) => item?.message)
              .join(" | ")
          );
          setLoading(false);
          return;
        }

        const userIsAdmin = !!admin;
        setIsAdmin(userIsAdmin);

        let currentConferenceStatus: ApplicationStatus = "not_applied";

        if (userIsAdmin || conferenceApproval) {
          currentConferenceStatus = "approved";
        } else if (conferenceApplication) {
          currentConferenceStatus =
            conferenceApplication.status === "pending"
              ? "pending"
              : conferenceApplication.status === "rejected"
              ? "rejected"
              : "not_applied";
        }

        let currentClubStatus: ApplicationStatus = "not_applied";

        if (userIsAdmin) {
          currentClubStatus = "approved";
        } else if (clubApplication) {
          currentClubStatus =
            clubApplication.status === "approved"
              ? "approved"
              : clubApplication.status === "pending"
              ? "pending"
              : clubApplication.status === "rejected"
              ? "rejected"
              : "not_applied";
        }

        setConferenceStatus(currentConferenceStatus);
        setClubStatus(currentClubStatus);

        const canManageConferences =
          userIsAdmin || currentConferenceStatus === "approved";

        const canManageClubs =
          userIsAdmin || currentClubStatus === "approved";

        if (canManageConferences) {
          const { data, error: conferencesError } = await supabase
            .from("conferences")
            .select(
              "id, name, city, start_date, end_date, status, format"
            )
            .eq("organizer_id", user.id)
            .order("created_at", { ascending: false });

          if (!active) return;

          if (conferencesError) {
            setError(
              `${t.conferenceLoadError}: ${conferencesError.message}`
            );
          } else {
            setConferences((data || []) as Conference[]);
          }
        }

        if (canManageClubs) {
          const { data, error: clubsError } = await supabase
            .from("clubs")
            .select("id, name, slug, status")
            .eq("created_by", user.id)
            .order("created_at", { ascending: false });

          if (!active) return;

          if (clubsError) {
            setError((previous) =>
              previous
                ? `${previous} | ${t.clubsLoadError}: ${clubsError.message}`
                : `${t.clubsLoadError}: ${clubsError.message}`
            );
          } else {
            setClubs((data || []) as Club[]);
          }
        }

        if (!active) return;
        setLoading(false);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : t.unknownError
        );
        setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [router]);

  const isConferenceOrganizer =
    isAdmin || conferenceStatus === "approved";

  const isClubOrganizer =
    isAdmin || clubStatus === "approved";

  const publishedConferences = conferences.filter(
    (item) => item.status !== "draft"
  );

  const drafts = conferences.filter(
    (item) => item.status === "draft"
  );

  const visibleConferences =
    activeTab === "drafts" ? drafts : publishedConferences;

  const publishedClubs = clubs.filter(
    (club) => club.status === "approved"
  );

  const pendingClubs = clubs.filter(
    (club) => club.status === "pending"
  );

  const statusLabels: Record<string, string> = {
    draft: t.draft,
    published: t.statusPublished,
    ongoing: t.ongoing,
    completed: t.completed,
    cancelled: t.cancelled,
  };

  const clubStatusLabels: Record<string, string> = {
    pending: t.clubPending,
    approved: t.clubApproved,
    rejected: t.clubRejected,
  };

  const applicationStatusLabels: Record<ApplicationStatus, string> = {
    loading: t.statusLoading,
    not_applied: t.statusNotApplied,
    pending: t.statusPending,
    approved: t.statusApproved,
    rejected: t.statusRejected,
  };

  const formatLabels: Record<string, string> = {
    offline: t.formatOffline,
    online: t.formatOnline,
    hybrid: t.formatHybrid,
  };

  function StatusBadge({
    status,
  }: {
    status: ApplicationStatus;
  }) {
    const styles: Record<ApplicationStatus, string> = {
      loading: "bg-white/10 text-gray-400",
      not_applied: "bg-white/10 text-gray-400",
      pending: "bg-amber-500/10 text-amber-300",
      approved: "bg-emerald-500/10 text-emerald-300",
      rejected: "bg-red-500/10 text-red-300",
    };

    return (
      <span
        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}
      >
        {applicationStatusLabels[status]}
      </span>
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d18] text-white">
        {t.loading}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-blue-400">
            {t.pageLabel}
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            {t.pageTitle}
          </h1>

          <p className="mt-3 max-w-2xl text-gray-400">
            {t.pageDescription}
          </p>

          {isAdmin && (
            <span className="mt-4 inline-flex rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-300">
              {t.admin}
            </span>
          )}
        </div>

        <div className="mt-10">
          <h2 className="text-2xl font-bold">
            {t.rolesTitle}
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            {t.rolesDescription}
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-3xl">🌐</div>
                  <h3 className="mt-4 text-xl font-bold">
                    {t.conferenceOrganizer}
                  </h3>
                </div>

                <StatusBadge status={conferenceStatus} />
              </div>

              <p className="mt-3 min-h-[48px] text-sm leading-6 text-gray-400">
                {t.conferenceRoleDescription}
              </p>

              <div className="mt-6">
                {conferenceStatus === "approved" ? (
                  <Link
                    href="/organizer/create"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500"
                  >
                    {t.createConference}
                  </Link>
                ) : conferenceStatus === "pending" ? (
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">
                    {t.applicationPending}
                  </div>
                ) : conferenceStatus === "rejected" ? (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
                    {t.applicationRejected}
                  </div>
                ) : (
                  <Link
                    href="/become-organizer"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500"
                  >
                    {t.apply}
                  </Link>
                )}
              </div>
            </article>

            <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-3xl">🏛️</div>
                  <h3 className="mt-4 text-xl font-bold">
                    {t.clubOrganizer}
                  </h3>
                </div>

                <StatusBadge status={clubStatus} />
              </div>

              <p className="mt-3 min-h-[48px] text-sm leading-6 text-gray-400">
                {t.clubRoleDescription}
              </p>

              <div className="mt-6">
                {clubStatus === "approved" ? (
                  <Link
                    href="/clubs/create"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 font-semibold transition hover:bg-emerald-500"
                  >
                    {t.createClub}
                  </Link>
                ) : clubStatus === "pending" ? (
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">
                    {t.clubApplicationPending}
                  </div>
                ) : clubStatus === "rejected" ? (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
                    {t.clubApplicationRejected}
                  </div>
                ) : (
                  <Link
                    href="/become-club-organizer"
                    className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 font-semibold transition hover:bg-emerald-500"
                  >
                    {t.apply}
                  </Link>
                )}
              </div>
            </article>
          </div>
        </div>

        {isConferenceOrganizer && (
          <div className="mt-16 border-t border-white/10 pt-12">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-blue-400">
                  {t.conferenceManagement}
                </p>

                <h2 className="mt-3 text-2xl font-bold">
                  {t.conferenceManagementTitle}
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  {t.conferenceManagementDescription}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/organizer/applications"
                  className="inline-flex items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 px-6 py-3 font-semibold text-blue-300 transition hover:bg-blue-500/20"
                >
                  {t.delegateApplications}
                </Link>

                <Link
                  href="/organizer/create"
                  className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
                >
                  {t.createConference}
                </Link>
              </div>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <p className="text-sm text-gray-400">
                  {t.totalConferences}
                </p>
                <p className="mt-3 text-3xl font-bold">
                  {conferences.length}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <p className="text-sm text-gray-400">
                  {t.published}
                </p>
                <p className="mt-3 text-3xl font-bold text-emerald-400">
                  {publishedConferences.length}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <p className="text-sm text-gray-400">
                  {t.drafts}
                </p>
                <p className="mt-3 text-3xl font-bold text-amber-400">
                  {drafts.length}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3 border-b border-white/10">
              <button
                onClick={() => setActiveTab("conferences")}
                className={`border-b-2 px-5 py-3 text-sm font-semibold transition ${
                  activeTab === "conferences"
                    ? "border-blue-500 text-blue-400"
                    : "border-transparent text-gray-400 hover:text-white"
                }`}
              >
                {t.myConferences} ({publishedConferences.length})
              </button>

              <button
                onClick={() => setActiveTab("drafts")}
                className={`border-b-2 px-5 py-3 text-sm font-semibold transition ${
                  activeTab === "drafts"
                    ? "border-amber-400 text-amber-400"
                    : "border-transparent text-gray-400 hover:text-white"
                }`}
              >
                {t.draftTab} ({drafts.length})
              </button>
            </div>

            {visibleConferences.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-14 text-center">
                <div className="text-4xl">
                  {activeTab === "drafts" ? "📝" : "🌐"}
                </div>

                <h3 className="mt-5 text-xl font-semibold">
                  {activeTab === "drafts"
                    ? t.noDrafts
                    : t.noConferences}
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                  {t.createFirstConference}
                </p>

                <Link
                  href="/organizer/create"
                  className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold hover:bg-blue-500"
                >
                  {t.createConference}
                </Link>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {visibleConferences.map((conference) => (
                  <article
                    key={conference.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-blue-500/40"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-lg font-bold">
                        {conference.name}
                      </h3>

                      <span className="shrink-0 rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
                        {statusLabels[conference.status] ||
                          conference.status}
                      </span>
                    </div>

                    <div className="mt-5 space-y-2 text-sm text-gray-400">
                      <p>
                        📍 {conference.city || t.locationNotSpecified}
                      </p>

                      <p>
                        📅 {conference.start_date || t.dateNotSpecified}
                        {conference.end_date
                          ? ` — ${conference.end_date}`
                          : ""}
                      </p>

                      <p>
                        {t.format}:{" "}
                        {formatLabels[conference.format] ||
                          conference.format}
                      </p>
                    </div>

                    <Link
                      href={
                        conference.status === "draft"
                          ? `/organizer/edit/${conference.id}`
                          : `/conferences/${conference.id}`
                      }
                      className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold transition hover:bg-white/[0.06]"
                    >
                      {conference.status === "draft"
                        ? t.openDraft
                        : t.openConference}
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {isClubOrganizer && (
          <div className="mt-16 border-t border-white/10 pt-12">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-emerald-400">
                  {t.clubManagement}
                </p>

                <h2 className="mt-3 text-2xl font-bold">
                  {t.clubManagementTitle}
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  {t.clubManagementDescription}
                </p>
              </div>

              <Link
                href="/clubs/create"
                className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 font-semibold transition hover:bg-emerald-500"
              >
                {t.createClub}
              </Link>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <p className="text-sm text-gray-400">
                  {t.totalClubs}
                </p>
                <p className="mt-2 text-3xl font-bold">
                  {clubs.length}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <p className="text-sm text-gray-400">
                  {t.clubsPublished}
                </p>
                <p className="mt-2 text-3xl font-bold text-emerald-400">
                  {publishedClubs.length}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <p className="text-sm text-gray-400">
                  {t.underModeration}
                </p>
                <p className="mt-2 text-3xl font-bold text-amber-400">
                  {pendingClubs.length}
                </p>
              </div>
            </div>

            {clubs.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-14 text-center">
                <div className="text-4xl">🏛️</div>

                <h3 className="mt-5 text-xl font-semibold">
                  {t.noClubs}
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                  {t.createFirstClub}
                </p>

                <Link
                  href="/clubs/create"
                  className="mt-6 inline-block rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold hover:bg-emerald-500"
                >
                  {t.createClub}
                </Link>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {clubs.map((club) => (
                  <article
                    key={club.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-lg font-bold">
                        {club.name}
                      </h3>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs ${
                          club.status === "approved"
                            ? "bg-emerald-500/10 text-emerald-300"
                            : club.status === "rejected"
                            ? "bg-red-500/10 text-red-300"
                            : "bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        {clubStatusLabels[club.status]}
                      </span>
                    </div>

                    {club.status === "approved" ? (
                      <Link
                        href={`/clubs/${club.slug || club.id}`}
                        className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold transition hover:bg-white/[0.06]"
                      >
                        {t.openClub}
                      </Link>
                    ) : (
                      <p className="mt-5 text-sm text-gray-400">
                        {club.status === "pending"
                          ? t.clubWaiting
                          : t.clubNotPublished}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-16 border-t border-white/10 pt-10">
          <h2 className="text-xl font-bold">
            {t.activity}
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="text-sm text-gray-400">
                {t.myConferences}
              </p>
              <p className="mt-2 text-3xl font-bold">
                {isConferenceOrganizer ? conferences.length : "—"}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="text-sm text-gray-400">
                {t.myClubs}
              </p>
              <p className="mt-2 text-3xl font-bold">
                {isClubOrganizer ? clubs.length : "—"}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {t.errorLoading}: {error}
          </div>
        )}
      </section>
    </main>
  );
}
