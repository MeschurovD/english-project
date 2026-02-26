import mongoose, { Schema, model, models } from 'mongoose';

const userWordSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    wordId: { type: Schema.Types.ObjectId, ref: 'Word', required: true },
    memorizeCount: { type: Number, default: 0 }, // Тренировки на заучивание
    recallCount: { type: Number, default: 0 },   // Тренировки на активное вспоминание
  },
  { timestamps: true }
);

// Индекс для гарантии, что одно слово не добавится пользователю дважды
userWordSchema.index({ userId: 1, wordId: 1 }, { unique: true });

export const UserWord = models.UserWord || model('UserWord', userWordSchema);