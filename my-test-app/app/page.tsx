"use client";

import { useState } from "react";
import WelcomeScreen from "@/components/WelcomeScreen";
import QuestionForm, { type QuestionFormData } from "@/components/QuestionForm";
import ResultScreen from "@/components/ResultScreen";
import { calculateLifePathNumber, calculateZodiacSign } from "@/lib/numerology";

type Step = "welcome" | "form" | "result";

export default function Home() {
  const [step, setStep] = useState<Step>("welcome");
  const [answers, setAnswers] = useState<QuestionFormData | null>(null);

  function handleSubmit(data: QuestionFormData) {
    setAnswers(data);
    setStep("result");
  }

  function handleRestart() {
    setAnswers(null);
    setStep("welcome");
  }

  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-purple-950 via-indigo-950 to-black">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        {step === "welcome" && (
          <WelcomeScreen onStart={() => setStep("form")} />
        )}
        {step === "form" && <QuestionForm onSubmit={handleSubmit} />}
        {step === "result" && answers && (
          <ResultScreen
            name={answers.name}
            gender={answers.gender}
            birthDate={answers.birthDate}
            lifePathNumber={calculateLifePathNumber(answers.birthDate)}
            zodiacKey={calculateZodiacSign(answers.birthDate)}
            selectedJewelry={answers.jewelry}
            onRestart={handleRestart}
          />
        )}
      </div>
    </div>
  );
}
