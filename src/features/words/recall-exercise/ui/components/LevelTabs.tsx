type LevelTabsProps = {
    level: 'easy' | 'medium' | 'hard';
    setLevel: (lvl: 'easy' | 'medium' | 'hard') => void;
    disabled?: boolean;
  };
  
  export const LevelTabs = ({ level, setLevel, disabled }: LevelTabsProps) => {
    if (disabled) return null;
    return (
      <div className="flex gap-2 mb-8 bg-gray-50 p-1.5 rounded-lg w-max">
        {(['easy', 'medium', 'hard'] as const).map((l) => (
          <button
            key={l}
            onClick={() => setLevel(l)}
            className={`px-5 py-2 text-sm font-semibold rounded-md capitalize transition-all ${
              level === l ? 'bg-white shadow-sm text-indigo-600 ring-1 ring-gray-200' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            {l === 'easy' ? 'Легкий' : l === 'medium' ? 'Средний' : 'Сложный'}
          </button>
        ))}
      </div>
    );
  };