"use client";

import { useState } from "react";
import { jewelryOptions, type JewelryKey } from "@/lib/stones";

export type Gender = "female" | "male" | "";

export interface QuestionFormData {
  name: string;
  gender: Gender;
  birthDate: string;
  jewelry: JewelryKey[];
}

interface QuestionFormProps {
  onSubmit: (data: QuestionFormData) => void;
}

const today = new Date().toISOString().split("T")[0];

const genderOptions: { key: Gender; label: string }[] = [
  { key: "female", label: "Женский" },
  { key: "male", label: "Мужской" },
];

export default function QuestionForm({ onSubmit }: QuestionFormProps) {
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender>("");
  const [birthDate, setBirthDate] = useState("");
  const [jewelry, setJewelry] = useState<JewelryKey[]>([]);
  const [error, setError] = useState("");

  function toggleJewelry(key: JewelryKey) {
    setJewelry((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!birthDate) {
      setError("Укажите дату рождения");
      return;
    }
    onSubmit({
      name: name.trim(),
      gender,
      birthDate,
      jewelry: jewelry.length ? jewelry : jewelryOptions.map((j) => j.key),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-1 flex-col justify-between px-6 pb-10 pt-10"
    >
      <div className="space-y-8">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold text-white">
            Расскажите о себе
          </h2>
          <p className="text-sm text-white/60">
            Это поможет точнее подобрать камни
          </p>
        </div>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-white/80">Ваше имя</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Например, Анна"
            className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-base text-white placeholder:text-white/30 outline-none focus:border-white/40"
          />
        </label>

        <div className="space-y-2">
          <span className="text-sm font-medium text-white/80">Пол</span>
          <div className="grid grid-cols-2 gap-2.5">
            {genderOptions.map((option) => {
              const active = gender === option.key;
              return (
                <button
                  type="button"
                  key={option.key}
                  onClick={() => setGender(option.key)}
                  className={`rounded-2xl border px-3.5 py-3 text-sm font-medium transition ${
                    active
                      ? "border-white/80 bg-white/90 text-purple-950"
                      : "border-white/15 bg-white/5 text-white/80"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-white/80">
            Дата рождения
          </span>
          <input
            type="date"
            required
            max={today}
            value={birthDate}
            onChange={(e) => {
              setBirthDate(e.target.value);
              setError("");
            }}
            className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-base text-white outline-none focus:border-white/40 [color-scheme:dark]"
          />
          {error && <span className="text-sm text-rose-400">{error}</span>}
        </label>

        <div className="space-y-2">
          <span className="text-sm font-medium text-white/80">
            Для чего подбираем камень?
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {jewelryOptions.map((option) => {
              const active = jewelry.includes(option.key);
              return (
                <button
                  type="button"
                  key={option.key}
                  onClick={() => toggleJewelry(option.key)}
                  className={`flex items-center gap-2 rounded-2xl border px-3.5 py-3 text-sm font-medium transition ${
                    active
                      ? "border-white/80 bg-white/90 text-purple-950"
                      : "border-white/15 bg-white/5 text-white/80"
                  }`}
                >
                  <span className="text-lg">{option.emoji}</span>
                  {option.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-white/40">
            Не выбрано — покажем рекомендации для всех украшений
          </p>
        </div>
      </div>

      <button
        type="submit"
        className="mt-8 w-full rounded-2xl bg-white py-4 text-base font-semibold text-purple-950 shadow-lg shadow-black/20 transition active:scale-[0.98]"
      >
        Узнать мои камни
      </button>
    </form>
  );
}
