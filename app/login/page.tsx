
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { useLanguage } from "../i18n/LanguageProvider";

type Mode = "login" | "register" | "forgot";

export default function LoginPage() {
  const router = useRouter();
  const { language } = useLanguage();

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const text = {
    ru: {
      title: "Добро пожаловать",
      subtitle: "Войди в свой аккаунт MUNTRIA",
      registerTitle: "Создай свой аккаунт",
      registerSubtitle: "Стань частью международного MUN-сообщества",
      forgotTitle: "Восстановление пароля",
      forgotSubtitle: "Укажи почту, и мы отправим ссылку для смены пароля",
      email: "Электронная почта",
      password: "Пароль",
      login: "Войти",
      register: "Создать аккаунт",
      sendLink: "Отправить ссылку",
      forgot: "Забыли пароль?",
      noAccount: "Ещё нет аккаунта?",
      haveAccount: "Уже есть аккаунт?",
      switchRegister: "Зарегистрироваться",
      switchLogin: "Войти",
      backLogin: "Вернуться ко входу",
      loading: "Подожди...",
      success: "Аккаунт создан! Проверь почту и подтверди регистрацию.",
      resetSent: "Если аккаунт с такой почтой существует, мы отправили ссылку для восстановления. Проверь входящие и папку «Спам».",
      passwordError: "Пароль должен содержать минимум 6 символов.",
      back: "На главную",
    },
    kz: {
      title: "Қош келдің!",
      subtitle: "MUNTRIA аккаунтыңа кір",
      registerTitle: "Аккаунтыңды жаса",
      registerSubtitle: "Халықаралық MUN қауымдастығына қосыл",
      forgotTitle: "Құпиясөзді қалпына келтіру",
      forgotSubtitle: "Электрондық поштаңды енгіз, біз сілтеме жібереміз",
      email: "Электрондық пошта",
      password: "Құпиясөз",
      login: "Кіру",
      register: "Аккаунт жасау",
      sendLink: "Сілтемені жіберу",
      forgot: "Құпиясөзді ұмыттың ба?",
      noAccount: "Аккаунтың жоқ па?",
      haveAccount: "Аккаунтың бар ма?",
      switchRegister: "Тіркелу",
      switchLogin: "Кіру",
      backLogin: "Кіруге оралу",
      loading: "Күте тұр...",
      success: "Аккаунт жасалды! Поштаңды тексеріп, тіркелуді раста.",
      resetSent: "Егер мұндай пошта тіркелген болса, қалпына келтіру сілтемесі жіберілді. Кіріс жәшігін және спамды тексер.",
      passwordError: "Құпиясөз кемінде 6 таңбадан тұруы керек.",
      back: "Басты бетке",
    },
    en: {
      title: "Welcome back",
      subtitle: "Sign in to your MUNTRIA account",
      registerTitle: "Create your account",
      registerSubtitle: "Join the international MUN community",
      forgotTitle: "Reset your password",
      forgotSubtitle: "Enter your email and we'll send you a recovery link",
      email: "Email address",
      password: "Password",
      login: "Sign in",
      register: "Create account",
      sendLink: "Send recovery link",
      forgot: "Forgot password?",
      noAccount: "Don't have an account?",
      haveAccount: "Already have an account?",
      switchRegister: "Sign up",
      switchLogin: "Sign in",
      backLogin: "Back to sign in",
      loading: "Please wait...",
      success: "Account created! Check your email to confirm your registration.",
      resetSent: "If an account with that email exists, a recovery link has been sent. Check your inbox and spam folder.",
      passwordError: "Password must contain at least 6 characters.",
      back: "Back to home",
    },
  };

  const t = text[language] ?? text.en;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });

        if (error) throw error;
        setMessage(t.resetSent);
        return;
      }

      if (password.length < 6) {
        setError(t.passwordError);
        return;
      }

      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (error) throw error;

        if (data.session) {
          router.push("/");
          router.refresh();
        } else {
          setMessage(t.success);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.push("/");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function changeMode(nextMode: Mode) {
    setMode(nextMode);
    setError("");
    setMessage("");
    setPassword("");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080b14] px-6 py-12 text-white">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-10 block text-center text-3xl font-black tracking-widest"
        >
          MUNTRIA<span className="text-blue-500">.</span>
        </Link>

        <div className="rounded-3xl border border-white/10 bg-[#111827] p-8 shadow-2xl sm:p-10">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold">
              {mode === "register"
                ? t.registerTitle
                : mode === "forgot"
                ? t.forgotTitle
                : t.title}
            </h1>
            <p className="mt-3 text-sm text-gray-400">
              {mode === "register"
                ? t.registerSubtitle
                : mode === "forgot"
                ? t.forgotSubtitle
                : t.subtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                {t.email}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-white outline-none transition focus:border-blue-500"
              />
            </div>

            {mode !== "forgot" && (
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  {t.password}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-white outline-none transition focus:border-blue-500"
                />
              </div>
            )}

            {mode === "login" && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => changeMode("forgot")}
                  className="text-sm text-blue-400 transition hover:text-blue-300"
                >
                  {t.forgot}
                </button>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-300">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? t.loading
                : mode === "register"
                ? t.register
                : mode === "forgot"
                ? t.sendLink
                : t.login}
            </button>
          </form>

          <div className="mt-7 text-center text-sm text-gray-400">
            {mode === "forgot" ? (
              <button
                onClick={() => changeMode("login")}
                className="font-semibold text-blue-400 transition hover:text-blue-300"
              >
                {t.backLogin}
              </button>
            ) : (
              <>
                {mode === "register" ? t.haveAccount : t.noAccount}
                <button
                  onClick={() =>
                    changeMode(mode === "register" ? "login" : "register")
                  }
                  className="ml-2 font-semibold text-blue-400 transition hover:text-blue-300"
                >
                  {mode === "register" ? t.switchLogin : t.switchRegister}
                </button>
              </>
            )}
          </div>
        </div>

        <Link
          href="/"
          className="mt-7 block text-center text-sm text-gray-500 transition hover:text-white"
        >
          ← {t.back}
        </Link>
      </div>
    </main>
  );
}
