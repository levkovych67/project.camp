// src/widgets/models/registry.ts
// Перелік 3D-моделей головної: на кожну цінність — три варіанти, з яких власник обирає один (свайпом у блоці).
// Тут лише назви й пояснення; самі сцени — у values.tsx (ключ сцени = `${цінність}/${key}`).

export type ModelVariant = {
  key: string;
  title: string;
  /** Чому ця модель про цю цінність */
  idea: string;
  /** sway — модель не крутиться довкола, а похитується обличчям до глядача */
  spin?: 'full' | 'sway';
};

export const VALUE_MODELS: Record<string, ModelVariant[]> = {
  vilnist: [
    { key: 'bird', title: 'Птах над хребтом', idea: 'Птах кружляє над горами: летиш куди хочеш, а гори лишаються орієнтиром.' },
    { key: 'plane', title: 'Паперовий літачок', idea: 'Літачок із зошита робить петлю над галявиною. Той самий, що в дудлах старого сайту.' },
    { key: 'kite', title: 'Повітряний змій', idea: 'Змій високо в небі, а мотузку тримає дитина: свобода, якою керуєш сам.', spin: 'sway' },
  ],
  svidomist: [
    { key: 'vatra', title: 'Ватра', idea: 'Коло біля вогню: вечірні розмови, де чують кожного.' },
    { key: 'compass', title: 'Компас', idea: 'Стрілка шукає північ: розумієш, де ти і куди йдеш.', spin: 'sway' },
    { key: 'candle', title: 'Свічка', idea: '«Свічка» о 23:00 — табірна традиція говорити про прожитий день.' },
  ],
  dukhovnist: [
    { key: 'moon', title: 'Гори і місяць', idea: 'Нічні хребти, молодий місяць і намет зі світлом: розмови після опівночі.' },
    { key: 'cairn', title: "Кам'яний тур", idea: 'Камені, складені в рівновазі: тиша, у якій чути себе.' },
    { key: 'trembita', title: 'Трембіта', idea: 'Голос Карпат, який чути через усю долину.', spin: 'sway' },
  ],
  proaktyvnist: [
    { key: 'rocket', title: 'Ракета', idea: 'Власна ракета вже на старті: придумав — запускай.' },
    { key: 'summit', title: 'Прапор на вершині', idea: 'Стежка на гору і прапор нагорі: дійти туди, куди сам вирішив.' },
    { key: 'megaphone', title: 'Мегафон', idea: 'Скажи вголос, що хочеш зробити, — і табір підхопить.', spin: 'sway' },
  ],
};

export const variantOf = (value: string, key: string | undefined): ModelVariant => {
  const variants = VALUE_MODELS[value] ?? [];
  return variants.find((v) => v.key === key) ?? variants[0];
};
