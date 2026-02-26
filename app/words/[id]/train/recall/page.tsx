import { ActiveRecallExercise } from '@/features/words/recall-exercise/ui/ActiveRecallExercise';

export default async function RecallTrainingPage({ params }: { params: { id: string } }) {
    // 2. Распаковываем промис
    const resolvedParams = await params;
    const wordId = resolvedParams.id;
    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <ActiveRecallExercise wordId={wordId} />
        </div>
    );
}