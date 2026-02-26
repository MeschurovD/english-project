import Link from 'next/link';

type SuccessScreenProps = {
  mistakes: number;
  wordId: string;
  onLoadNext: () => void;
};

export const SuccessScreen = ({ mistakes, wordId, onLoadNext }: SuccessScreenProps) => {
  return (
    <div className="mb-8 p-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-100 flex flex-col items-center text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl mb-4 shadow-sm">
        🎉
      </div>
      <h3 className="text-2xl font-bold text-green-900 mb-2">Отличная работа!</h3>
      <p className="text-green-700 mb-8 text-lg">
        Ошибок допущено: <span className="font-bold">{mistakes}</span>
      </p>

      <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
        <Link
          href={`/words/${wordId}`}
          className="px-8 py-3 bg-white text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 font-semibold transition-colors w-full sm:w-auto text-center"
        >
          Вернуться к слову
        </Link>
        <button
          onClick={onLoadNext}
          className="px-8 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-semibold shadow-sm transition-colors w-full sm:w-auto"
        >
          Тренировать еще
        </button>
      </div>
    </div>
  );
};