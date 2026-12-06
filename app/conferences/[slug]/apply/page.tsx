
"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import Navbar from "../../../components/Navbar";
import { useLanguage } from "../../../i18n/LanguageProvider";
import { supabase } from "../../../../lib/supabase";

type Conference = {
  id: string;
  slug: string;
  name: string;
  registration_deadline: string | null;
};

type ExistingApplication = {
  id: string;
  status: string;
};

export default function DelegateApplicationPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params.slug;
  const { language } = useLanguage();

  const [conference, setConference] = useState<Conference | null>(null);
  const [email, setEmail] = useState("");
  const [existing, setExisting] = useState<ExistingApplication | null>(null);

  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [preferredCommittee, setPreferredCommittee] = useState("");
  const [munExperience, setMunExperience] = useState("");
  const [motivation, setMotivation] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const content = {
    ru: {
      loading: "Загружаем анкету...",
      unavailable: "Анкета недоступна",
      conferenceUnavailable: "Конференция не найдена или регистрация недоступна.",
      applicationCheckError: "Не удалось проверить существующую заявку.",
      backConferences: "← К конференциям",
      backConference: "← Назад к конференции",
      pageTitle: "Заявка делегата",
      deadline: "Дедлайн:",
      dateLocale: "ru-RU",
      alreadyApplied: "Ты уже подал заявку",
      currentStatus: "Текущий статус:",
      followStatus: "Следи за статусом заявки в своём аккаунте.",
      rejectedMessage:
        "Организаторы отклонили заявку. Если тебе нужно исправить данные, свяжись с организаторами.",
      profile: "Перейти в профиль",
      registrationClosed: "Регистрация на эту конференцию закрыта.",
      resubmitTitle: "Можно исправить и отправить заявку повторно",
      resubmitDescription:
        "Твоя предыдущая заявка имеет статус «{status}». Проверь свои ответы, исправь ошибки и отправь анкету заново. После отправки заявка снова попадёт на рассмотрение организаторам.",
      email: "Email",
      emailHint: "Email автоматически взят из твоего аккаунта MUNTRIA.",
      phone: "WhatsApp номер",
      phoneHint: "Укажи номер, по которому организаторы смогут связаться с тобой.",
      phonePlaceholder: "+77771234567",
      phoneError:
        "Укажи WhatsApp номер в международном формате, например +77771234567.",
      committee: "Предпочитаемый комитет",
      committeePlaceholder: "Например, UN Security Council",
      committeeError: "Укажи предпочитаемый комитет.",
      experience: "Опыт участия в MUN",
      experiencePlaceholder: "Выбери вариант",
      beginner: "Никогда не участвовал(а)",
      someExperience: "Участвовал(а) 1–3 раза",
      experienced: "Участвовал(а) более 3 раз",
      chairExperience: "Есть опыт в качестве Chair / Organizer",
      experienceError: "Выбери свой опыт участия в MUN.",
      motivation: "Мотивационное письмо",
      motivationPlaceholder:
        "Расскажи, почему ты хочешь принять участие в этой конференции...",
      motivationHint: "Минимум 30 символов. Максимум 3000.",
      motivationShort: "Мотивационное письмо должно содержать минимум 30 символов.",
      motivationLong: "Мотивационное письмо не должно превышать 3000 символов.",
      consent:
        "Отправляя заявку, ты подтверждаешь, что указанные контактные данные актуальны и организаторы могут использовать их для связи по вопросам участия в конференции. Информация о статусе заявки находится в личном кабинете (профиле).",
      submitting: "Отправляем заявку...",
      submit: "Отправить заявку",
      resubmit: "Исправить и отправить повторно",
      sessionExpired: "Твоя сессия завершилась. Войди в аккаунт заново.",
      registrationClosedError: "Регистрация на эту конференцию уже закрыта.",
      cannotResubmit: "Эту заявку нельзя отправить повторно.",
      duplicate: "Ты уже подавал заявку на эту конференцию.",
      permissionError:
        "Недостаточно прав для отправки заявки. Проверь настройки доступа.",
      submitError: "Не удалось отправить заявку. Попробуй ещё раз.",
      submitted: "Заявка успешно отправлена!",
      resubmitted: "Заявка исправлена и повторно отправлена на рассмотрение!",
      pending: "На рассмотрении",
      accepted: "Принята",
      rejected: "Отклонена",
      rejectedFinal: "Окончательно отклонена",
      waitlisted: "В резервном списке",
      confirmationRequired: "Требуется подтверждение участия",
      confirmed: "Участие подтверждено",
      withdrawn: "Заявка отозвана",
      noShow: "Не явился",
    },
    kz: {
      loading: "Өтінім нысаны жүктелуде...",
      unavailable: "Өтінім нысаны қолжетімсіз",
      conferenceUnavailable: "Конференция табылмады немесе тіркелу қолжетімсіз.",
      applicationCheckError: "Бар өтінімді тексеру мүмкін болмады.",
      backConferences: "← Конференцияларға оралу",
      backConference: "← Конференцияға оралу",
      pageTitle: "Делегат өтінімі",
      deadline: "Соңғы мерзім:",
      dateLocale: "kk-KZ",
      alreadyApplied: "Сіз өтінім жіберіп қойдыңыз",
      currentStatus: "Ағымдағы мәртебе:",
      followStatus: "Өтінім мәртебесін жеке кабинетіңізден бақылай аласыз.",
      rejectedMessage:
        "Ұйымдастырушылар өтінімді қабылдамады. Деректерді түзету қажет болса, ұйымдастырушылармен байланысыңыз.",
      profile: "Профильге өту",
      registrationClosed: "Бұл конференцияға тіркелу жабылды.",
      resubmitTitle: "Өтінімді түзетіп, қайта жіберуге болады",
      resubmitDescription:
        "Алдыңғы өтініміңіздің мәртебесі: «{status}». Жауаптарыңызды тексеріп, қателерді түзетіп, нысанды қайта жіберіңіз. Өтінім ұйымдастырушылардың қарауына қайта жіберіледі.",
      email: "Email",
      emailHint: "Email MUNTRIA аккаунтыңыздан автоматты түрде алынды.",
      phone: "WhatsApp нөмірі",
      phoneHint: "Ұйымдастырушылар сізбен байланыса алатын нөмірді көрсетіңіз.",
      phonePlaceholder: "+77771234567",
      phoneError:
        "WhatsApp нөмірін халықаралық форматта көрсетіңіз, мысалы +77771234567.",
      committee: "Қалаған комитет",
      committeePlaceholder: "Мысалы, UN Security Council",
      committeeError: "Қалаған комитетті көрсетіңіз.",
      experience: "MUN тәжірибесі",
      experiencePlaceholder: "Нұсқаны таңдаңыз",
      beginner: "Бұрын қатыспағанмын",
      someExperience: "1–3 рет қатыстым",
      experienced: "3 реттен көп қатыстым",
      chairExperience: "Chair / Organizer ретінде тәжірибем бар",
      experienceError: "MUN тәжірибеңізді таңдаңыз.",
      motivation: "Мотивациялық хат",
      motivationPlaceholder:
        "Осы конференцияға не үшін қатысқыңыз келетінін жазыңыз...",
      motivationHint: "Кемінде 30 таңба. Ең көбі 3000.",
      motivationShort: "Мотивациялық хат кемінде 30 таңбадан тұруы керек.",
      motivationLong: "Мотивациялық хат 3000 таңбадан аспауы керек.",
      consent:
        "Өтінімді жіберу арқылы сіз көрсетілген байланыс деректерінің дұрыс екенін және ұйымдастырушылардың конференцияға қатысу мәселелері бойынша сізбен байланыса алатынын растайсыз. Өтінім мәртебесі жеке кабинетте көрсетіледі.",
      submitting: "Өтінім жіберілуде...",
      submit: "Өтінімді жіберу",
      resubmit: "Түзетіп, қайта жіберу",
      sessionExpired: "Сессияңыз аяқталды. Аккаунтыңызға қайта кіріңіз.",
      registrationClosedError: "Бұл конференцияға тіркелу жабылды.",
      cannotResubmit: "Бұл өтінімді қайта жіберу мүмкін емес.",
      duplicate: "Сіз бұл конференцияға өтінім жіберіп қойғансыз.",
      permissionError:
        "Өтінімді жіберуге құқық жеткіліксіз. Қолжетімділік параметрлерін тексеріңіз.",
      submitError: "Өтінімді жіберу мүмкін болмады. Қайталап көріңіз.",
      submitted: "Өтінім сәтті жіберілді!",
      resubmitted: "Өтінім түзетіліп, қайта қарауға жіберілді!",
      pending: "Қарастырылуда",
      accepted: "Қабылданды",
      rejected: "Қабылданбады",
      rejectedFinal: "Түпкілікті қабылданбады",
      waitlisted: "Күту тізімінде",
      confirmationRequired: "Қатысуды растау қажет",
      confirmed: "Қатысу расталды",
      withdrawn: "Өтінім қайтарылды",
      noShow: "Қатыспады",
    },
    en: {
      loading: "Loading application form...",
      unavailable: "Application form unavailable",
      conferenceUnavailable: "Conference not found or registration is unavailable.",
      applicationCheckError: "Could not check your existing application.",
      backConferences: "← Back to conferences",
      backConference: "← Back to conference",
      pageTitle: "Delegate Application",
      deadline: "Deadline:",
      dateLocale: "en-US",
      alreadyApplied: "You have already applied",
      currentStatus: "Current status:",
      followStatus: "You can track your application status in your account.",
      rejectedMessage:
        "The organizers rejected your application. If you need to correct your information, contact the organizers.",
      profile: "Go to profile",
      registrationClosed: "Registration for this conference is closed.",
      resubmitTitle: "You can edit and resubmit your application",
      resubmitDescription:
        "Your previous application has the status “{status}”. Review your answers, correct any mistakes, and submit the form again. Your application will be sent to the organizers for review.",
      email: "Email",
      emailHint: "Your email was automatically taken from your MUNTRIA account.",
      phone: "WhatsApp number",
      phoneHint: "Enter a number that the organizers can use to contact you.",
      phonePlaceholder: "+77771234567",
      phoneError:
        "Enter your WhatsApp number in international format, for example +77771234567.",
      committee: "Preferred committee",
      committeePlaceholder: "For example, UN Security Council",
      committeeError: "Enter your preferred committee.",
      experience: "MUN experience",
      experiencePlaceholder: "Choose an option",
      beginner: "I have never participated",
      someExperience: "I have participated 1–3 times",
      experienced: "I have participated more than 3 times",
      chairExperience: "I have experience as a Chair / Organizer",
      experienceError: "Select your MUN experience.",
      motivation: "Motivation letter",
      motivationPlaceholder:
        "Tell us why you want to participate in this conference...",
      motivationHint: "Minimum 30 characters. Maximum 3000.",
      motivationShort: "Your motivation letter must contain at least 30 characters.",
      motivationLong: "Your motivation letter must not exceed 3000 characters.",
      consent:
        "By submitting this application, you confirm that your contact details are accurate and that the organizers may use them to contact you about your participation. You can find your application status in your profile.",
      submitting: "Submitting application...",
      submit: "Submit application",
      resubmit: "Edit and resubmit",
      sessionExpired: "Your session has expired. Please sign in again.",
      registrationClosedError: "Registration for this conference has already closed.",
      cannotResubmit: "This application cannot be resubmitted.",
      duplicate: "You have already applied for this conference.",
      permissionError:
        "You do not have permission to submit this application. Check the access settings.",
      submitError: "Could not submit your application. Please try again.",
      submitted: "Application submitted successfully!",
      resubmitted: "Your application has been updated and resubmitted for review!",
      pending: "Under review",
      accepted: "Accepted",
      rejected: "Rejected",
      rejectedFinal: "Finally rejected",
      waitlisted: "Waitlisted",
      confirmationRequired: "Confirmation required",
      confirmed: "Participation confirmed",
      withdrawn: "Application withdrawn",
      noShow: "Did not attend",
    },
  };

  const text = content[language] ?? content.en;

  useEffect(() => {
    let active = true;

    async function loadPage() {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (authError || !user) {
        router.replace("/login");
        return;
      }

      setEmail(user.email || "");

      const { data: conferenceData, error: conferenceError } =
        await supabase
          .from("conferences")
          .select("id, slug, name, registration_deadline")
          .eq("slug", slug)
          .eq("status", "published")
          .maybeSingle();

      if (!active) return;

      if (conferenceError || !conferenceData) {
        setError(text.conferenceUnavailable);
        setLoading(false);
        return;
      }

      setConference(conferenceData);

      const { data: applicationData, error: applicationError } =
        await supabase
          .from("conference_registrations")
          .select(
            "id, status, whatsapp_phone, preferred_committee, mun_experience, motivation"
          )
          .eq("conference_id", conferenceData.id)
          .eq("user_id", user.id)
          .maybeSingle();

      if (!active) return;

      if (applicationError) {
        console.error("APPLICATION CHECK ERROR:", applicationError);
        setError(text.applicationCheckError);
        setLoading(false);
        return;
      }

      if (applicationData) {
        setExisting({
          id: applicationData.id,
          status: applicationData.status,
        });

        setWhatsappPhone(applicationData.whatsapp_phone || "");
        setPreferredCommittee(applicationData.preferred_committee || "");
        setMunExperience(applicationData.mun_experience || "");
        setMotivation(applicationData.motivation || "");
      }

      setLoading(false);
    }

    if (slug) loadPage();

    return () => {
      active = false;
    };
  }, [slug, router, language]);

  const registrationClosed =
    !!conference?.registration_deadline &&
    new Date(`${conference.registration_deadline}T23:59:59`) < new Date();

  const canResubmit =
    existing?.status === "rejected" || existing?.status === "withdrawn";

  function getStatusLabel(status: string) {
    switch (status) {
      case "pending":
        return text.pending;
      case "accepted":
        return text.accepted;
      case "rejected":
        return text.rejected;
      case "rejected_final":
        return text.rejectedFinal;
      case "waitlisted":
        return text.waitlisted;
      case "confirmation_required":
        return text.confirmationRequired;
      case "confirmed":
        return text.confirmed;
      case "withdrawn":
        return text.withdrawn;
      case "no_show":
        return text.noShow;
      default:
        return status;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!conference) return;

    setError("");
    setSuccess("");

    const phone = whatsappPhone.trim();

    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      setError(text.phoneError);
      return;
    }

    if (!preferredCommittee.trim()) {
      setError(text.committeeError);
      return;
    }

    if (!munExperience) {
      setError(text.experienceError);
      return;
    }

    if (motivation.trim().length < 30) {
      setError(text.motivationShort);
      return;
    }

    if (motivation.trim().length > 3000) {
      setError(text.motivationLong);
      return;
    }

    if (registrationClosed) {
      setError(text.registrationClosedError);
      return;
    }

    setSubmitting(true);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setError(text.sessionExpired);
      setSubmitting(false);
      return;
    }

    const applicationData = {
      email: user.email || email,
      whatsapp_phone: phone,
      preferred_committee: preferredCommittee.trim(),
      mun_experience: munExperience,
      motivation: motivation.trim(),
      status: "pending",
      updated_at: new Date().toISOString(),
    };

    let submitError = null;

    if (existing) {
      if (!canResubmit) {
        setError(text.cannotResubmit);
        setSubmitting(false);
        return;
      }

      const { error: updateError } = await supabase
        .from("conference_registrations")
        .update(applicationData)
        .eq("id", existing.id)
        .eq("user_id", user.id)
        .in("status", ["rejected", "withdrawn"]);

      submitError = updateError;
    } else {
      const { error: insertError } = await supabase
        .from("conference_registrations")
        .insert({
          conference_id: conference.id,
          user_id: user.id,
          ...applicationData,
        });

      submitError = insertError;
    }

    if (submitError) {
      console.error("APPLICATION SUBMIT ERROR:", submitError);

      if (submitError.code === "23505") {
        setError(text.duplicate);
      } else if (submitError.code === "42501") {
        setError(text.permissionError);
      } else {
        setError(text.submitError);
      }

      setSubmitting(false);
      return;
    }

    setSuccess(existing ? text.resubmitted : text.submitted);

    setExisting({
      id: existing?.id || "new",
      status: "pending",
    });

    setSubmitting(false);
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-blue-500";

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080d18] text-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-20 text-gray-400">
          {text.loading}
        </div>
      </main>
    );
  }

  if (!conference) {
    return (
      <main className="min-h-screen bg-[#080d18] text-white">
        <Navbar />
        <div className="mx-auto max-w-3xl px-6 py-20">
          <h1 className="text-2xl font-bold">{text.unavailable}</h1>
          <p className="mt-4 text-gray-400">
            {error || text.conferenceUnavailable}
          </p>
          <Link
            href="/conferences"
            className="mt-6 inline-block text-blue-400 hover:text-blue-300"
          >
            {text.backConferences}
          </Link>
        </div>
      </main>
    );
  }

  const showForm = !existing || canResubmit;

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <Navbar />

      <section className="mx-auto max-w-3xl px-6 py-12">
        <Link
          href={`/conferences/${conference.slug}`}
          className="text-sm text-blue-400 hover:text-blue-300"
        >
          {text.backConference}
        </Link>

        <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6 md:p-10">
          <p className="text-sm font-medium text-blue-400">
            MUNTRIA DELEGATE APPLICATION
          </p>

          <h1 className="mt-3 text-3xl font-bold">
            {text.pageTitle}
          </h1>

          <p className="mt-3 text-gray-400">{conference.name}</p>

          {conference.registration_deadline && (
            <p className="mt-3 text-sm text-gray-500">
              {text.deadline}{" "}
              {new Date(
                `${conference.registration_deadline}T12:00:00`
              ).toLocaleDateString(text.dateLocale)}
            </p>
          )}

          {existing && !showForm && (
            <div className="mt-8 rounded-2xl border border-blue-500/20 bg-blue-500/10 p-6">
              <h2 className="text-xl font-semibold">
                {text.alreadyApplied}
              </h2>

              <p className="mt-3 text-gray-300">
                {text.currentStatus}{" "}
                <span className="font-semibold text-blue-300">
                  {getStatusLabel(existing.status)}
                </span>
              </p>

              <p className="mt-2 text-sm text-gray-400">
                {existing.status === "rejected"
                  ? text.rejectedMessage
                  : text.followStatus}
              </p>

              <Link
                href="/profile"
                className="mt-5 inline-block rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
              >
                {text.profile}
              </Link>
            </div>
          )}

          {showForm && registrationClosed && (
            <div className="mt-8 rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-red-300">
              {text.registrationClosed}
            </div>
          )}

          {showForm && !registrationClosed && (
            <>
              {canResubmit && existing && (
                <div className="mt-8 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-5">
                  <h2 className="font-semibold text-yellow-300">
                    {text.resubmitTitle}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-gray-300">
                    {text.resubmitDescription.replace(
                      "{status}",
                      getStatusLabel(existing.status)
                    )}
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                <div>
                  <label className="text-sm font-medium text-gray-300">
                    {text.email}
                  </label>
                  <input
                    type="email"
                    value={email}
                    readOnly
                    className={`${inputClass} cursor-not-allowed opacity-70`}
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    {text.emailHint}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-300">
                    {text.phone} *
                  </label>
                  <input
                    type="tel"
                    value={whatsappPhone}
                    onChange={(e) => setWhatsappPhone(e.target.value)}
                    placeholder={text.phonePlaceholder}
                    required
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    {text.phoneHint}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-300">
                    {text.committee} *
                  </label>
                  <input
                    type="text"
                    value={preferredCommittee}
                    onChange={(e) => setPreferredCommittee(e.target.value)}
                    placeholder={text.committeePlaceholder}
                    required
                    maxLength={100}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-300">
                    {text.experience} *
                  </label>
                  <select
                    value={munExperience}
                    onChange={(e) => setMunExperience(e.target.value)}
                    required
                    className={inputClass}
                  >
                    <option value="" className="bg-[#111827]">
                      {text.experiencePlaceholder}
                    </option>
                    <option value="beginner" className="bg-[#111827]">
                      {text.beginner}
                    </option>
                    <option value="some_experience" className="bg-[#111827]">
                      {text.someExperience}
                    </option>
                    <option value="experienced" className="bg-[#111827]">
                      {text.experienced}
                    </option>
                    <option value="chair_experience" className="bg-[#111827]">
                      {text.chairExperience}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-300">
                    {text.motivation} *
                  </label>
                  <textarea
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    placeholder={text.motivationPlaceholder}
                    required
                    minLength={30}
                    maxLength={3000}
                    rows={6}
                    className={`${inputClass} resize-y`}
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    {text.motivationHint}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#111827] p-4">
                  <p className="text-sm leading-6 text-gray-400">
                    {text.consent}
                  </p>
                </div>

                {error && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
                    {success}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting
                    ? text.submitting
                    : canResubmit
                      ? text.resubmit
                      : text.submit}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
