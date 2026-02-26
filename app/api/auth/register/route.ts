import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from '@/shared/lib/db/mongoose'; // Убедись, что путь совпадает с твоим
import { User } from '@/entities/user/model/User';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email и пароль обязательны' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Проверяем, есть ли уже такой юзер
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Пользователь с таким email уже существует' },
        { status: 400 }
      );
    }

    // Хешируем пароль
    const hashedPassword = await bcrypt.hash(password, 10);

    // Создаем пользователя
    await User.create({
      email,
      password: hashedPassword,
      // name: name // Раскомментируй, если добавишь поле name в схему User
    });

    return NextResponse.json(
      { message: 'Пользователь успешно создан' },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}