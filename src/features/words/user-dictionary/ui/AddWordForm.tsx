'use client';

import { useState, useEffect, useRef } from 'react';
import { searchGlobalWords, addUserWord } from '../action';

export const AddWordForm = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [word, setWord] = useState('');
  const [translation, setTranslation] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [selectedWordId, setSelectedWordId] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Простой debounce для автокомплита
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (word.length >= 2 && !selectedWordId) {
        const results = await searchGlobalWords(word);
        setSuggestions(results);
      } else {
        setSuggestions([]);
      }
    };
    const timeoutId = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timeoutId);
  }, [word, selectedWordId]);

  const handleSelectSuggestion = (suggestion: any) => {
    setWord(suggestion.word);
    setTranslation(suggestion.translations.join(', '));
    setSelectedWordId(suggestion._id);
    setSuggestions([]);
  };

  const handleWordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setWord(e.target.value);
    setSelectedWordId(undefined); // Сбрасываем ID, если пользователь начал редактировать слово
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await addUserWord(word, translation, selectedWordId);
    if (res.error) {
      setError(res.error);
    } else {
      setWord('');
      setTranslation('');
      setSelectedWordId(undefined);
      setIsOpen(false);
    }
    setLoading(false);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-medium"
      >
        + Добавить новое слово
      </button>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold">Новое слово</h3>
        <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4 relative">
        {error && <p className="text-red-500 text-sm">{error}</p>}
        
        <div className="relative">
          <label className="block text-sm text-gray-700 mb-1">Слово на английском</label>
          <input
            type="text"
            required
            value={word}
            onChange={handleWordChange}
            autoComplete="off"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="Например: apple"
          />
          
          {/* Выпадающий список подсказок */}
          {suggestions.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg">
              {suggestions.map((s) => (
                <div
                  key={s._id}
                  onClick={() => handleSelectSuggestion(s)}
                  className="px-4 py-2 hover:bg-indigo-50 cursor-pointer border-b last:border-0"
                >
                  <span className="font-medium">{s.word}</span>
                  <span className="text-gray-500 text-sm ml-2">— {s.translations.join(', ')}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm text-gray-700 mb-1">Перевод на русский</label>
          <input
            type="text"
            required
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="Например: яблоко"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !word || !translation}
          className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Добавление...' : 'Сохранить в мой словарь'}
        </button>
      </form>
    </div>
  );
};