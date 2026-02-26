'use client';

import { useRecallTraining } from '@/features/training/hooks/useRecallTraining';
import { useGrammarRules } from '../hooks/useGrammarRules';
import { useExerciseInteraction } from '../hooks/useExerciseInteraction';
import { LevelTabs } from './components/LevelTabs';
import { TokenInput } from './components/TokenInput';
import { RulesAccordion } from './components/RulesAccordion';
import { SuccessScreen } from './components/SuccessScreen';

export const ActiveRecallExercise = ({ wordId }: { wordId: string }) => {
  // 1. Бизнес-логика тренировки (глобальная)
  const { exercise, loading, error, mistakes, isFinished, recordMistake, finishExercise, loadNext } = useRecallTraining(wordId);
  
  // 2. Логика грамматики (фоновые запросы)
  const rules = useGrammarRules(exercise?.grammarRules);

  // 3. Логика интерфейса (инпуты, уровни)
  const { 
    level, setLevel, inputs, activeTokenIndex, setActiveTokenIndex, 
    getCleanWord, isHidden, handleInputChange, handleSelectOption 
  } = useExerciseInteraction(exercise, isFinished, finishExercise, recordMistake);

  // --- Рендер лоадера и ошибок (остается как было) ---
  if (loading) {
    return (
        <div className="max-w-3xl mx-auto p-12 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-6"></div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Подготовка тренировки</h3>
          <p className="text-gray-500 font-medium text-center animate-pulse">
            ИИ анализирует слово и генерирует уникальные упражнения...<br/>
            <span className="text-sm font-normal">(Это может занять 10-15 секунд)</span>
          </p>
        </div>
      );
  }
  if (error) return <div>Ошибка: {error}</div>;
  if (!exercise) return null;

  return (
    <div className="max-w-3xl mx-auto p-6 md:p-8 bg-white rounded-2xl shadow-sm border border-gray-100">
      
      <LevelTabs level={level} setLevel={setLevel} disabled={isFinished} />

      <div className="text-xl md:text-2xl text-gray-700 mb-8 font-medium">
        🇷🇺 {exercise.russianTranslation}
      </div>

      {/* Рендер предложения */}
      <div className="flex flex-wrap items-center gap-y-4 text-2xl font-medium mb-10">
        {exercise.tokens.map((token: any, i: number) => {
          const cleanWord = getCleanWord(token.word);
          const hidden = isHidden(token);
          const currentInput = inputs[i] || '';
          const isCorrect = getCleanWord(currentInput) === cleanWord;

          if (!hidden || isCorrect) {
            return (
              <span key={i} className={`mr-2 transition-colors duration-300 ${token.isTarget ? 'text-indigo-600 font-bold' : 'text-gray-900'} ${isCorrect && hidden ? 'text-green-600' : ''}`}>
                {token.word}
              </span>
            );
          }

          return (
            <TokenInput
              key={i}
              token={token}
              currentInput={currentInput}
              isActive={activeTokenIndex === i}
              cleanWord={cleanWord}
              onInputChange={(val) => handleInputChange(i, val)}
              onSelectOption={(opt, correctWord) => handleSelectOption(i, opt, correctWord)}
              onFocus={() => setActiveTokenIndex(i)}
              onBlur={() => setActiveTokenIndex(null)}
            />
          );
        })}
      </div>

      {/* Экран успеха */}
      {isFinished && <SuccessScreen mistakes={mistakes} wordId={wordId} onLoadNext={loadNext} />}

      {/* Правила */}
      {rules.length > 0 && <RulesAccordion rules={rules} />}
      
    </div>
  );
};