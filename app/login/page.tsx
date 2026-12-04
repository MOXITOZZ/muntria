
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { useLanguage } from "../i18n/LanguageProvider";

export default function LoginPage() {
  const router = useRouter();
  const { language } = useLanguage();

  const [isRegister, setIsRegister] = useState(false);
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
      email: "Электронная почта",
      password: "Пароль",
      login: "Войти",
      register: "Создать аккаунт",
      noAccount: "Ещё нет аккаунта?",
      haveAccount: "Уже есть аккаунт?",
      switchRegister: "Зарегистрироваться",
      switchLogin: "Войти",
      loading: "Подожди...",
      success: "Аккаунт создан! Проверь почту и подтверди регистрацию.",
      passwordError: "Пароль должен содержать минимум 6 символов.",
      back: "На главную",
    },
    kz: {
      title: "Қош келдің!",
      subtitle: "MUNTRIA аккаунтыңа кір",
      registerTitle: "Аккаунтыңды жаса",
      registerSubtitle: "Халықаралық MUN қауымдастығына қосыл",
      email: "Электрондық пошта",
      password: "Құпиясөз",
      login: "Кіру",
      register: "Аккаунт жасау",
      noAccount: "Аккаунтың жоқ па?",
      haveAccount: "Аккаунтың бар ма?",
      switchRegister: "Тіркелу",
      switchLogin: "Кіру",
      loading: "Күте тұр...",
      success: "Аккаунт жасалды! Поштаңды тексеріп, тіркелуді раста.",
      passwordError: "Құпиясөз кемінде 6 таңбадан тұруы керек.",
      back: "Басты бетке",
    },
    en: {
      title: "Welcome back",
      subtitle: "Sign in to your MUNTRIA account",
      registerTitle: "Create your account",
      registerSubtitle: "Join the international MUN community",
      email: "Email address",
      password: "Password",
      login: "Sign in",
      register: "Create account",
      noAccount: "Don't have an account?",
      haveAccount: "Already have an account?",
      switchRegister: "Sign up",
      switchLogin: "Sign in",
      loading: "Please wait...",
      success: "Account created! Check your email to confirm your registration.",
      passwordError: "Password must contain at least 6 characters.",
      back: "Back to home",
    },
  };

  const t = text[language];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMessage("");

    if (password.length < 6) {
      setError(t.passwordError);
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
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
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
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
              {isRegister ? t.registerTitle : t.title}
            </h1>

            <p className="mt-3 text-sm text-gray-400">
              {isRegister ? t.registerSubtitle : t.subtitle}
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
              {loading ? t.loading : isRegister ? t.register : t.login}
            </button>
          </form>

          <div className="mt-7 text-center text-sm text-gray-400">
            {isRegister ? t.haveAccount : t.noAccount}

            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
                setMessage("");
              }}
              className="ml-2 font-semibold text-blue-400 transition hover:text-blue-300"
            >
              {isRegister ? t.switchLogin : t.switchRegister}
            </button>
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
