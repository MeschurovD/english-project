import { NextResponse } from 'next/server';
import { fetch as undiciFetch, ProxyAgent } from 'undici';

// Формируем строку прокси из твоих данных (по-хорошему это надо вынести в .env.local)
const PROXY_URL = 'http://vMcpEY:jGHynZ@45.237.85.239:9319';
const proxyAgent = new ProxyAgent(PROXY_URL);

// Вспомогательная функция для создания заголовка WAV файла
function createWavHeader(dataLength: number, sampleRate: number = 24000) {
  const buffer = new ArrayBuffer(44);
  const view = new DataView(buffer);

  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // 1 = PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(36, 'data');
  view.setUint32(40, dataLength, true);

  return Buffer.from(buffer);
}

export async function POST(req: Request) {
  console.log("=== [API /tts] НАЧАЛО ЗАПРОСА ===");
  try {
    const { text } = await req.json();
    console.log("[API /tts] Получен текст для озвучки:", text);

    console.log("[API /tts] Отправка запроса через прокси США...");
    
    // Используем undiciFetch с диспетчером прокси на ОРИГИНАЛЬНЫЙ URL OpenRouter
    const response = await undiciFetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      dispatcher: proxyAgent, // <-- Направляем трафик через прокси
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "Accept": "text/event-stream"
      },
      // У undici нет свойства cache, поэтому Next.js не будет кэшировать этот запрос
      body: JSON.stringify({
        model: "openai/gpt-audio-mini",
        modalities: ["text", "audio"],
        audio: {
          voice: "alloy",
          format: "pcm16"
        },
        stream: true,
        messages: [
            {
              role: "system",
              content: "You are a pure text-to-speech engine. Read the user's text immediately. DO NOT add any conversational filler like 'Sure', 'Okay', or 'Here it is'. DO NOT acknowledge the request. Output ONLY the requested text."
            },
            { 
              role: "user", 
              content: text 
            }
          ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({})) as { error?: { message?: string } };
      console.error("[API /tts] Ошибка HTTP:", errorData);
      return NextResponse.json({ error: errorData.error?.message || "Ошибка API" }, { status: response.status });
    }

    if (!response.body) throw new Error("Нет тела ответа");

    // В undici (в зависимости от версии) body может быть ReadableStream или async iterable
    // Самый надежный способ прочитать его в нашем случае — через async iterator
    const pcmChunks: Buffer[] = [];
    let buffer = "";
    let isFinished = false;

    console.log("[API /tts] Начинаем чтение стрима...");

    // @ts-ignore - игнорируем ошибку TS, так как undici response.body итерируем
    for await (const chunk of response.body) {
      buffer += Buffer.from(chunk).toString('utf-8');
      const lines = buffer.split("\n");
      buffer = lines.pop() || ""; 

      for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine.startsWith("data: ")) {
          const dataStr = trimmedLine.slice(6).trim();
          
          if (dataStr === "[DONE]") {
            console.log("[API /tts] Стрим завершен: получено [DONE]");
            isFinished = true;
            break;
          }

          try {
            const parsed = JSON.parse(dataStr);
            const audioChunkBase64 = parsed.choices[0]?.delta?.audio?.data;
            if (audioChunkBase64) {
              pcmChunks.push(Buffer.from(audioChunkBase64, 'base64'));
            }
          } catch (e) {
            // Игнорируем неполные куски JSON
          }
        }
      }
      if (isFinished) break;
    }

    if (pcmChunks.length === 0) {
      console.error("[API /tts] OpenRouter не вернул аудио в стриме!");
      return NextResponse.json({ error: "Аудио не сгенерировано" }, { status: 500 });
    }

    // Собираем WAV
    const pcmBuffer = Buffer.concat(pcmChunks);
    const wavHeader = createWavHeader(pcmBuffer.length, 24000);
    const wavBuffer = Buffer.concat([wavHeader, pcmBuffer]);
    const finalBase64 = wavBuffer.toString('base64');

    console.log(`[API /tts] Успешно собрали WAV! Итоговая длина Base64: ${finalBase64.length} символов`);
    console.log("=== [API /tts] КОНЕЦ ЗАПРОСА ===");
    
    return NextResponse.json({ audioBase64: finalBase64 });

  } catch (error) {
    console.error("[API /tts] Внутренняя ошибка сервера:", error);
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}