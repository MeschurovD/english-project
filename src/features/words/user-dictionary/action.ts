'use server';

import { connectToDatabase } from '@/shared/lib/db/mongoose';
import { Word } from '@/entities/word/model/Word';
import { UserWord } from '@/entities/userWord/model/UserWord';
import { getServerSession } from 'next-auth';
import { revalidatePath } from 'next/cache';
import { User } from '@/entities/user/model/User';

// 1. Поиск слов для автокомплита
export async function searchGlobalWords(query: string) {
  if (!query || query.length < 2) return [];
  await connectToDatabase();
  
  // Ищем совпадения по началу слова, лимит 5 результатов
  const words = await Word.find({ 
    word: { $regex: `^${query.toLowerCase()}`, $options: 'i' } 
  }).limit(5).lean();
  
  return JSON.parse(JSON.stringify(words));
}

// 2. Добавление слова в словарь пользователя
export async function addUserWord(wordText: string, translationText: string, existingWordId?: string) {
  const session = await getServerSession();
  if (!session?.user?.email) return { error: 'Не авторизован' };

  await connectToDatabase();
  const user = await User.findOne({ email: session.user.email });

  try {
    let wordId = existingWordId;

    // Если слова нет в глобальной базе (не выбрали из подсказок), создаем его
    if (!wordId) {
      let word = await Word.findOne({ word: wordText.toLowerCase() });
      if (!word) {
        word = await Word.create({
          word: wordText.toLowerCase(),
          translations: translationText.split(',').map(t => t.trim()), // Разбиваем по запятой
        });
      }
      wordId = word._id;
    }

    // Добавляем связь пользователю
    await UserWord.create({
      userId: user._id,
      wordId: wordId,
    });

    revalidatePath('/words'); // Обновляем страницу со списком
    return { success: true };
  } catch (error: any) {
    if (error.code === 11000) return { error: 'Слово уже есть в вашем словаре' };
    return { error: 'Ошибка при добавлении слова' };
  }
}

// 3. Получение списка слов пользователя
export async function getUserWordsList() {
  const session = await getServerSession();
  if (!session?.user?.email) return [];

  await connectToDatabase();
  const user = await User.findOne({ email: session.user.email });

  const userWords = await UserWord.find({ userId: user._id })
    .populate('wordId') // Подтягиваем данные самого слова из коллекции Word
    .sort({ createdAt: -1 })
    .lean();

  return JSON.parse(JSON.stringify(userWords));
}