import mongoose, { Schema, model, models } from 'mongoose';

const wordSchema = new Schema(
  {
    word: { type: String, required: true, unique: true, lowercase: true },
    translations: [{ type: String, required: true }],
    partOfSpeech: { type: String },
    transcription: { type: String },
    frequencyRank: { type: Number }, // Место в топе 3000
    // Позже добавим collocations (словосочетания)
  },
  { timestamps: true }
);

export const Word = models.Word || model('Word', wordSchema);