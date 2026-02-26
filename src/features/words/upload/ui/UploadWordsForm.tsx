'use client';

import { useState } from 'react';
// import { Button } from '@/components/ui/button';
import { bulkUploadWords, WordInput } from '../action';

export const UploadWordsForm = () => {
  const [mode, setMode] = useState<'text' | 'file'>('text');
  const [jsonText, setJsonText] = useState('');
  const [parsedData, setParsedData] = useState<WordInput[] | null>(null);
  
  const [error, setError] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Валидация JSON и структуры массива
  const validateAndSetData = (jsonString: string) => {
    setError('');
    setSuccessMsg('');
    setParsedData(null);

    if (!jsonString.trim()) return;

    try {
      const data = JSON.parse(jsonString);
      
      if (!Array.isArray(data)) {
        throw new Error('Ожидается массив объектов (например: [{...}, {...}])');
      }

      // Проверяем обязательные поля у первых нескольких элементов для быстрой обратной связи
      const sampleSize = Math.min(data.length, 5);
      for (let i = 0; i < sampleSize; i++) {
        if (!data[i].word || typeof data[i].word !== 'string') {
          throw new Error(`Ошибка в элементе ${i}: поле "word" обязательно и должно быть строкой.`);
        }
        if (!data[i].translations || !Array.isArray(data[i].translations)) {
          throw new Error(`Ошибка в слове "${data[i].word}": поле "translations" обязательно и должно быть массивом строк.`);
        }
      }

      setParsedData(data);
    } catch (err: any) {
      setError(err.message || 'Невалидный JSON формат');
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setJsonText(value);
    validateAndSetData(value);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setJsonText(content);
      validateAndSetData(content);
    };
    reader.readAsText(file);
  };

  const handleSubmit = async () => {
    if (!parsedData) return;
    
    setLoading(true);
    setError('');
    setSuccessMsg('');

    const result = await bulkUploadWords(parsedData);

    if (result.error) {
      setError(result.error);
    } else if (result.success) {
      setSuccessMsg(result.message!);
      setJsonText('');
      setParsedData(null);
      // Сбрасываем input file если он использовался
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    }
    
    setLoading(false);
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
      <div className="flex gap-4 border-b pb-4">
        <button
          onClick={() => setMode('text')}
          className={`pb-2 px-2 border-b-2 font-medium transition-colors ${
            mode === 'text' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Вставить JSON
        </button>
        <button
          onClick={() => setMode('file')}
          className={`pb-2 px-2 border-b-2 font-medium transition-colors ${
            mode === 'file' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Загрузить файл
        </button>
      </div>

      <div className="space-y-4">
        {mode === 'text' ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              JSON с массивом слов
            </label>
            <textarea
              className="w-full h-64 p-4 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder={'[\n  {\n    "word": "apple",\n    "translations": ["яблоко"],\n    "partOfSpeech": "noun"\n  }\n]'}
              value={jsonText}
              onChange={handleTextChange}
            />
          </div>
        ) : (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 transition-colors">
            <input
              type="file"
              id="file-upload"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center">
              <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <span className="text-gray-600 font-medium">Нажмите, чтобы выбрать JSON файл</span>
              <span className="text-gray-400 text-sm mt-1">Только файлы с расширением .json</span>
            </label>
          </div>
        )}

        {/* Обратная связь */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm border border-red-200">
            <strong>Ошибка валидации:</strong> {error}
          </div>
        )}
        
        {parsedData && !error && (
          <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm border border-green-200">
            ✅ JSON валиден. Найдено слов: {parsedData.length}.
          </div>
        )}

        {successMsg && (
          <div className="bg-blue-50 text-blue-700 p-4 rounded-lg text-sm border border-blue-200">
            🎉 {successMsg}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading || !!error || !parsedData}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white h-12"
        >
          {loading ? 'Загрузка в базу...' : `Загрузить ${parsedData ? parsedData.length : ''} слов`}
        </button>
      </div>
    </div>
  );
};