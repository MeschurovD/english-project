import { useMemo } from 'react';

type TokenInputProps = {
  token: { word: string; isTarget: boolean; options: string[] };
  currentInput: string;
  isActive: boolean;
  onInputChange: (val: string) => void;
  onSelectOption: (opt: string, correctCleanWord: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  cleanWord: string;
};

export const TokenInput = ({ token, currentInput, isActive, onInputChange, onSelectOption, onFocus, onBlur, cleanWord }: TokenInputProps) => {
  
  // 1. Создаем стабильную строку зависимостей, чтобы useMemo не срабатывал лишний раз
  const optionsStr = token.options?.join(',') || '';

  // 2. Перемешиваем варианты ТОЛЬКО когда меняется само слово/упражнение
  const shuffledOptions = useMemo(() => {
    if (!token.options || token.options.length === 0) return [];
    
    // Алгоритм Фишера-Йетса для идеального случайного перемешивания
    const shuffled = [...token.options];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    return shuffled;
  }, [optionsStr]);

  // Проверяем ошибки и показываем dropdown
  const isError = currentInput.length > 0 && !cleanWord.startsWith(currentInput.toLowerCase());
  const showDropdown = isActive && currentInput.length >= 2 && !isError && shuffledOptions.length > 0;
  
  const punctuation = token.word.replace(/[a-zA-Z]/g, '');

  return (
    <div className="relative mr-2 flex items-center">
      <input
        type="text"
        value={currentInput}
        onChange={(e) => onInputChange(e.target.value)}
        onFocus={onFocus}
        onBlur={() => setTimeout(onBlur, 150)}
        className={`border-b-2 focus:outline-none text-center px-1 py-0.5 transition-colors ${
          isError 
            ? 'border-red-400 bg-red-50 text-red-600 focus:border-red-500' 
            : 'border-gray-300 focus:border-indigo-500 bg-indigo-50/50 text-indigo-600'
        }`}
        style={{ width: `${Math.max(cleanWord.length, 3)}ch` }}
        autoComplete="off"
        spellCheck="false"
      />
      
      {punctuation && <span className="text-gray-900 ml-1">{punctuation}</span>}

      {showDropdown && (
        <div className="absolute top-full left-0 mt-2 bg-white border border-gray-200 shadow-xl rounded-xl overflow-hidden z-20 min-w-full">
          {/* 3. Отрисовываем уже ПЕРЕМЕШАННЫЙ массив */}
          {shuffledOptions.map((opt, optIdx) => (
            <div
              key={optIdx}
              onMouseDown={(e) => { e.preventDefault(); onSelectOption(opt, cleanWord); }}
              className="px-4 py-3 hover:bg-indigo-50 cursor-pointer text-base text-gray-700 font-medium border-b last:border-0 border-gray-100"
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};