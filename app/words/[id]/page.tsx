import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connectToDatabase } from '@/shared/lib/db/mongoose';
import { Word } from '@/entities/word/model/Word';
import { UserWord } from '@/entities/userWord/model/UserWord';
import { getServerSession } from 'next-auth';
import { User } from '@/entities/user/model/User';

// 1. Указываем, что params — это Promise
export default async function WordDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // 2. Обязательно "дожидаемся" параметров
  const resolvedParams = await params; 
  const wordId = resolvedParams.id;

  // 3. Защищаем страницу от неавторизованных пользователей
  const session = await getServerSession();
  if (!session?.user?.email) {
    redirect('/auth/signin'); // Если сессии нет, отправляем на логин
  }

  await connectToDatabase();
  const user = await User.findOne({ email: session.user.email });
  
  // Если сессия есть, но юзера в БД почему-то нет
  if (!user) {
    return <div>Ошибка: Пользователь не найден в базе</div>;
  }

  // 4. Ищем слово по правильному ID
  const word = await Word.findById(wordId);
  if (!word) {
    return (
      <div className="text-center mt-20">
        <h2 className="text-2xl font-bold">Слово не найдено</h2>
        <Link href="/words" className="text-indigo-600 hover:underline mt-4 inline-block">Вернуться к словарю</Link>
      </div>
    );
  }

  // 5. Ищем статистику (если ее нет, userWord будет просто null, это нормально)
  const userWord = await UserWord.findOne({ userId: user._id, wordId: wordId });

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-10 text-center">
        <h1 className="text-5xl font-bold text-gray-900 capitalize mb-2">{word.word}</h1>
        <p className="text-2xl text-gray-500">{word.translations.join(', ')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Запоминание (Заглушка) */}
        <div className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm opacity-60">
          <h3 className="text-xl font-bold mb-2">Запоминание</h3>
          <p className="text-gray-500 text-sm mb-4">Базовое знакомство со словом, транскрипция и контекст.</p>
          <div className="text-sm font-medium text-gray-400 mb-6">
            Пройдено раз: {userWord?.memorizeCount || 0}
          </div>
          <button disabled className="w-full py-3 bg-gray-100 text-gray-400 rounded-xl font-medium">
            В разработке...
          </button>
        </div>

        {/* Активное вспоминание */}
        <div className="p-6 bg-white border border-indigo-100 rounded-2xl shadow-md">
          <h3 className="text-xl font-bold mb-2">Активное вспоминание</h3>
          <p className="text-gray-500 text-sm mb-4">Восстановите предложение с этим словом по памяти.</p>
          <div className="text-sm font-medium text-indigo-600 mb-6">
            Пройдено раз: {userWord?.recallCount || 0}
          </div>
          <Link href={`/words/${wordId}/train/recall`} className="block text-center w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors">
            Начать тренировку
          </Link>
        </div>
      </div>
    </div>
  );
}