import { useState, useEffect } from 'react';
import { generateRuleDetails } from '../action';

export const useGrammarRules = (initialRules: any[] = []) => {
  const [rules, setRules] = useState(initialRules);

  // Хак для избежания бесконечного цикла: зависим от строкового значения массива, а не от ссылки
  const rulesString = JSON.stringify(initialRules);

  useEffect(() => {
    // Обновляем только если правила реально пришли и мы их распарсили
    if (initialRules && initialRules.length > 0) {
      setRules(initialRules);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rulesString]); // <-- Подставляем строку в массив зависимостей

  // Фоновая загрузка деталей
  useEffect(() => {
    rules.forEach((rule) => {
      // Запрашиваем детали только если их нет и мы еще не начали запрос (чтобы не дублировать)
      if (!rule.detailedDescription && !rule.isFetching) {
        
        // Временно помечаем правило как загружаемое
        setRules((prev) => prev.map((r) => r._id === rule._id ? { ...r, isFetching: true } : r));

        generateRuleDetails(rule._id).then((res) => {
          if (res.success && res.rule) {
            setRules((prev) => prev.map((r) => (r._id === rule._id ? res.rule! : r)));
          } else {
             // Если ошибка, снимаем флаг загрузки
            setRules((prev) => prev.map((r) => r._id === rule._id ? { ...r, isFetching: false } : r));
          }
        });
      }
    });
  }, [rules]);

  return rules;
};