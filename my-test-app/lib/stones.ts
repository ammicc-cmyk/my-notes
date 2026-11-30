import type { ZodiacKey } from "./numerology";

export type JewelryKey = "bracelet" | "necklace" | "earrings" | "ring";

export interface LifePathProfile {
  title: string;
  stones: string[];
  description: string;
  gradient: string;
}

export interface ZodiacProfile {
  name: string;
  emoji: string;
  dates: string;
  stones: string[];
}

export const lifePathProfiles: Record<number, LifePathProfile> = {
  1: {
    title: "Лидер и первопроходец",
    stones: ["Рубин", "Гранат", "Тигровый глаз"],
    description:
      "Число 1 говорит о сильной воле и стремлении быть первым. Эти камни усиливают уверенность и энергию действия.",
    gradient: "from-red-700 via-orange-600 to-amber-500",
  },
  2: {
    title: "Дипломат и миротворец",
    stones: ["Жемчуг", "Лунный камень", "Розовый кварц"],
    description:
      "Число 2 отвечает за чуткость и гармонию в отношениях. Эти камни смягчают эмоции и укрепляют интуицию.",
    gradient: "from-slate-300 via-indigo-200 to-purple-200",
  },
  3: {
    title: "Творец и вдохновитель",
    stones: ["Аметист", "Топаз", "Цитрин"],
    description:
      "Число 3 связано с творчеством и самовыражением. Эти камни раскрывают талант и притягивают вдохновение.",
    gradient: "from-violet-600 via-fuchsia-500 to-pink-400",
  },
  4: {
    title: "Строитель и практик",
    stones: ["Сапфир", "Гематит", "Оникс"],
    description:
      "Число 4 — это надёжность и порядок. Эти камни укрепляют стабильность и помогают держать фокус.",
    gradient: "from-blue-800 via-slate-700 to-slate-900",
  },
  5: {
    title: "Искатель свободы и перемен",
    stones: ["Изумруд", "Аквамарин", "Хризопраз"],
    description:
      "Число 5 любит движение и новизну. Эти камни поддерживают в переменах и открывают новые пути.",
    gradient: "from-emerald-500 via-teal-400 to-cyan-400",
  },
  6: {
    title: "Хранитель и гармонизатор",
    stones: ["Бирюза", "Розовый кварц", "Опал"],
    description:
      "Число 6 отвечает за заботу и любовь к близким. Эти камни укрепляют семейные узы и внутренний баланс.",
    gradient: "from-cyan-400 via-sky-300 to-pink-300",
  },
  7: {
    title: "Мыслитель и мистик",
    stones: ["Лунный камень", "Аметист", "Хризолит"],
    description:
      "Число 7 тянется к знаниям и внутреннему миру. Эти камни усиливают интуицию и ясность ума.",
    gradient: "from-indigo-400 via-purple-300 to-violet-200",
  },
  8: {
    title: "Управленец и стратег",
    stones: ["Оникс", "Лазурит", "Гранат"],
    description:
      "Число 8 связано с силой, властью и материальным успехом. Эти камни поддерживают уверенность в решениях.",
    gradient: "from-slate-900 via-blue-900 to-indigo-900",
  },
  9: {
    title: "Гуманист и мудрец",
    stones: ["Гелиотроп", "Рубин", "Коралл"],
    description:
      "Число 9 — это широта души и сострадание. Эти камни помогают отдавать и защищают энергию владельца.",
    gradient: "from-rose-600 via-red-500 to-orange-400",
  },
  11: {
    title: "Вдохновляющий провидец",
    stones: ["Горный хрусталь", "Лунный камень", "Аметист"],
    description:
      "Мастер-число 11 — это обострённая интуиция и духовность. Эти камни усиливают ясновидение и внутренний свет.",
    gradient: "from-purple-300 via-slate-100 to-indigo-200",
  },
  22: {
    title: "Мастер-строитель",
    stones: ["Изумруд", "Цитрин", "Малахит"],
    description:
      "Мастер-число 22 умеет воплощать большие идеи в реальность. Эти камни укрепляют цель и материальный успех.",
    gradient: "from-green-600 via-emerald-500 to-lime-400",
  },
  33: {
    title: "Мастер-учитель",
    stones: ["Бриллиант", "Сапфир", "Жемчуг"],
    description:
      "Мастер-число 33 связано с безусловной любовью и служением. Эти камни усиливают гармонию и чистоту намерений.",
    gradient: "from-sky-200 via-white to-purple-200",
  },
};

export const zodiacProfiles: Record<ZodiacKey, ZodiacProfile> = {
  aries: { name: "Овен", emoji: "♈️", dates: "21 марта — 19 апреля", stones: ["Алмаз", "Гранат", "Рубин"] },
  taurus: { name: "Телец", emoji: "♉️", dates: "20 апреля — 20 мая", stones: ["Изумруд", "Розовый кварц"] },
  gemini: { name: "Близнецы", emoji: "♊️", dates: "21 мая — 20 июня", stones: ["Агат", "Хризопраз"] },
  cancer: { name: "Рак", emoji: "♋️", dates: "21 июня — 22 июля", stones: ["Лунный камень", "Жемчуг"] },
  leo: { name: "Лев", emoji: "♌️", dates: "23 июля — 22 августа", stones: ["Янтарь", "Тигровый глаз"] },
  virgo: { name: "Дева", emoji: "♍️", dates: "23 августа — 22 сентября", stones: ["Сапфир", "Яшма"] },
  libra: { name: "Весы", emoji: "♎️", dates: "23 сентября — 22 октября", stones: ["Опал", "Лазурит"] },
  scorpio: { name: "Скорпион", emoji: "♏️", dates: "23 октября — 21 ноября", stones: ["Топаз", "Гранат"] },
  sagittarius: { name: "Стрелец", emoji: "♐️", dates: "22 ноября — 21 декабря", stones: ["Бирюза", "Топаз"] },
  capricorn: { name: "Козерог", emoji: "♑️", dates: "22 декабря — 19 января", stones: ["Оникс", "Гранат"] },
  aquarius: { name: "Водолей", emoji: "♒️", dates: "20 января — 18 февраля", stones: ["Аметист", "Аквамарин"] },
  pisces: { name: "Рыбы", emoji: "♓️", dates: "19 февраля — 20 марта", stones: ["Аквамарин", "Аметист"] },
};

export interface JewelryOption {
  key: JewelryKey;
  label: string;
  emoji: string;
  advice: string;
}

export const jewelryOptions: JewelryOption[] = [
  {
    key: "bracelet",
    label: "Браслет",
    emoji: "📿",
    advice: "носите на активной руке — камень будет работать в моменты действия и решений",
  },
  {
    key: "necklace",
    label: "Колье / ожерелье",
    emoji: "💎",
    advice: "камень ближе к сердцу усиливает эмоциональный баланс и внутреннее спокойствие",
  },
  {
    key: "earrings",
    label: "Серьги",
    emoji: "✨",
    advice: "камень рядом с головой помогает ясности мысли и интуиции",
  },
  {
    key: "ring",
    label: "Кольцо",
    emoji: "💍",
    advice: "камень на пальце усиливает волю и личную энергетику в каждом жесте",
  },
];
