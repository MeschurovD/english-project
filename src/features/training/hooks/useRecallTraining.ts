import { useState, useEffect, useCallback } from 'react';
import { getRecallExercisesBatch, saveExerciseResult } from '../action';

export const useRecallTraining = (wordId: string) => {
  const [queue, setQueue] = useState<any[]>([]); // Очередь упражнений
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mistakes, setMistakes] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  // Текущее упражнение — всегда первое в очереди
  const exercise = queue[0] || null;

  // Изначальная загрузка пачки (5 штук)
  const loadInitialBatch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const batch = await getRecallExercisesBatch(wordId, 5);
      setQueue(batch);
    } catch (err: any) {
      setError(err.message || 'Ошибка загрузки упражнений');
    } finally {
      setLoading(false);
    }
  }, [wordId]);

  useEffect(() => {
    loadInitialBatch();
  }, [loadInitialBatch]);

  const recordMistake = () => setMistakes(prev => prev + 1);

  const finishExercise = async () => {
    if (!exercise) return;
    setIsFinished(true);
    // Сохраняем результат текущего упражнения в БД (с обновлением интервалов)
    await saveExerciseResult(wordId, exercise._id, mistakes);
  };

  const loadNext = async () => {
    setIsFinished(false);
    setMistakes(0);

    if (queue.length > 1) {
      // Если в очереди еще есть упражнения, просто убираем первое
      setQueue(prevQueue => prevQueue.slice(1));
    } else {
      // Если очередь опустела, подгружаем еще 1
      setLoading(true);
      setQueue([]); // Очищаем, чтобы показать лоадер
      try {
        const nextBatch = await getRecallExercisesBatch(wordId, 1);
        setQueue(nextBatch);
      } catch (err: any) {
        setError(err.message || 'Ошибка подгрузки');
      } finally {
        setLoading(false);
      }
    }
  };

  return {
    exercise,
    loading,
    error,
    mistakes,
    isFinished,
    recordMistake,
    finishExercise,
    loadNext
  };
};