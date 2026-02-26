import mongoose, { Schema, model, models } from 'mongoose';

// Вспомогательная схема для токенов (слов в предложении)
// { _id: false } отключает автоматическое создание _id для каждого слова в массиве
const tokenSchema = new Schema(
  {
    word: { type: String, required: true },
    isTarget: { type: Boolean, default: false },
    options: [{ type: String }],
  },
  { _id: false }
);

const recallExerciseSchema = new Schema(
  {
    wordId: { type: Schema.Types.ObjectId, ref: 'Word', required: true },
    englishSentence: { type: String, required: true },
    russianTranslation: { type: String, required: true },
    tokens: [tokenSchema],
    grammarRules: [{ type: Schema.Types.ObjectId, ref: 'GrammarRule' }],
  },
  { timestamps: true }
);

export const RecallExercise = models.RecallExercise || model('RecallExercise', recallExerciseSchema);