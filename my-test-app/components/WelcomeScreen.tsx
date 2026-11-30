interface WelcomeScreenProps {
  onStart: () => void;
}

export default function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-between px-6 pb-10 pt-16 text-center">
      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-purple-500 via-fuchsia-500 to-amber-400 text-5xl shadow-lg shadow-purple-900/40">
          💎
        </div>
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-white">
            Камни судьбы
          </h1>
          <p className="max-w-xs text-balance text-base leading-relaxed text-white/70">
            Узнайте, какие камни подходят именно вам по дате рождения — для
            браслета, колье, серёг или кольца.
          </p>
        </div>
      </div>

      <button
        onClick={onStart}
        className="w-full max-w-xs rounded-2xl bg-white py-4 text-base font-semibold text-purple-950 shadow-lg shadow-black/20 transition active:scale-[0.98]"
      >
        Начать
      </button>
    </div>
  );
}
