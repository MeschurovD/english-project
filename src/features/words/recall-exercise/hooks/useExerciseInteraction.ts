import { useState, useEffect, useCallback } from 'react';

type Level = 'easy' | 'medium' | 'hard';

export const useExerciseInteraction = (exercise: any, isFinished: boolean, finishExercise: () => void, recordMistake: () => void) => {
  const [level, setLevel] = useState<Level>('easy');
  const [inputs, setInputs] = useState<Record<number, string>>({});
  const [activeTokenIndex, setActiveTokenIndex] = useState<number | null>(null);

  // Очистка при смене упражнения
  useEffect(() => {
    setInputs({});
    setActiveTokenIndex(null);
  }, [exercise]);

  const getCleanWord = useCallback((word: string) => word.replace(/[^a-zA-Z]/g, '').toLowerCase(), []);

  const isHidden = useCallback((token: any) => {
    const clean = getCleanWord(token.word);
    if (!clean) return false;
    if (level === 'easy') return token.isTarget;
    if (level === 'medium') return token.options && token.options.length > 0;
    if (level === 'hard') return true;
    return false;
  }, [level, getCleanWord]);

  const handleInputChange = (index: number, value: string) => {
    setInputs((prev) => ({ ...prev, [index]: value }));
    setActiveTokenIndex(index);
  };

  const handleSelectOption = (index: number, option: string, correctCleanWord: string) => {
    setInputs((prev) => ({ ...prev, [index]: option }));
    setActiveTokenIndex(null);
    if (getCleanWord(option) !== correctCleanWord) recordMistake();
  };

  // Проверка завершенности
  useEffect(() => {
    if (!exercise?.tokens || isFinished) return;
    
    const isCompleted = exercise.tokens.every((token: any, i: number) => {
      if (!isHidden(token)) return true;
      return getCleanWord(inputs[i] || '') === getCleanWord(token.word);
    });

    if (isCompleted) finishExercise();
  }, [inputs, exercise, isHidden, isFinished, finishExercise, getCleanWord]);

  return {
    level,
    setLevel,
    inputs,
    activeTokenIndex,
    setActiveTokenIndex,
    getCleanWord,
    isHidden,
    handleInputChange,
    handleSelectOption
  };
};