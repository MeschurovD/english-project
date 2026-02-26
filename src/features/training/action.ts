'use server';

import { connectToDatabase } from '@/shared/lib/db/mongoose';
import { Word } from '@/entities/word/model/Word';
import { ExerciseLog } from '@/entities/exerciseLog/model/ExerciseLog';
import { RecallExercise } from '@/entities/recallExercise/model/RecallExercise';
import { UserWord } from '@/entities/userWord/model/UserWord';
import { User } from '@/entities/user/model/User';
import { getServerSession } from 'next-auth';
import { generateRecallExercisesBatch } from '../words/recall-exercise/action';

// 1. Функция получения пачки упражнений
export async function getRecallExercisesBatch(wordId: string, limit: number = 5) {
    const session = await getServerSession();
    if (!session?.user?.email) throw new Error('Не авторизован');

    await connectToDatabase();
    const user = await User.findOne({ email: session.user.email });
    const word = await Word.findById(wordId);
    if (!word) throw new Error('Слово не найдено');

    const now = new Date();
    let exercises: any[] = [];

    // ШАГ 1: Ищем упражнения, которые ПОРА ПОВТОРИТЬ (nextReviewDate <= сейчас)
    const dueLogs = await ExerciseLog.find({
        userId: user._id, wordId, type: 'recall', nextReviewDate: { $lte: now }
    }).limit(limit).lean();

    const dueExerciseIds = dueLogs.map(log => log.exerciseId);
    if (dueExerciseIds.length > 0) {
        const dueExercises = await RecallExercise.find({ _id: { $in: dueExerciseIds } }).populate('grammarRules').lean();
        exercises = [...dueExercises];
    }

    // ШАГ 2: Если не хватает до limit, ищем НОВЫЕ упражнения в БД (которых нет в логах юзера)
    if (exercises.length < limit) {
        // Получаем ID ВСЕХ упражнений, которые юзер уже видел
        const allLogs = await ExerciseLog.find({ userId: user._id, wordId, type: 'recall' }).select('exerciseId').lean();
        const completedIds = allLogs.map(log => log.exerciseId);

        const newExercises = await RecallExercise.find({
            wordId,
            _id: { $nin: completedIds }
        }).limit(limit - exercises.length).populate('grammarRules').lean();

        exercises = [...exercises, ...newExercises];
    }

    // ШАГ 3: Если ВСЁ ЕЩЕ не хватает (в БД закончились), генерируем новые через ИИ
    const neededCount = limit - exercises.length;
    if (neededCount > 0) {
        const translation = word.translations.join(', ');

        // Делаем ОДИН запрос на нужное количество упражнений
        const aiResult = await generateRecallExercisesBatch(
            word._id.toString(),
            word.word,
            translation,
            neededCount
        );

        if (aiResult.success && aiResult.data) {
            exercises = [...exercises, ...aiResult.data];
        }
    }

    return JSON.parse(JSON.stringify(exercises));
}

// 2. Функция сохранения/обновления результата (Алгоритм SRS)
export async function saveExerciseResult(wordId: string, exerciseId: string, mistakesCount: number) {
    const session = await getServerSession();
    if (!session?.user?.email) throw new Error('Не авторизован');

    await connectToDatabase();
    const user = await User.findOne({ email: session.user.email });

    const isSuccessful = mistakesCount < 3; // Если ошибок меньше 3 - успех

    // Ищем существующий лог
    const existingLog = await ExerciseLog.findOne({ userId: user._id, exerciseId, type: 'recall' });

    let newInterval = 1;
    let newRepCount = 1;

    // Базовый алгоритм повторения
    if (existingLog) {
        if (isSuccessful) {
            newRepCount = existingLog.repetitionCount + 1;
            // Увеличиваем интервал в 2 раза (1, 2, 4, 8, 16 дней...)
            newInterval = existingLog.interval === 0 ? 1 : existingLog.interval * 2;
        } else {
            // Если забыл - сбрасываем прогресс этого упражнения
            newRepCount = 0;
            newInterval = 1;
        }
    }

    // Считаем дату следующего повторения
    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + newInterval);

    // Используем findOneAndUpdate с опцией upsert: true (создать, если нет, обновить, если есть)
    await ExerciseLog.findOneAndUpdate(
        { userId: user._id, exerciseId, type: 'recall' },
        {
            $set: {
                wordId,
                mistakesCount, // Можно сохранять последние ошибки или сумму
                isSuccessful,
                interval: newInterval,
                repetitionCount: newRepCount,
                nextReviewDate,
                lastPracticedAt: new Date()
            }
        },
        { upsert: true, new: true }
    );

    // Обновляем общую статистику слова
    await UserWord.findOneAndUpdate(
        { userId: user._id, wordId },
        { $inc: { recallCount: 1 } }
    );

    return { success: true };
}