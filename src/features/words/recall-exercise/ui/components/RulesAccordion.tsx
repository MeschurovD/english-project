type Rule = {
    _id: string;
    name: string;
    shortDescription: string;
    detailedDescription?: string;
    examples?: string[];
  };
  
  type RulesAccordionProps = {
    rules: Rule[];
  };
  
  export const RulesAccordion = ({ rules }: RulesAccordionProps) => {
    if (!rules || rules.length === 0) return null;
  
    return (
      <div className="border-t border-gray-100 pt-8 mt-4">
        <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">
          Используемые правила
        </h4>
        <div className="flex flex-col gap-4">
          {rules.map((rule) => (
            <details
              key={rule._id}
              className="group bg-gray-50 rounded-xl border border-gray-100 overflow-hidden [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex items-center justify-between cursor-pointer p-5 font-semibold text-gray-900 hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-indigo-600">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                    </svg>
                  </span>
                  {rule.name}
                  {!rule.detailedDescription && (
                    <span className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full animate-pulse ml-2 font-medium">
                      Генерируем подробности...
                    </span>
                  )}
                </div>
                <span className="transition group-open:rotate-180 text-gray-400">
                  <svg fill="none" height="24" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="24">
                    <path d="M6 9l6 6 6-6"></path>
                  </svg>
                </span>
              </summary>
  
              <div className="px-5 pb-5 pt-2 text-gray-700 text-sm sm:text-base border-t border-gray-100 bg-white">
                <p className="font-medium text-gray-900 mb-4">{rule.shortDescription}</p>
  
                {rule.detailedDescription && (
                  <div className="space-y-4 animate-in fade-in duration-500">
                    <p className="whitespace-pre-wrap leading-relaxed">{rule.detailedDescription}</p>
  
                    {rule.examples && rule.examples.length > 0 && (
                      <div className="bg-indigo-50/50 p-4 rounded-lg border border-indigo-100/50 mt-4">
                        <p className="font-semibold text-indigo-900 mb-2 text-sm uppercase tracking-wide">
                          Примеры:
                        </p>
                        <ul className="space-y-2">
                          {rule.examples.map((ex, idx) => (
                            <li key={idx} className="flex gap-2">
                              <span className="text-indigo-400">•</span>
                              <span>{ex}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    );
  };