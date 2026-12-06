
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { useLanguage } from "../i18n/LanguageProvider";

type Profile = {
  first_name: string | null;
  last_name: string | null;
  username: string | null;
  school: string | null;
  city: string | null;
  country: string | null;
  bio: string | null;
  avatar_url: string | null;
};

type ProfileForm = {
  first_name: string;
  last_name: string;
  username: string;
  school: string;
  city: string;
  bio: string;
};

type ConferenceRole = {
  role: string;
  conference_id: string;
  conferenceName: string;
};

type ClubRole = {
  role: string;
  club_id: string;
  clubName: string;
};

type ConferenceApplication = {
  id: string;
  conference_id: string;
  status: string;
  created_at: string;
  updated_at: string | null;
  conferenceName: string;
  conferenceSlug: string | null;
  startDate: string | null;
  endDate: string | null;
  city: string | null;
  country: string | null;
};

type ApplicationConference = {
  id: string;
  name: string;
  slug: string | null;
  start_date: string | null;
  end_date: string | null;
  city: string | null;
  country: string | null;
};

const emptyForm: ProfileForm = {
  first_name: "",
  last_name: "",
  username: "",
  school: "",
  city: "",
  bio: "",
};

export default function ProfilePage() {
  const router = useRouter();
  const { language, setLanguage } = useLanguage();

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState<ProfileForm>(emptyForm);

  const [roles, setRoles] = useState<ConferenceRole[]>([]);
  const [clubRoles, setClubRoles] = useState<ClubRole[]>([]);
  const [applications, setApplications] = useState<ConferenceApplication[]>([]);
  const [confirmingApplication, setConfirmingApplication] = useState<string | null>(null);
  const [applicationMessage, setApplicationMessage] = useState("");

  const [platformAdmin, setPlatformAdmin] = useState(false);
  const [approvedOrganizer, setApprovedOrganizer] = useState(false);

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [error, setError] = useState("");

  const content = {
    ru: {
      back: "← На главную",
      profile: "Личный кабинет",
      edit: "Редактировать профиль",
      save: "Сохранить изменения",
      cancel: "Отмена",
      member: "Участник MUNTRIA",
      school: "Школа",
      country: "Страна",
      city: "Город",
      applications: "Мои заявки на конференции",
      noApplications: "У тебя пока нет заявок",
      noApplicationsText: "Подай заявку на участие в конференции, и её статус появится здесь.",
      appliedAt: "Дата подачи",
      openConference: "Открыть конференцию",
      confirmParticipation: "Подтвердить участие",
      confirming: "Подтверждаем...",
      confirmSuccess: "Участие подтверждено!",
      confirmError: "Не удалось подтвердить участие. Попробуй ещё раз.",
      statusPending: "На рассмотрении",
      statusAccepted: "Принята",
      statusRejected: "Отклонена",
      statusRejectedFinal: "Отклонена окончательно",
      statusWaitlisted: "Лист ожидания",
      statusConfirmationRequired: "Требуется подтверждение",
      statusConfirmed: "Участие подтверждено",
      statusWithdrawn: "Отозвана",
      statusNoShow: "Не явился",
      delegate: "Делегат",
      chair: "Председатель",
      co_chair: "Заместитель председателя",
      organizer: "Организатор",
      secretary_general: "Генеральный секретарь",
      observer: "Наблюдатель",
      logout: "Выйти из аккаунта",
      name: "Имя",
      surname: "Фамилия",
      username: "Имя пользователя",
      bio: "О себе",
      noData: "Не указано",
      conferences: "Найти конференции",
      achievements: "Достижения",
      clubs: "Мои клубы",
      settings: "Настройки",
      soon: "Скоро появится",
      loadError: "Не удалось загрузить профиль.",
      saveError: "Не удалось сохранить изменения.",
      usernameTaken: "Это имя пользователя уже занято.",
      platformAdmin: "Администратор платформы",
      approvedOrganizer: "Одобренный организатор",
      clubAdmin: "Администратор клуба",
      clubMember: "Участник клуба",
      avatar: "Добавить фото",
      changeAvatar: "Изменить фото",
      uploading: "Загрузка...",
      avatarError: "Не удалось загрузить фотографию.",
      invalidImage: "Выбери файл изображения.",
      imageTooLarge: "Размер фотографии не должен превышать 5 MB.",
    },
    kz: {
      back: "← Басты бетке",
      profile: "Жеке кабинет",
      edit: "Профильді өңдеу",
      save: "Өзгерістерді сақтау",
      cancel: "Болдырмау",
      member: "MUNTRIA мүшесі",
      school: "Мектеп",
      country: "Ел",
      city: "Қала",
      applications: "Менің конференцияға өтінімдерім",
      noApplications: "Әзірге өтінімдер жоқ",
      noApplicationsText: "Конференцияға қатысуға өтінім бергенде, оның мәртебесі осында көрсетіледі.",
      appliedAt: "Өтінім берілген күн",
      openConference: "Конференцияны ашу",
      confirmParticipation: "Қатысуды растау",
      confirming: "Расталуда...",
      confirmSuccess: "Қатысу расталды!",
      confirmError: "Қатысуды растау мүмкін болмады. Қайталап көр.",
      statusPending: "Қаралуда",
      statusAccepted: "Қабылданды",
      statusRejected: "Қабылданбады",
      statusRejectedFinal: "Түпкілікті қабылданбады",
      statusWaitlisted: "Күту тізімі",
      statusConfirmationRequired: "Растау қажет",
      statusConfirmed: "Қатысу расталды",
      statusWithdrawn: "Кері қайтарылды",
      statusNoShow: "Қатыспады",
      delegate: "Делегат",
      chair: "Төраға",
      co_chair: "Төраға орынбасары",
      organizer: "Ұйымдастырушы",
      secretary_general: "Бас хатшы",
      observer: "Бақылаушы",
      logout: "Аккаунттан шығу",
      name: "Аты",
      surname: "Тегі",
      username: "Пайдаланушы аты",
      bio: "Өзі туралы",
      noData: "Көрсетілмеген",
      conferences: "Конференцияларды табу",
      achievements: "Жетістіктер",
      clubs: "Менің клубтарым",
      settings: "Баптаулар",
      soon: "Жақында",
      loadError: "Профильді жүктеу мүмкін болмады.",
      saveError: "Өзгерістерді сақтау мүмкін болмады.",
      usernameTaken: "Бұл пайдаланушы аты бос емес.",
      platformAdmin: "Платформа әкімшісі",
      approvedOrganizer: "Бекітілген ұйымдастырушы",
      clubAdmin: "Клуб әкімшісі",
      clubMember: "Клуб мүшесі",
      avatar: "Фото қосу",
      changeAvatar: "Фотосуретті өзгерту",
      uploading: "Жүктелуде...",
      avatarError: "Фотосуретті жүктеу мүмкін болмады.",
      invalidImage: "Сурет файлын таңдаңыз.",
      imageTooLarge: "Фотосурет көлемі 5 MB-тан аспауы керек.",
    },
    en: {
      back: "← Home",
      profile: "Personal dashboard",
      edit: "Edit profile",
      save: "Save changes",
      cancel: "Cancel",
      member: "MUNTRIA Member",
      school: "School",
      country: "Country",
      city: "City",
      applications: "My conference applications",
      noApplications: "You have no applications yet",
      noApplicationsText: "Apply to a conference and its status will appear here.",
      appliedAt: "Applied on",
      openConference: "Open conference",
      confirmParticipation: "Confirm participation",
      confirming: "Confirming...",
      confirmSuccess: "Participation confirmed!",
      confirmError: "Could not confirm participation. Please try again.",
      statusPending: "Under review",
      statusAccepted: "Accepted",
      statusRejected: "Rejected",
      statusRejectedFinal: "Permanently rejected",
      statusWaitlisted: "Waitlisted",
      statusConfirmationRequired: "Confirmation required",
      statusConfirmed: "Participation confirmed",
      statusWithdrawn: "Withdrawn",
      statusNoShow: "Did not attend",
      delegate: "Delegate",
      chair: "Chair",
      co_chair: "Co-Chair",
      organizer: "Organizer",
      secretary_general: "Secretary-General",
      observer: "Observer",
      logout: "Sign out",
      name: "First name",
      surname: "Last name",
      username: "Username",
      bio: "About me",
      noData: "Not specified",
      conferences: "Explore conferences",
      achievements: "Achievements",
      clubs: "My clubs",
      settings: "Settings",
      soon: "Coming soon",
      loadError: "Could not load your profile.",
      saveError: "Could not save changes.",
      usernameTaken: "This username is already taken.",
      platformAdmin: "Platform Admin",
      approvedOrganizer: "Approved Organizer",
      clubAdmin: "Club Admin",
      clubMember: "Club Member",
      avatar: "Add photo",
      changeAvatar: "Change photo",
      uploading: "Uploading...",
      avatarError: "Could not upload the photo.",
      invalidImage: "Please select an image file.",
      imageTooLarge: "The image must not exceed 5 MB.",
    },
  };

  const t = content[language] ?? content.en;

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setLoading(true);
      setError("");

      const {
        data: authData,
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !authData.user) {
        router.replace("/login");
        return;
      }

      if (!active) return;

      const userId = authData.user.id;

      setEmail(authData.user.email ?? "");

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (!active) return;

      if (profileError || !profileData) {
        setError(t.loadError);
        setLoading(false);
        return;
      }

      const loadedProfile = profileData as Profile;

      setProfile(loadedProfile);

      setForm({
        first_name: loadedProfile.first_name ?? "",
        last_name: loadedProfile.last_name ?? "",
        username: loadedProfile.username ?? "",
        school: loadedProfile.school ?? "",
        city: loadedProfile.city ?? "",
        bio: loadedProfile.bio ?? "",
      });

      const { data: adminData } = await supabase
        .from("platform_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "platform_admin")
        .maybeSingle();

      if (!active) return;

      setPlatformAdmin(!!adminData);

      const { data: organizerData } = await supabase
        .from("approved_organizers")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();

      if (!active) return;

      setApprovedOrganizer(!!organizerData);

      const { data: roleData } = await supabase
        .from("conference_roles")
        .select("role, conference_id")
        .eq("user_id", userId);

      if (!active) return;

      const conferenceIds = [
        ...new Set(
          (roleData ?? []).map((item) => item.conference_id)
        ),
      ];

      let conferenceNames: Record<string, string> = {};

      if (conferenceIds.length > 0) {
        const { data: conferencesData } = await supabase
          .from("conferences")
          .select("id, name")
          .in("id", conferenceIds);

        conferenceNames = Object.fromEntries(
          (conferencesData ?? []).map((item) => [
            item.id,
            item.name,
          ])
        );
      }

      if (!active) return;

      setRoles(
        (roleData ?? []).map((item) => ({
          role: item.role,
          conference_id: item.conference_id,
          conferenceName:
            conferenceNames[item.conference_id] ?? "Конференция",
        }))
      );

      const { data: clubData } = await supabase
        .from("club_memberships")
        .select("role, club_id")
        .eq("user_id", userId);

      if (!active) return;

      const clubIds = [
        ...new Set(
          (clubData ?? []).map((item) => item.club_id)
        ),
      ];

      let clubNames: Record<string, string> = {};

      if (clubIds.length > 0) {
        const { data: clubsData } = await supabase
          .from("clubs")
          .select("id, name")
          .in("id", clubIds);

        clubNames = Object.fromEntries(
          (clubsData ?? []).map((item) => [
            item.id,
            item.name,
          ])
        );
      }

      if (!active) return;

      setClubRoles(
        (clubData ?? []).map((item) => ({
          role: item.role,
          club_id: item.club_id,
          clubName: clubNames[item.club_id] ?? "Клуб",
        }))
      );

      // Load delegate applications
      const { data: registrationData, error: registrationError } =
        await supabase
          .from("conference_registrations")
          .select("id, conference_id, status, created_at, updated_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

      if (!active) return;

      if (registrationError) {
        console.error("Applications loading error:", registrationError);
      } else {
        const registrationConferenceIds = [
          ...new Set(
            (registrationData ?? []).map((item) => item.conference_id)
          ),
        ];

        let applicationConferenceData: ApplicationConference[] = [];

        if (registrationConferenceIds.length > 0) {
          const {
            data: conferencesForApplications,
            error: applicationsConferenceError,
          } = await supabase
            .from("conferences")
            .select("id, name, slug, start_date, end_date, city, country")
            .in("id", registrationConferenceIds);

          if (!active) return;

          if (applicationsConferenceError) {
            console.error(
              "Application conferences loading error:",
              applicationsConferenceError
            );
          } else {
            applicationConferenceData =
              (conferencesForApplications ?? []) as ApplicationConference[];
          }
        }

        const applicationConferenceMap = Object.fromEntries(
          applicationConferenceData.map((conference) => [
            conference.id,
            conference,
          ])
        );

        setApplications(
          (registrationData ?? []).map((registration) => {
            const conference =
              applicationConferenceMap[registration.conference_id];

            return {
              id: registration.id,
              conference_id: registration.conference_id,
              status: registration.status,
              created_at: registration.created_at,
              updated_at: registration.updated_at,
              conferenceName: conference?.name ?? "Конференция",
              conferenceSlug: conference?.slug ?? null,
              startDate: conference?.start_date ?? null,
              endDate: conference?.end_date ?? null,
              city: conference?.city ?? null,
              country: conference?.country ?? null,
            };
          })
        );
      }

      setLoading(false);
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [router, t.loadError]);

  function updateField(field: keyof ProfileForm, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function cancelEditing() {
    if (profile) {
      setForm({
        first_name: profile.first_name ?? "",
        last_name: profile.last_name ?? "",
        username: profile.username ?? "",
        school: profile.school ?? "",
        city: profile.city ?? "",
        bio: profile.bio ?? "",
      });
    }

    setError("");
    setEditing(false);
  }

  async function saveProfile() {
    if (!profile) return;

    setSaving(true);
    setError("");

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      router.replace("/login");
      setSaving(false);
      return;
    }

    const { data, error: updateError } = await supabase
      .from("profiles")
      .update({
        first_name: form.first_name.trim() || null,
        last_name: form.last_name.trim() || null,
        username: form.username.trim() || null,
        school: form.school.trim() || null,
        city: form.city.trim() || null,
        bio: form.bio.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", authData.user.id)
      .select()
      .single();

    if (updateError) {
      setError(
        updateError.code === "23505"
          ? t.usernameTaken
          : t.saveError
      );
    } else {
      setProfile(data as Profile);
      setEditing(false);
    }

    setSaving(false);
  }

  async function uploadAvatar(file: File) {
    setError("");

    if (!file.type.startsWith("image/")) {
      setError(t.invalidImage);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(t.imageTooLarge);
      return;
    }

    setAvatarUploading(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        router.replace("/login");
        return;
      }

      const filePath = `${authData.user.id}/avatar`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, {
          upsert: true,
          contentType: file.type,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const avatarUrl = `${urlData.publicUrl}?v=${Date.now()}`;

      const { data, error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: avatarUrl })
        .eq("id", authData.user.id)
        .select()
        .single();

      if (updateError) throw updateError;

      setProfile(data as Profile);
    } catch (err) {
      console.error("Avatar upload error:", err);
      setError(
        err instanceof Error ? err.message : t.avatarError
      );
    } finally {
      setAvatarUploading(false);

      if (avatarInputRef.current) {
        avatarInputRef.current.value = "";
      }
    }
  }

  async function confirmParticipation(applicationId: string) {
    setConfirmingApplication(applicationId);
    setApplicationMessage("");

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      router.replace("/login");
      setConfirmingApplication(null);
      return;
    }

    const { data: updatedRegistration, error: updateError } =
      await supabase
        .from("conference_registrations")
        .update({
          status: "confirmed",
          updated_at: new Date().toISOString(),
        })
        .eq("id", applicationId)
        .eq("user_id", authData.user.id)
        .eq("status", "confirmation_required")
        .select("id")
        .maybeSingle();

    if (updateError || !updatedRegistration) {
      console.error(
        "Participation confirmation error:",
        updateError
      );
      setApplicationMessage(t.confirmError);
    } else {
      setApplications((current) =>
        current.map((application) =>
          application.id === applicationId
            ? {
                ...application,
                status: "confirmed",
                updated_at: new Date().toISOString(),
              }
            : application
        )
      );

      setApplicationMessage(t.confirmSuccess);
    }

    setConfirmingApplication(null);
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  const fullName = profile
    ? [profile.first_name, profile.last_name]
        .filter(Boolean)
        .join(" ")
    : "";

  const displayName =
    fullName ||
    profile?.username ||
    email.split("@")[0] ||
    "MUNTRIA User";

  const roleLabels: Record<string, string> = {
    delegate: t.delegate,
    chair: t.chair,
    co_chair: t.co_chair,
    organizer: t.organizer,
    secretary_general: t.secretary_general,
    observer: t.observer,
  };

  const applicationStatusLabels: Record<string, string> = {
    pending: t.statusPending,
    accepted: t.statusAccepted,
    rejected: t.statusRejected,
    rejected_final: t.statusRejectedFinal,
    waitlisted: t.statusWaitlisted,
    confirmation_required: t.statusConfirmationRequired,
    confirmed: t.statusConfirmed,
    withdrawn: t.statusWithdrawn,
    no_show: t.statusNoShow,
  };

  const applicationStatusStyles: Record<string, string> = {
    pending: "border-yellow-400/20 bg-yellow-400/10 text-yellow-300",
    accepted: "border-green-400/20 bg-green-400/10 text-green-300",
    rejected: "border-red-400/20 bg-red-400/10 text-red-300",
    rejected_final: "border-red-500/30 bg-red-500/15 text-red-300",
    waitlisted: "border-orange-400/20 bg-orange-400/10 text-orange-300",
    confirmation_required: "border-blue-400/20 bg-blue-400/10 text-blue-300",
    confirmed: "border-green-400/20 bg-green-400/10 text-green-300",
    withdrawn: "border-white/10 bg-white/5 text-gray-400",
    no_show: "border-white/10 bg-white/5 text-gray-400",
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d18] text-white">
        <p className="text-gray-400">MUNTRIA...</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-[#080d18] p-8 text-white">
        <p>{error || t.loadError}</p>
        <Link href="/login" className="mt-4 inline-block text-blue-400">
          {t.back}
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <header className="border-b border-white/10 px-6 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="text-2xl font-black">
            MUN<span className="text-blue-400">TRIA</span>
          </Link>

          <select
            value={language}
            onChange={(e) =>
              setLanguage(e.target.value as "ru" | "kz" | "en")
            }
            className="rounded-lg border border-white/10 bg-[#111b2c] px-3 py-2 text-white"
          >
            <option value="ru">RU</option>
            <option value="kz">KZ</option>
            <option value="en">EN</option>
          </select>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link
          href="/"
          className="text-sm text-blue-400 hover:text-blue-300"
        >
          {t.back}
        </Link>

        <h1 className="mt-8 text-3xl font-bold">{t.profile}</h1>

        <section className="mt-8 rounded-3xl border border-white/10 bg-gradient-to-br from-[#14233b] to-[#101827] p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-24 w-24 overflow-hidden rounded-full border-2 border-blue-400/40 bg-blue-500/20">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt="Avatar"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-blue-300">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadAvatar(file);
                }}
              />

              <button
                type="button"
                disabled={avatarUploading}
                onClick={() => avatarInputRef.current?.click()}
                className="text-xs text-blue-400 hover:text-blue-300 disabled:opacity-50"
              >
                {avatarUploading
                  ? t.uploading
                  : profile.avatar_url
                    ? t.changeAvatar
                    : t.avatar}
              </button>
            </div>

            <div className="flex-1">
              <span className="text-xs uppercase tracking-widest text-blue-300">
                {t.member}
              </span>

              <h2 className="mt-2 text-3xl font-bold">
                {displayName}
              </h2>

              <p className="mt-2 text-gray-400">{email}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {platformAdmin && (
                  <span className="rounded-full border border-red-400/20 bg-red-400/10 px-3 py-1 text-xs text-red-300">
                    {t.platformAdmin}
                  </span>
                )}

                {approvedOrganizer && (
                  <span className="rounded-full border border-green-400/20 bg-green-400/10 px-3 py-1 text-xs text-green-300">
                    {t.approvedOrganizer}
                  </span>
                )}

                {roles.map((item, index) => (
                  <span
                    key={`${item.role}-${item.conference_id}-${index}`}
                    title={item.conferenceName}
                    className="rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1 text-xs text-blue-300"
                  >
                    {roleLabels[item.role] ?? item.role}
                    {" · "}
                    {item.conferenceName}
                  </span>
                ))}

                {clubRoles.map((item, index) => (
                  <span
                    key={`${item.club_id}-${index}`}
                    title={item.clubName}
                    className="rounded-full border border-purple-400/20 bg-purple-400/10 px-3 py-1 text-xs text-purple-300"
                  >
                    {item.role === "admin"
                      ? t.clubAdmin
                      : t.clubMember}
                    {" · "}
                    {item.clubName}
                  </span>
                ))}

                {!platformAdmin &&
                  !approvedOrganizer &&
                  roles.length === 0 &&
                  clubRoles.length === 0 && (
                    <span className="text-sm text-gray-500">
                      MUNTRIA Member
                    </span>
                  )}
              </div>
            </div>

            <button
              onClick={() =>
                editing ? cancelEditing() : setEditing(true)
              }
              className="rounded-xl border border-white/10 px-5 py-3 text-sm transition hover:bg-white/5"
            >
              {editing ? t.cancel : t.edit}
            </button>
          </div>
        </section>

        {error && (
          <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {editing && (
          <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="mb-5 text-xl font-bold">{t.edit}</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-gray-300">
                {t.name}
                <input
                  type="text"
                  value={form.first_name}
                  onChange={(e) =>
                    updateField("first_name", e.target.value)
                  }
                  autoComplete="given-name"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-white outline-none focus:border-blue-500"
                />
              </label>

              <label className="text-sm text-gray-300">
                {t.surname}
                <input
                  type="text"
                  value={form.last_name}
                  onChange={(e) =>
                    updateField("last_name", e.target.value)
                  }
                  autoComplete="family-name"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-white outline-none focus:border-blue-500"
                />
              </label>

              <label className="text-sm text-gray-300">
                {t.username}
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) =>
                    updateField("username", e.target.value)
                  }
                  autoComplete="username"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-white outline-none focus:border-blue-500"
                />
              </label>

              <label className="text-sm text-gray-300">
                {t.school}
                <input
                  type="text"
                  value={form.school}
                  onChange={(e) =>
                    updateField("school", e.target.value)
                  }
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-white outline-none focus:border-blue-500"
                />
              </label>

              <label className="text-sm text-gray-300">
                {t.city}
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) =>
                    updateField("city", e.target.value)
                  }
                  autoComplete="address-level2"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-white outline-none focus:border-blue-500"
                />
              </label>
            </div>

            <label className="mt-4 block text-sm text-gray-300">
              {t.bio}
              <textarea
                value={form.bio}
                onChange={(e) =>
                  updateField("bio", e.target.value)
                }
                rows={3}
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </label>

            <button
              onClick={saveProfile}
              disabled={saving}
              className="mt-5 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50"
            >
              {saving ? "..." : t.save}
            </button>
          </section>
        )}

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: t.school, value: profile.school },
            { label: t.city, value: profile.city },
            { label: t.country, value: profile.country },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="mt-3 text-lg font-semibold">
                {item.value || t.noData}
              </p>
            </div>
          ))}
        </section>

        {/* MY CONFERENCE APPLICATIONS */}
        <section className="mt-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold">{t.applications}</h2>

            <Link
              href="/conferences"
              className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
            >
              {t.conferences} →
            </Link>
          </div>

          {applicationMessage && (
            <div className="mt-4 rounded-xl border border-blue-400/20 bg-blue-400/10 p-4 text-sm text-blue-200">
              {applicationMessage}
            </div>
          )}

          {applications.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-12 text-center">
              <div className="text-4xl">🌍</div>

              <h3 className="mt-4 text-lg font-semibold">
                {t.noApplications}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                {t.noApplicationsText}
              </p>

              <Link
                href="/conferences"
                className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold hover:bg-blue-500"
              >
                {t.conferences}
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid gap-4">
              {applications.map((application) => {
                const location = [
                  application.city,
                  application.country,
                ]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <article
                    key={application.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <h3 className="text-lg font-bold">
                          {application.conferenceName}
                        </h3>

                        {location && (
                          <p className="mt-1 text-sm text-gray-400">
                            📍 {location}
                          </p>
                        )}

                        {(application.startDate || application.endDate) && (
                          <p className="mt-1 text-sm text-gray-400">
                            📅{" "}
                            {application.startDate
                              ? new Date(
                                  application.startDate
                                ).toLocaleDateString()
                              : ""}
                            {application.endDate
                              ? ` — ${new Date(
                                  application.endDate
                                ).toLocaleDateString()}`
                              : ""}
                          </p>
                        )}

                        <p className="mt-2 text-xs text-gray-500">
                          {t.appliedAt}:{" "}
                          {new Date(
                            application.created_at
                          ).toLocaleDateString()}
                        </p>
                      </div>

                      <span
                        className={`inline-flex w-fit shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                          applicationStatusStyles[application.status] ??
                          "border-white/10 bg-white/5 text-gray-300"
                        }`}
                      >
                        {applicationStatusLabels[application.status] ??
                          application.status}
                      </span>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      {application.conferenceSlug && (
                        <Link
                          href={`/conferences/${application.conferenceSlug}`}
                          className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-gray-200 transition hover:bg-white/5"
                        >
                          {t.openConference}
                        </Link>
                      )}

                      {application.status === "confirmation_required" && (
                        <button
                          type="button"
                          onClick={() =>
                            confirmParticipation(application.id)
                          }
                          disabled={
                            confirmingApplication === application.id
                          }
                          className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {confirmingApplication === application.id
                            ? t.confirming
                            : t.confirmParticipation}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { icon: "🏆", label: t.achievements },
            { icon: "🏛️", label: t.clubs },
            { icon: "⚙️", label: t.settings },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <span className="text-2xl">{item.icon}</span>

              <h3 className="mt-4 font-semibold">{item.label}</h3>

              <p className="mt-2 text-sm text-gray-500">{t.soon}</p>
            </div>
          ))}
        </section>

        <button
          onClick={logout}
          className="mt-10 rounded-xl border border-red-500/20 px-5 py-3 text-sm text-red-300 transition hover:bg-red-500/10"
        >
          {t.logout}
        </button>
      </div>
    </main>
  );
}
