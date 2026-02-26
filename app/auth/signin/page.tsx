'use client';

import { signIn } from "next-auth/react";
// import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignInPage() {
  const router = useRouter();
  const [hasGoogle, setHasGoogle] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    // Проверяем доступность Google провайдера
    fetch('/api/auth/providers')
      .then(res => res.json())
      .then(providers => {
        setHasGoogle(!!providers.google);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSigningIn(true);

    try {
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (result?.error) {
        setError('Неверный email или пароль');
        setSigningIn(false);
      } else {
        router.push('/');
      }
    } catch (err) {
      setError('Произошла ошибка. Попробуйте снова.');
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
          {/* Лого и заголовок */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl mx-auto flex items-center justify-center">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Вход</h1>
            <p className="text-gray-600">Войдите в свой аккаунт</p>
          </div>

          {loading ? (
            <div className="text-center py-4 text-gray-500">Загрузка...</div>
          ) : (
            <>
              {/* Форма входа по Email */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="your@email.com"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    Пароль
                  </label>
                  <input
                    id="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="••••••"
                  />
                </div>

                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white h-12 font-medium"
                >
                  {signingIn ? 'Вход...' : 'Войти'}
                </button>
              </form>

              {/* Разделитель */}
              {hasGoogle && (
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Или</span>
                  </div>
                </div>
              )}

              {/* Кнопка входа через Google */}
              {hasGoogle && (
                <button
                  onClick={() => signIn('google', { callbackUrl: '/' })}
                  className="w-full bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-200 
                           hover:border-gray-300 transition-all duration-200 h-12 font-medium"
                >
                  <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Войти через Google
                </button>
              )}

              {/* Ссылка на регистрацию */}
              <div className="text-center text-sm text-gray-600">
                Нет аккаунта?{' '}
                <Link href="/auth/register" className="text-indigo-600 hover:underline font-medium">
                  Зарегистрироваться
                </Link>
              </div>

              {/* Политика конфиденциальности */}
              <p className="text-xs text-gray-500 text-center">
                Входя в систему, вы соглашаетесь с нашей{' '}
                <a href="#" className="text-indigo-600 hover:underline">
                  политикой конфиденциальности
                </a>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
