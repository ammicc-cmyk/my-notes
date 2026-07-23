import {
  jewelryOptions,
  lifePathProfiles,
  zodiacProfiles,
  type JewelryKey,
} from "@/lib/stones";
import type { ZodiacKey } from "@/lib/numerology";
import type { Gender } from "./QuestionForm";

interface ResultScreenProps {
  name: string;
  gender: Gender;
  birthDate: string;
  lifePathNumber: number;
  zodiacKey: ZodiacKey;
  selectedJewelry: JewelryKey[];
  onRestart: () => void;
}

function formatBirthDate(birthDate: string): string {
  const [year, month, day] = birthDate.split("-");
  return `${day}.${month}.${year}`;
}

const genderLabels: Record<Exclude<Gender, "">, string> = {
  female: "Женский",
  male: "Мужской",
};

function StoneChips({ stones }: { stones: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {stones.map((stone) => (
        <span
          key={stone}
          className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-sm font-medium text-white"
        >
          {stone}
        </span>
      ))}
    </div>
  );
}

export default function ResultScreen({
  name,
  gender,
  birthDate,
  lifePathNumber,
  zodiacKey,
  selectedJewelry,
  onRestart,
}: ResultScreenProps) {
  const lifePath = lifePathProfiles[lifePathNumber];
  const zodiac = zodiacProfiles[zodiacKey];
  const allStones = Array.from(new Set([...lifePath.stones, ...zodiac.stones]));
  const primaryStone = allStones[0];

  const selectedJewelryOptions = jewelryOptions.filter((option) =>
    selectedJewelry.includes(option.key)
  );

  const orderSubject = `Заказ камней${name ? ` — ${name}` : ""}`;
  const orderBody = [
    name && `Имя: ${name}`,
    gender && `Пол: ${genderLabels[gender]}`,
    `Число жизненного пути: ${lifePathNumber} (${lifePath.title})`,
    `Рекомендованные камни: ${lifePath.stones.join(", ")}`,
    `Знак зодиака: ${zodiac.name} (${zodiac.stones.join(", ")})`,
    "",
    "Хочу заказать:",
    ...selectedJewelryOptions.map(
      (option) => `— ${option.label}: ${primaryStone}`
    ),
  ]
    .filter(Boolean)
    .join("\n");

  const orderHref = `mailto:?subject=${encodeURIComponent(
    orderSubject
  )}&body=${encodeURIComponent(orderBody)}`;

  return (
    <div className="flex flex-1 flex-col gap-6 px-6 pb-10 pt-8">
      <div className="space-y-1 text-center">
        <p className="text-sm text-white/60">
          {name ? `${name}, вот ваши камни` : "Вот ваши камни"}
        </p>
        <p className="text-xs text-white/40">
          По дате рождения {formatBirthDate(birthDate)}
        </p>
      </div>

      <div
        className={`rounded-3xl bg-gradient-to-br ${lifePath.gradient} p-6 shadow-xl shadow-black/30`}
      >
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-black/25 text-3xl font-bold text-white">
            {lifePathNumber}
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-white/70">
              Число жизненного пути
            </p>
            <p className="text-lg font-semibold text-white">{lifePath.title}</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-white/90">
          {lifePath.description}
        </p>
        <div className="mt-4">
          <StoneChips stones={lifePath.stones} />
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{zodiac.emoji}</span>
          <div>
            <p className="text-base font-semibold text-white">
              {zodiac.name}
            </p>
            <p className="text-xs text-white/50">{zodiac.dates}</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-white/70">
          Дополняющие камни по знаку зодиака:
        </p>
        <div className="mt-2">
          <StoneChips stones={zodiac.stones} />
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-semibold text-white">
          Рекомендации для украшений
        </h3>
        {selectedJewelryOptions.map((option) => (
          <div
            key={option.key}
            className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"
          >
            <span className="text-xl">{option.emoji}</span>
            <div>
              <p className="text-sm font-semibold text-white">
                {option.label}: {primaryStone}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-white/60">
                {option.advice}
              </p>
            </div>
          </div>
        ))}
      </div>

      <a
        href={orderHref}
        className="mt-2 w-full rounded-2xl bg-white py-4 text-center text-base font-semibold text-purple-950 shadow-lg shadow-black/20 transition active:scale-[0.98]"
      >
        Заказать
      </a>

      <button
        onClick={onRestart}
        className="w-full rounded-2xl border border-white/20 py-4 text-base font-semibold text-white transition active:scale-[0.98]"
      >
        Начать заново
      </button>
    </div>
  );
}
