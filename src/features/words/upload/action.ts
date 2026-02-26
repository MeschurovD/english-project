'use server';

import { connectToDatabase } from '@/shared/lib/db/mongoose';
import { Word } from '@/entities/word/model/Word';

// Описываем тип для входящего слова
export type WordInput = {
  word: string;
  translations: string[];
  partOfSpeech?: string;
  transcription?: string;
  frequencyRank?: number;
};

export async function bulkUploadWords(words: WordInput[]) {
  try {
    await connectToDatabase();

    // Проверяем, что массив не пустой
    if (!words || words.length === 0) {
      return { error: 'Список слов пуст' };
    }

    // Подготавливаем операции для MongoDB
    const operations = words.map((item) => {
      // Базовая валидация на сервере на случай, если кто-то обошел клиентскую
      if (!item.word || !item.translations || !item.translations.length) {
        throw new Error(`Пропущено обязательное поле для слова: ${JSON.stringify(item)}`);
      }

      return {
        updateOne: {
          filter: { word: item.word.toLowerCase() }, // Ищем по слову
          update: {
            $set: {
              word: item.word.toLowerCase(),
              translations: item.translations,
              ...(item.partOfSpeech && { partOfSpeech: item.partOfSpeech }),
              ...(item.transcription && { transcription: item.transcription }),
              ...(item.frequencyRank && { frequencyRank: item.frequencyRank }),
            },
          },
          upsert: true, // Создать, если не существует
        },
      };
    });

    // Выполняем все операции разом
    const result = await Word.bulkWrite(operations);

    return {
      success: true,
      message: `Успешно обработано. Добавлено: ${result.upsertedCount}, Обновлено: ${result.modifiedCount}`,
    };
  } catch (error: any) {
    return { error: error.message || 'Ошибка при загрузке слов' };
  }
}