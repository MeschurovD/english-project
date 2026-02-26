import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  console.log("=== [API /analyze] НАЧАЛО ЗАПРОСА ===");
  try {
    const { audioBase64, expectedEnglish } = await req.json();
    
    console.log("[API /analyze] Ожидаемая фраза:", expectedEnglish);
    console.log(`[API /analyze] Получено аудио (Base64), длина: ${audioBase64?.length || 0} символов`);

    console.log("[API /analyze] Отправка запроса в OpenRouter...");
    const response = await fetch("https://openrouter-proxy.ufugajirubu038.workers.dev/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "X-Forwarded-For": "8.8.8.8", // Фейковый IP-адрес клиента (Google DNS, США)
        "HTTP-Referer": "https://localhost:3000", // Заглушка, OpenRouter требует для статистики
        "X-Title": "Audio Tester PWA" // Название твоего проекта
      },
      body: JSON.stringify({
        model: "openai/gpt-audio-mini",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: "Ты учитель английского. Проверь произношение. Верни СТРОГО JSON: { transcription: string, is_perfect: boolean, score: number, errors: [{ word_or_phrase: string, correction: string, reason: string }] }"
          },
          {
            role: "user",
            content: [
              { type: "text", text: `Ожидаемая фраза: "${expectedEnglish}". Найди ошибки в произношении или грамматике в прикрепленном аудио.` },
              { type: "input_audio", input_audio: { data: audioBase64, format: "wav" } }
            ]
          }
        ]
      })
    });

    console.log(`[API /analyze] Статус ответа OpenRouter: ${response.status} ${response.statusText}`);

    const data = await response.json();

    if (data.error) {
      console.error("[API /analyze] Ошибка от OpenRouter:", data.error);
      return NextResponse.json({ error: data.error.message }, { status: 500 });
    }

    const rawContent = data.choices[0]?.message?.content || "{}";
    console.log("[API /analyze] Сырой ответ от модели:", rawContent);

    const resultJson = JSON.parse(rawContent);
    console.log("[API /analyze] Успешно распарсили JSON:", resultJson);
    
    console.log("=== [API /analyze] КОНЕЦ ЗАПРОСА ===");
    return NextResponse.json(resultJson);

  } catch (error) {
    console.error("[API /analyze] Ошибка сервера (возможно JSON.parse упал):", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}