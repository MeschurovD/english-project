'use server';

import { connectToDatabase } from '@/shared/lib/db/mongoose';
import { GrammarRule } from '@/entities/grammarRule/model/GrammarRule';
import { RecallExercise } from '@/entities/recallExercise/model/RecallExercise';
import { fetch as undiciFetch, ProxyAgent } from 'undici';

export async function generateRecallExercisesBatch(wordId: string, targetWord: string, translation: string, count: number) {
    try {
        if (count <= 0) return { success: true, data: [] };

        await connectToDatabase();

        const existingRules = await GrammarRule.find().select('_id name shortDescription').lean();
        const rulesJson = JSON.stringify(existingRules);

        // Указываем ИИ сгенерировать ровно {count} упражнений
        const systemPrompt = `
You are an expert English language teacher and curriculum designer.
Your task is to generate EXACTLY ${count} distinct, interactive "Active Recall" exercises for a specific English word.

INPUT DATA:
Target Word: "${targetWord}" (Translation: "${translation}")
Existing Grammar Rules in Database: 
${rulesJson}

CRITICAL DIVERSITY REQUIREMENT:
You MUST use a COMPLETELY DIFFERENT grammatical structure or tense for each of the ${count} sentences. 
For example: Sentence 1 might use "Present Perfect", Sentence 2 might use "Passive Voice", Sentence 3 might use a "Conditional (If...)", Sentence 4 might use a "Modal verb", etc. 
DO NOT use the same grammar pattern twice.

INSTRUCTIONS FOR EACH EXERCISE:
1. Generate a natural, commonly used English sentence containing the Target Word. EACH SENTENCE MUST HAVE A DIFFERENT CONTEXT AND GRAMMAR.
2. Provide an accurate Russian translation.
3. Tokenize the English sentence into an array of objects:
   - "word": exact token (including punctuation).
   - "isTarget": boolean. True ONLY for the Target Word.
   - "options": Array of 3 words (1 correct lowercase clean word, 2 distractors starting with same 2 letters). 
     CRITICAL: You MUST provide "options" for ALL nouns, verbs, adjectives, and adverbs in the sentence, NOT just for the Target Word! 
     Provide [] ONLY for prepositions, pronouns, conjunctions, articles, and pure punctuation.
4. GRAMMAR RULES FOR THIS SPECIFIC SENTENCE:
   - Identify the primary standard grammatical rule used in THIS specific sentence (e.g., "Present Perfect", "Passive Voice", "First Conditional", "Past Continuous"). Do NOT use vague terms like "Adjective collocations".
   - "matchedRuleIds": If the rule exists in the "Existing Grammar Rules", add its "_id" here.
   - "newRules": If the rule is missing, define it here. "name" MUST be the standard grammar term (e.g., "Present Perfect"). "shortDescription" MUST explain the rule in Russian.
   - FATAL ERROR: Do not assign the exact same new rule to multiple sentences in this batch. Each sentence must teach a different concept.

OUTPUT FORMAT:
Respond STRICTLY with valid JSON matching this structure:
{
  "exercises": [
    {
      "englishSentence": "string",
      "russianTranslation": "string",
      "tokens": [ { "word": "string", "isTarget": boolean, "options": [] } ],
      "matchedRuleIds": ["string"],
      "newRules": [{"name": "string", "shortDescription": "string"}]
    }
  ]
}
`;

        const PROXY_URL = process.env.PROXY_URL;
        const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

        const proxyAgent = new ProxyAgent(PROXY_URL!);
        const response = await undiciFetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            dispatcher: proxyAgent,
            headers: {
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "openai/gpt-4o-mini",
                response_format: { type: "json_object" },
                messages: [{ role: "system", content: systemPrompt }]
            })
        });

        if (!response.ok) throw new Error(`Ошибка OpenRouter: ${response.statusText}`);

        const result = (await response.json()) as any;
        const aiData = JSON.parse(result.choices[0].message.content);

        const createdExercises = [];

        // Обрабатываем каждое упражнение из массива
        for (const ex of aiData.exercises) {
            const finalRuleIds = [...(ex.matchedRuleIds || [])];

            // Сохраняем новые правила
            if (ex.newRules && ex.newRules.length > 0) {
                for (const newRule of ex.newRules) {
                    // Используем findOneAndUpdate с upsert, чтобы избежать дублей, 
                    // если ИИ выдал одно и то же новое правило в двух предложениях
                    const ruleDoc = await GrammarRule.findOneAndUpdate(
                        { name: newRule.name },
                        { $setOnInsert: { name: newRule.name, shortDescription: newRule.shortDescription } },
                        { upsert: true, new: true }
                    );
                    if (ruleDoc && !finalRuleIds.includes(ruleDoc._id.toString())) {
                        finalRuleIds.push(ruleDoc._id);
                    }
                }
            }

            // Сохраняем упражнение
            const newExercise = await RecallExercise.create({
                wordId,
                englishSentence: ex.englishSentence,
                russianTranslation: ex.russianTranslation,
                tokens: ex.tokens,
                grammarRules: finalRuleIds
            });

            createdExercises.push(newExercise);
        }

        // Подтягиваем полные данные правил для всех созданных упражнений
        const populatedExercises = await RecallExercise.find({
            _id: { $in: createdExercises.map(e => e._id) }
        }).populate('grammarRules').lean();

        return { success: true, data: JSON.parse(JSON.stringify(populatedExercises)) };

    } catch (error: any) {
        console.error("Ошибка генерации батча:", error);
        return { error: error.message || "Не удалось сгенерировать упражнения" };
    }
}

// Новая функция для фоновой генерации подробностей
export async function generateRuleDetails(ruleId: string) {
    try {
        await connectToDatabase();
        const rule = await GrammarRule.findById(ruleId);

        // Если подробности уже есть или правила нет, ничего не делаем
        if (!rule || rule.detailedDescription) return { success: true, rule: JSON.parse(JSON.stringify(rule)) };

        const systemPrompt = `
        You are an expert English teacher. 
        Explain the grammar rule: "${rule.name}".
        Brief context: "${rule.shortDescription}".
        
        Respond STRICTLY in JSON:
        {
          "detailedDescription": "Detailed explanation in Russian...",
          "examples": ["English example 1 - Russian translation", "English example 2 - Russian translation"]
        }
      `;

        const proxyAgent = new ProxyAgent(process.env.PROXY_URL!);
        const response = await undiciFetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            dispatcher: proxyAgent,
            headers: {
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "openai/gpt-5-nano",
                response_format: { type: "json_object" },
                messages: [{ role: "system", content: systemPrompt }]
            })
        });

        const result = (await response.json()) as any;
        const aiData = JSON.parse(result.choices[0].message.content);

        rule.detailedDescription = aiData.detailedDescription;
        rule.examples = aiData.examples;
        await rule.save();

        return { success: true, rule: JSON.parse(JSON.stringify(rule)) };
    } catch (error) {
        console.error("Ошибка при генерации деталей правила:", error);
        return { error: "Failed to generate details" };
    }
}