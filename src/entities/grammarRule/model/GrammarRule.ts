import mongoose, { Schema, model, models } from 'mongoose';

const grammarRuleSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    shortDescription: { type: String, required: true },
    detailedDescription: { type: String }, // Заполняется позже ИИ
    examples: [{ type: String }],          // Заполняется позже ИИ
  },
  { timestamps: true }
);

export const GrammarRule = models.GrammarRule || model('GrammarRule', grammarRuleSchema);