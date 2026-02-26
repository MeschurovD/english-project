import mongoose, { Schema, model, models } from 'mongoose';

const exerciseLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    wordId: { type: Schema.Types.ObjectId, ref: 'Word', required: true },
    exerciseId: { type: Schema.Types.ObjectId, ref: 'RecallExercise', required: true },
    type: { type: String, enum: ['recall', 'memorize'], required: true },
    mistakesCount: { type: Number, default: 0 },
    isSuccessful: { type: Boolean, default: true },
    
    // --- Поля для интервального повторения (SRS) ---
    repetitionCount: { type: Number, default: 0 }, // Подряд успешных повторений
    interval: { type: Number, default: 0 },        // Текущий интервал в днях
    nextReviewDate: { type: Date, default: Date.now }, // Когда повторять в следующий раз
    lastPracticedAt: { type: Date }                // Когда практиковали последний раз
  },
  { timestamps: true }
);

// Гарантируем, что для одного упражнения у юзера будет ТОЛЬКО ОДИН лог
exerciseLogSchema.index({ userId: 1, exerciseId: 1, type: 1 }, { unique: true });

export const ExerciseLog = models.ExerciseLog || model('ExerciseLog', exerciseLogSchema);