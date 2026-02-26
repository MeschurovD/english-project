'use server';

import { connectToDatabase } from '@/shared/lib/db/mongoose';
import { User } from '@/entities/user/model/User';
import bcrypt from 'bcryptjs';

export async function registerUser(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Заполните все поля' };
  }

  try {
    await connectToDatabase();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return { error: 'Пользователь с таким email уже существует' };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      email,
      password: hashedPassword,
    });

    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Ошибка при регистрации' };
  }
}