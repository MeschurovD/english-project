import Link from 'next/link';
import { getUserWordsList } from '@/features/words/user-dictionary/action';
import { AddWordForm } from '@/features/words/user-dictionary/ui/AddWordForm';

export default async function WordsPage() {
  const userWords = await getUserWordsList();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Мой словарь</h1>
        </div>

        {/* Компонент формы добавления */}
        <AddWordForm />

        {/* Список слов */}
        {userWords.length === 0 ? (
          <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-100">
            Ваш словарь пока пуст. Добавьте первое слово!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {userWords.map((uw: any) => (
              <Link 
                href={`/words/${uw.wordId._id}`} 
                key={uw._id}
                className="block bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all"
              >
                <div className="mb-3">
                  <h2 className="text-xl font-bold text-gray-900">{uw.wordId.word}</h2>
                  <p className="text-gray-500 text-sm mt-1 truncate">
                    {uw.wordId.translations.join(', ')}
                  </p>
                </div>
                
                <div className="flex gap-4 text-sm text-gray-600 border-t pt-3">
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-400">Заучивание</span>
                    <span className="font-medium">{uw.memorizeCount} раз</span>
                  </div>
                  <div className="flex flex-col border-l pl-4">
                    <span className="text-xs text-gray-400">Вспоминание</span>
                    <span className="font-medium">{uw.recallCount} раз</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}