import { UploadWordsForm } from '@/features/words/upload/ui/UploadWordsForm';

export default function AdminWordsPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Управление словарем</h1>
          <p className="text-gray-600 mt-2">
            Загружайте новые слова пачками. Обязательные поля: <code>word</code> и <code>translations</code> (массив).
          </p>
        </div>

        <UploadWordsForm />
        
      </div>
    </div>
  );
}