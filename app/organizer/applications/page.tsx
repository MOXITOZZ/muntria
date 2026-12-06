
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import { supabase } from "../../../lib/supabase";

type RegistrationStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "rejected_final"
  | "waitlisted"
  | "confirmation_required"
  | "confirmed"
  | "withdrawn"
  | "no_show";

type Registration = {
  id: string;
  conference_id: string;
  user_id: string;
  email: string | null;
  whatsapp_phone: string;
  preferred_committee: string | null;
  mun_experience: string | null;
  motivation: string | null;
  status: RegistrationStatus;
  created_at: string;
};

type Conference = {
  id: string;
  name: string;
};

type Profile = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  username: string | null;
  school: string | null;
  city: string | null;
};

type FilterStatus = "all" | RegistrationStatus;

const statusLabels: Record<RegistrationStatus, string> = {
  pending: "На рассмотрении",
  accepted: "Принята",
  rejected: "Отклонена — можно подать снова",
  rejected_final: "Отклонена окончательно",
  waitlisted: "Резерв",
  confirmation_required: "Ожидает подтверждения",
  confirmed: "Участие подтверждено",
  withdrawn: "Отозвана",
  no_show: "Не явился",
};

const statusStyles: Record<RegistrationStatus, string> = {
  pending: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  accepted: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  rejected: "bg-red-500/10 text-red-300 border-red-500/20",
  rejected_final: "bg-red-500/20 text-red-200 border-red-500/40",
  waitlisted: "bg-purple-500/10 text-purple-300 border-purple-500/20",
  confirmation_required: "bg-blue-500/10 text-blue-300 border-blue-500/20",
  confirmed: "bg-green-500/10 text-green-300 border-green-500/20",
  withdrawn: "bg-white/10 text-gray-400 border-white/10",
  no_show: "bg-orange-500/10 text-orange-300 border-orange-500/20",
};

const statusOptions: RegistrationStatus[] = [
  "pending",
  "accepted",
  "rejected",
  "rejected_final",
  "waitlisted",
  "confirmation_required",
  "confirmed",
  "withdrawn",
  "no_show",
];

export default function OrganizerApplicationsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [conferences, setConferences] = useState<Conference[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);

  const [selectedConference, setSelectedConference] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState<FilterStatus>("all");
  const [search, setSearch] = useState("");

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedRegistration, setSelectedRegistration] =
    useState<Registration | null>(null);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("platform_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "platform_admin")
        .maybeSingle();

      if (adminError) {
        throw new Error(adminError.message);
      }

      const { data: registrationData, error: registrationError } =
        await supabase
          .from("conference_registrations")
          .select(
            "id, conference_id, user_id, email, whatsapp_phone, preferred_committee, mun_experience, motivation, status, created_at"
          )
          .order("created_at", { ascending: false });

      if (registrationError) {
        throw new Error(registrationError.message);
      }

      const loadedRegistrations =
        (registrationData || []) as Registration[];

      setRegistrations(loadedRegistrations);

      const conferenceIds = [
        ...new Set(loadedRegistrations.map((item) => item.conference_id)),
      ];

      if (conferenceIds.length > 0) {
        const { data: conferenceData, error: conferenceError } =
          await supabase
            .from("conferences")
            .select("id, name")
            .in("id", conferenceIds);

        if (conferenceError) {
          throw new Error(conferenceError.message);
        }

        setConferences((conferenceData || []) as Conference[]);
      } else {
        setConferences([]);
      }

      const userIds = [
        ...new Set(loadedRegistrations.map((item) => item.user_id)),
      ];

      if (userIds.length > 0) {
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("id, first_name, last_name, username, school, city")
          .in("id", userIds);

        if (profileError) {
          console.error("Ошибка загрузки профилей:", profileError.message);
          setProfiles([]);
        } else {
          setProfiles((profileData || []) as Profile[]);
        }
      } else {
        setProfiles([]);
      }

      if (!admin && loadedRegistrations.length === 0) {
        setRegistrations([]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось загрузить заявки"
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const conferenceMap = useMemo(() => {
    return new Map(conferences.map((item) => [item.id, item.name]));
  }, [conferences]);

  const profileMap = useMemo(() => {
    return new Map(profiles.map((item) => [item.id, item]));
  }, [profiles]);

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((registration) => {
      const matchesConference =
        selectedConference === "all" ||
        registration.conference_id === selectedConference;

      const matchesStatus =
        selectedStatus === "all" ||
        registration.status === selectedStatus;

      const profile = profileMap.get(registration.user_id);

      const fullName = profile
        ? `${profile.first_name || ""} ${profile.last_name || ""}`.trim()
        : "";

      const searchText = [
        fullName,
        profile?.username || "",
        registration.email || "",
        registration.whatsapp_phone || "",
        conferenceMap.get(registration.conference_id) || "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      return matchesConference && matchesStatus && matchesSearch;
    });
  }, [
    registrations,
    selectedConference,
    selectedStatus,
    search,
    profileMap,
    conferenceMap,
  ]);

  const pendingCount = registrations.filter(
    (item) => item.status === "pending"
  ).length;

  const acceptedCount = registrations.filter(
    (item) => item.status === "accepted"
  ).length;

  const confirmedCount = registrations.filter(
    (item) => item.status === "confirmed"
  ).length;

  const finalRejectedCount = registrations.filter(
    (item) => item.status === "rejected_final"
  ).length;

  async function updateStatus(
    registrationId: string,
    newStatus: RegistrationStatus
  ) {
    setUpdatingId(registrationId);
    setError("");

    try {
      const { error: updateError } = await supabase
        .from("conference_registrations")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", registrationId);

      if (updateError) {
        throw new Error(updateError.message);
      }

      setRegistrations((previous) =>
        previous.map((item) =>
          item.id === registrationId
            ? { ...item, status: newStatus }
            : item
        )
      );

      setSelectedRegistration((previous) =>
        previous?.id === registrationId
          ? { ...previous, status: newStatus }
          : previous
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось изменить статус заявки"
      );
    } finally {
      setUpdatingId(null);
    }
  }

  function getDelegateName(registration: Registration) {
    const profile = profileMap.get(registration.user_id);

    if (!profile) {
      return "Имя не указано";
    }

    const name =
      `${profile.first_name || ""} ${profile.last_name || ""}`.trim();

    return name || (profile.username ? `@${profile.username}` : "Имя не указано");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d18] text-white">
        Загружаем заявки делегатов...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-7xl px-6 py-12">
        <Link
          href="/organizer"
          className="text-sm text-gray-400 transition hover:text-white"
        >
          ← Назад в кабинет организатора
        </Link>

        <div className="mt-8">
          <p className="text-sm uppercase tracking-[0.2em] text-blue-400">
            MUNTRIA ORGANIZER CENTER
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Заявки делегатов
          </h1>

          <p className="mt-3 max-w-2xl text-gray-400">
            Просматривай анкеты участников, связывайся с делегатами
            и управляй их регистрацией на свои конференции.
          </p>
        </div>

        {/* STATISTICS */}

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm text-gray-400">Всего заявок</p>
            <p className="mt-3 text-3xl font-bold">
              {registrations.length}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-5">
            <p className="text-sm text-gray-400">На рассмотрении</p>
            <p className="mt-3 text-3xl font-bold text-amber-300">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-5">
            <p className="text-sm text-gray-400">Принято</p>
            <p className="mt-3 text-3xl font-bold text-emerald-300">
              {acceptedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-blue-500/20 bg-blue-500/[0.04] p-5">
            <p className="text-sm text-gray-400">Подтвердили участие</p>
            <p className="mt-3 text-3xl font-bold text-blue-300">
              {confirmedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.04] p-5">
            <p className="text-sm text-gray-400">Отклонены окончательно</p>
            <p className="mt-3 text-3xl font-bold text-red-300">
              {finalRejectedCount}
            </p>
          </div>
        </div>

        {/* FILTERS */}

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <h2 className="text-lg font-bold">Фильтры заявок</h2>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Поиск делегата
              </label>

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Имя, email, телефон..."
                className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none transition focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Конференция
              </label>

              <select
                value={selectedConference}
                onChange={(event) =>
                  setSelectedConference(event.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="all">Все конференции</option>

                {conferences.map((conference) => (
                  <option key={conference.id} value={conference.id}>
                    {conference.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Статус заявки
              </label>

              <select
                value={selectedStatus}
                onChange={(event) =>
                  setSelectedStatus(event.target.value as FilterStatus)
                }
                className="w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="all">Все статусы</option>

                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {statusLabels[status]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* APPLICATIONS LIST */}

        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">
              Список заявок
            </h2>

            <button
              onClick={loadApplications}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              ↻ Обновить
            </button>
          </div>

          {filteredRegistrations.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center">
              <div className="text-4xl">📋</div>

              <h3 className="mt-5 text-xl font-semibold">
                Заявок пока нет
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Когда делегаты начнут подавать заявки,
                они появятся здесь.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {filteredRegistrations.map((registration) => (
                <article
                  key={registration.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-blue-500/30 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold">
                          {getDelegateName(registration)}
                        </h3>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                            statusStyles[registration.status]
                          }`}
                        >
                          {statusLabels[registration.status]}
                        </span>
                      </div>

                      <p className="mt-2 text-sm text-blue-300">
                        {conferenceMap.get(registration.conference_id) ||
                          "Конференция"}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-400">
                        <span>
                          ✉️ {registration.email || "Email не указан"}
                        </span>

                        <span>
                          📱 {registration.whatsapp_phone}
                        </span>
                      </div>

                      <p className="mt-3 text-xs text-gray-500">
                        Подана:{" "}
                        {new Date(registration.created_at).toLocaleString(
                          "ru-RU"
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          setSelectedRegistration(registration)
                        }
                        className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/[0.06]"
                      >
                        Открыть анкету
                      </button>

                      <select
                        value={registration.status}
                        disabled={updatingId === registration.id}
                        onChange={(event) =>
                          updateStatus(
                            registration.id,
                            event.target.value as RegistrationStatus
                          )
                        }
                        className="max-w-full rounded-xl border border-white/10 bg-[#080d18] px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {statusLabels[status]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {error && (
          <div className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            Ошибка: {error}
          </div>
        )}
      </section>

      {/* DELEGATE APPLICATION MODAL */}

      {selectedRegistration && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4"
          onClick={() => setSelectedRegistration(null)}
        >
          <div
            className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#101827] p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-blue-400">
                  DELEGATE APPLICATION
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  {getDelegateName(selectedRegistration)}
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  {conferenceMap.get(
                    selectedRegistration.conference_id
                  ) || "Конференция"}
                </p>
              </div>

              <button
                onClick={() => setSelectedRegistration(null)}
                className="rounded-lg px-3 py-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="mt-7 space-y-5">
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  Email
                </p>

                <a
                  href={`mailto:${selectedRegistration.email || ""}`}
                  className="mt-1 block break-all text-blue-300 hover:underline"
                >
                  {selectedRegistration.email || "Не указан"}
                </a>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  WhatsApp
                </p>

                <a
                  href={`https://wa.me/${selectedRegistration.whatsapp_phone.replace(
                    /\D/g,
                    ""
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block text-emerald-300 hover:underline"
                >
                  {selectedRegistration.whatsapp_phone}
                </a>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  Школа
                </p>

                <p className="mt-1 text-white">
                  {profileMap.get(selectedRegistration.user_id)?.school ||
                    "Не указана"}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  Город
                </p>

                <p className="mt-1 text-white">
                  {profileMap.get(selectedRegistration.user_id)?.city ||
                    "Не указан"}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  Предпочитаемый комитет
                </p>

                <p className="mt-1 text-white">
                  {selectedRegistration.preferred_committee ||
                    "Не указан"}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  Опыт участия в MUN
                </p>

                <p className="mt-1 text-white">
                  {selectedRegistration.mun_experience || "Не указан"}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  Мотивационное письмо
                </p>

                <div className="mt-2 whitespace-pre-wrap rounded-xl border border-white/10 bg-black/20 p-4 text-sm leading-7 text-gray-300">
                  {selectedRegistration.motivation ||
                    "Мотивационное письмо отсутствует."}
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  Статус заявки
                </p>

                <select
                  value={selectedRegistration.status}
                  disabled={updatingId === selectedRegistration.id}
                  onChange={(event) =>
                    updateStatus(
                      selectedRegistration.id,
                      event.target.value as RegistrationStatus
                    )
                  }
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#080d18] px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {statusLabels[status]}
                    </option>
                  ))}
                </select>

                {selectedRegistration.status === "rejected_final" && (
                  <p className="mt-2 text-sm text-red-300">
                    Делегат не сможет подать повторную заявку на эту конференцию.
                  </p>
                )}

                {selectedRegistration.status === "rejected" && (
                  <p className="mt-2 text-sm text-gray-400">
                    Делегат сможет исправить анкету и отправить её повторно.
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => setSelectedRegistration(null)}
              className="mt-7 w-full rounded-xl border border-white/10 px-5 py-3 font-semibold transition hover:bg-white/[0.06]"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
