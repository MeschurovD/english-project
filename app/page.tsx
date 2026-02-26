"use client";
import { useRef } from 'react';
import { useAudioStore } from '@/store/useAudioStore';

export default function Home() {

  const { 
    inputText, setInputText, 
    generatedAudioUrl, setGeneratedAudioUrl,
    isRecording, setIsRecording,
    isLoading, setIsLoading,
    analysisResult, setAnalysisResult 
  } = useAudioStore();

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleGenerateAudio = async () => {
    console.log("[UI] Клик по 'Сгенерировать эталонное аудио'");
    setIsLoading(true);
    try {
      console.log(`[UI] Отправка текста на /api/tts: "${inputText}"`);
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText })
      });
      
      const data = await res.json();
      
      if (data.audioBase64) {
        console.log(`[UI] Успешно получено аудио от /api/tts. Длина Base64: ${data.audioBase64.length}`);
        setGeneratedAudioUrl(`data:audio/wav;base64,${data.audioBase64}`);
      } else {
        console.error("[UI] Ошибка: бэкенд не вернул audioBase64", data);
      }
    } catch (error) {
      console.error("[UI] Сетевая ошибка при вызове /api/tts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    console.log("[UI] Клик по кнопке записи микрофона");
    try {
      console.log("[UI] Запрос доступа к микрофону у браузера...");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log("[UI] Доступ получен. Инициализация MediaRecorder...");
      
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          console.log(`[MediaRecorder] Получен чанк данных, размер: ${event.data.size} байт`);
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        console.log("[MediaRecorder] Запись остановлена. Сборка Blob...");
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        console.log(`[MediaRecorder] Итоговый аудиофайл: ${audioBlob.size} байт, тип: ${audioBlob.type}`);
        
        await processAndAnalyze(audioBlob);
        
        // Отключаем индикатор микрофона во вкладке
        stream.getTracks().forEach(track => track.stop());
        console.log("[MediaRecorder] Треки микрофона отключены");
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setAnalysisResult(null);
      console.log("[UI] Запись началась. Запущен таймер на 5 секунд.");

      setTimeout(() => {
        if (mediaRecorderRef.current?.state === "recording") {
          console.log("[UI] Таймер истек. Принудительная остановка записи...");
          mediaRecorderRef.current.stop();
          setIsRecording(false);
        }
      }, 5000);

    } catch (error) {
      console.error("[UI] Ошибка доступа к микрофону (возможно, не HTTPS или пользователь запретил):", error);
    }
  };

  const processAndAnalyze = async (blob: Blob) => {
    console.log("[UI] Начало конвертации Blob -> Base64");
    setIsLoading(true);
    
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = async () => {
      const base64String = (reader.result as string).split(',')[1];
      console.log(`[UI] Конвертация завершена. Длина Base64: ${base64String.length}`);
      
      try {
        console.log("[UI] Отправка данных на /api/analyze...");
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            audioBase64: base64String,
            expectedEnglish: inputText
          })
        });
        
        const data = await res.json();
        console.log("[UI] Ответ от /api/analyze получен:", data);
        setAnalysisResult(data);
      } catch (error) {
        console.error("[UI] Сетевая ошибка при вызове /api/analyze:", error);
      } finally {
        setIsLoading(false);
        console.log("[UI] Процесс анализа завершен.");
      }
    };
  };

  return (
    <main className="min-h-screen p-8 bg-gray-50 flex flex-col items-center">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-sm p-6 space-y-8">
        <h1 className="text-2xl font-bold text-gray-800">Тренажер произношения (GPT Audio Mini)</h1>
        
        {/* Блок ввода текста */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-gray-600">Фраза на английском:</label>
          <input 
            type="text" 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button 
            onClick={handleGenerateAudio}
            disabled={isLoading || isRecording}
            className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors disabled:opacity-50"
          >
            Сгенерировать эталонное аудио
          </button>
        </div>

        {/* Плеер эталонного аудио */}
        {generatedAudioUrl && (
          <div className="p-4 bg-gray-50 rounded-xl border">
            <p className="text-sm text-gray-500 mb-2">Эталон:</p>
            <audio src={generatedAudioUrl} controls className="w-full" />
          </div>
        )}

        <hr className="border-gray-100" />

        {/* Блок записи */}
        <div className="flex flex-col items-center space-y-4">
          <button 
            onClick={startRecording}
            disabled={isLoading || isRecording}
            className={`w-32 h-32 rounded-full flex items-center justify-center text-white text-lg font-medium shadow-lg transition-all ${
              isRecording 
                ? 'bg-red-500 animate-pulse scale-105' 
                : 'bg-black hover:bg-gray-800 disabled:bg-gray-300'
            }`}
          >
            {isRecording ? 'Запись...' : '🎤 Начать'}
          </button>
          <p className="text-sm text-gray-500">Нажми, чтобы записать 5 секунд</p>
        </div>

        {/* Результат анализа */}
        {isLoading && <p className="text-center text-gray-500 animate-pulse">Модель думает...</p>}
        
        {analysisResult && (
          <div className={`p-5 rounded-xl border ${analysisResult.is_perfect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <h3 className="font-bold mb-2">
              Оценка: {analysisResult.score}/100 
              {analysisResult.is_perfect ? ' 🎉 Идеально!' : ' 🧐 Есть ошибки'}
            </h3>
            <p className="mb-4 text-gray-700"><strong>Ты сказал:</strong> {analysisResult.transcription}</p>
            
            {analysisResult.errors?.length > 0 && (
              <ul className="space-y-2">
                {analysisResult.errors.map((err, i) => (
                  <li key={i} className="bg-white p-3 rounded-lg shadow-sm border text-sm">
                    <span className="text-red-500 line-through mr-2">{err.word_or_phrase}</span>
                    <span className="text-green-600 font-bold mr-2">→ {err.correction}</span>
                    <span className="text-gray-500 block mt-1">{err.reason}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </main>
  );
}