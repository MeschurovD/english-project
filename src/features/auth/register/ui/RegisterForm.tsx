'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { registerUser } from '../action';

export const RegisterForm = () => {
  const router = useRouter();
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await registerUser(formData);

    if (result?.error) {
      setError(result.error);
      setIsLoading(false);
    } else {
      router.push('/login'); // После успешной регистрации отправляем на логин
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-sm mx-auto mt-10">
      <h2 className="text-2xl font-bold text-center">Регистрация</h2>
      
      {error && <p className="text-red-500 text-sm">{error}</p>}
      
      <input
        type="email"
        name="email"
        placeholder="Email"
        required
        className="border p-2 rounded"
      />
      <input
        type="password"
        name="password"
        placeholder="Пароль"
        required
        className="border p-2 rounded"
      />
      
      <button 
        type="submit" 
        disabled={isLoading}
        className="bg-blue-600 text-white p-2 rounded disabled:opacity-50"
      >
        {isLoading ? 'Загрузка...' : 'Зарегистрироваться'}
      </button>
    </form>
  );
};