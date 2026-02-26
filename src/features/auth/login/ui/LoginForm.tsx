'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export const LoginForm = () => {
  const router = useRouter();
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const res = await signIn('credentials', {
      redirect: false,
      email,
      password,
    });

    if (res?.error) {
      setError(res.error);
      setIsLoading(false);
    } else {
      router.push('/dashboard'); // Куда перенаправлять после входа
      router.refresh(); // Обновляем данные сервера
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-sm mx-auto mt-10">
      <h2 className="text-2xl font-bold text-center">Вход</h2>
      
      {error && <p className="text-red-500 text-sm">{error}</p>}
      
      <input
        type="email"
        name="email"
        placeholder="Email"
        required
        className="border p-2 rounded text-black"
      />
      <input
        type="password"
        name="password"
        placeholder="Пароль"
        required
        className="border p-2 rounded text-black"
      />
      
      <button 
        type="submit" 
        disabled={isLoading}
        className="bg-green-600 text-white p-2 rounded disabled:opacity-50"
      >
        {isLoading ? 'Вход...' : 'Войти'}
      </button>
    </form>
  );
};