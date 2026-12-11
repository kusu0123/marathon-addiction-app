import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Brain,
  Check,
  ChevronRight,
  Dumbbell,
  HeartPulse,
  Sparkles,
} from 'lucide-react';
import {
  EXPERIENCE_OPTIONS,
  INTENSITY_OPTIONS,
  SLOT_DUMMY_REWARDS,
  SLOT_DUMMY_TIMES,
  calculateSimulation,
} from '../data/coachingData';
import { SimulationResult, UserProfile } from '../types';

interface DiagnosisSlotScreenProps {
  initialProfile: UserProfile;
  onStartProgram: (profile: UserProfile, simulation: SimulationResult) => void;
  onTriggerBurst: () => void;
}

export const DiagnosisSlotScreen: React.FC<DiagnosisSlotScreenProps> = ({
  initialProfile,
  onStartProgram,
  onTriggerBurst,
}) => {
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [view, setView] = useState<'form' | 'slot'>('form');
  const [result, setResult] = useState<SimulationResult | null>(null);

  const [activeYear, setActiveYear] = useState<1 | 2 | 3>(1);
  const [unlockedYear, setUnlockedYear] = useState<0 | 1 | 2 | 3>(0);
  const [slotStage, setSlotStage] = useState<'idle' | 'spinning' | 'stopped'>('idle');
  const [stoppedReels, setStoppedReels] = useState<number>(0);

  const [spinTimeIdx, setSpinTimeIdx] = useState(0);
  const [spinStats, setSpinStats] = useState({ stamina: 50, mental: 50, strength: 50 });
  const [spinRewardIdx, setSpinRewardIdx] = useState(0);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    if (slotStage !== 'spinning') return;

    const interval = window.setInterval(() => {
      setSpinTimeIdx((prev) => (prev + 1) % SLOT_DUMMY_TIMES.length);
      setSpinRewardIdx((prev) => (prev + 1) % SLOT_DUMMY_REWARDS.length);
      setSpinStats({
        stamina: 35 + Math.floor(Math.random() * 60),
        mental: 35 + Math.floor(Math.random() * 60),
        strength: 35 + Math.floor(Math.random() * 60),
      });
    }, 70);

    return () => window.clearInterval(interval);
  }, [slotStage]);

  const spinForYear = (year: 1 | 2 | 3) => {
    clearTimers();
    setActiveYear(year);
    setSlotStage('spinning');
    setStoppedReels(0);

    timersRef.current.push(window.setTimeout(() => setStoppedReels(1), 650));
    timersRef.current.push(window.setTimeout(() => setStoppedReels(2), 1150));
    timersRef.current.push(
      window.setTimeout(() => {
        setStoppedReels(3);
        setSlotStage('stopped');
        setUnlockedYear((prev) => (year > prev ? year : prev));
        onTriggerBurst();
      }, 1650)
    );
  };

  const handleEnterSlotScreen = () => {
    const sim = calculateSimulation(profile);
    setResult(sim);
    setUnlockedYear(0);
    setView('slot');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    spinForYear(1);
  };

  const handleBackToForm = () => {
    clearTimers();
    setSlotStage('idle');
    setView('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectUnlockedYear = (year: 1 | 2 | 3) => {
    if (slotStage === 'spinning' || year > unlockedYear) return;
    setActiveYear(year);
    setStoppedReels(3);
    setSlotStage('stopped');
  };

  const activeYearData = result?.yearly[activeYear - 1] ?? null;
  const prevYearData =
    activeYear > 1 && result ? result.yearly[activeYear - 2] : null;
  const minutesImproved =
    activeYearData && prevYearData
      ? prevYearData.predictedMinutes - activeYearData.predictedMinutes
      : 0;

  const reel1Locked = stoppedReels >= 1 && activeYearData !== null;
  const reel2Locked = stoppedReels >= 2 && activeYearData !== null;
  const reel3Locked = stoppedReels >= 3 && activeYearData !== null;

  /* ------------------------------------------------------------------------ */
  /* VIEW 1: シンプルで迷わない初期診断画面                                   */
  /* ------------------------------------------------------------------------ */
  if (view === 'form') {
    return (
      <div className="mx-auto max-w-xl px-4 pb-24 pt-10">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 h-24 w-24 overflow-hidden rounded-full border-2 border-[#39ff14] shadow-[0_0_24px_rgba(57,255,20,0.35)]">
            <img
              src="/coach-normal.jpg"
              alt="脳科学マラソンコーチ"
              className="h-full w-full object-cover"
            />
          </div>
          <h1 className="font-cyber text-3xl font-black tracking-tight text-white sm:text-4xl">
            マラソン<span className="text-[#39ff14]">中毒</span>メーカー
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            3つの質問に答えて、あなたの未来をシミュレーションしましょう
          </p>
        </div>

        <div className="space-y-6 rounded-2xl border border-slate-800 bg-[#0d131f]/95 p-6 shadow-2xl">
          {/* 1. 年齢 */}
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-200">
              年齢
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={15}
                max={85}
                value={profile.age}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    age: Math.max(15, Math.min(85, Number(e.target.value) || 15)),
                  })
                }
                className="font-cyber w-28 rounded-xl border border-slate-700 bg-[#070b12] px-4 py-2.5 text-center text-2xl font-bold text-[#39ff14] outline-none focus:border-[#39ff14]"
              />
              <span className="text-sm font-bold text-slate-400">歳</span>
            </div>
          </div>

          {/* 2. 運動経験 */}
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-200">
              運動経験
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {EXPERIENCE_OPTIONS.map((opt) => {
                const active = profile.experience === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setProfile({ ...profile, experience: opt.value })
                    }
                    className={`rounded-xl border p-3 text-center transition ${
                      active
                        ? 'border-[#39ff14] bg-[#39ff14]/15 text-white shadow-[0_0_14px_rgba(57,255,20,0.18)]'
                        : 'border-slate-800 bg-[#090e17] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-sm font-bold">{opt.label}</div>
                    <div className="mt-1 text-[11px] leading-tight text-slate-400">
                      {opt.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. トレーニング強度 */}
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-200">
              希望のトレーニング強度
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {INTENSITY_OPTIONS.map((opt) => {
                const active = profile.intensity === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setProfile({ ...profile, intensity: opt.value })
                    }
                    className={`rounded-xl border p-3 text-center transition ${
                      active
                        ? 'border-[#ff6b00] bg-[#ff6b00]/15 text-white shadow-[0_0_14px_rgba(255,107,0,0.2)]'
                        : 'border-slate-800 bg-[#090e17] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-sm font-bold">{opt.label}</div>
                    <div className="mt-1 text-[11px] leading-tight text-slate-400">
                      {opt.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleEnterSlotScreen}
            className="animate-glow-green mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#39ff14] to-emerald-400 py-4 text-base font-black text-slate-950 transition hover:brightness-110 active:scale-[0.99]"
          >
            <Sparkles className="h-5 w-5" />
            未来をシミュレーションする（スロットへ）
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* VIEW 2: 1年ごとに回せるスッキリしたスロット画面                          */
  /* ------------------------------------------------------------------------ */
  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-6">
      {/* 戻るリンク */}
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={handleBackToForm}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-400 transition hover:bg-slate-800/70 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          診断に戻る
        </button>
        <span className="text-xs font-bold text-slate-400">
          1年ごとの成長シミュレーション
        </span>
      </div>

      {/* 1年後 → 2年後 → 3年後 ステップタブ */}
      <div className="mb-5 grid grid-cols-3 gap-2.5">
        {([1, 2, 3] as const).map((yr) => {
          const isUnlocked = yr <= unlockedYear;
          const isActive = yr === activeYear;
          const yrData = result?.yearly[yr - 1];

          return (
            <button
              key={yr}
              type="button"
              disabled={!isUnlocked || slotStage === 'spinning'}
              onClick={() => handleSelectUnlockedYear(yr)}
              className={`rounded-xl border px-3 py-2.5 text-left transition ${
                isActive
                  ? 'border-[#39ff14] bg-[#39ff14]/15'
                  : isUnlocked
                  ? 'border-slate-700 bg-[#0d131f] hover:border-slate-500'
                  : 'cursor-not-allowed border-slate-800/80 bg-slate-950/40 opacity-45'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-black">
                <span className={isActive ? 'text-[#39ff14]' : 'text-slate-200'}>
                  {yr}年後
                </span>
                {isUnlocked && <Check className="h-3.5 w-3.5 text-[#39ff14]" />}
              </div>
              <div className="font-cyber mt-0.5 truncate text-xs font-bold text-slate-400">
                {isUnlocked && yrData
                  ? yrData.predictedTime
                  : isActive && slotStage === 'spinning'
                  ? '抽選中...'
                  : '---'}
              </div>
            </button>
          );
        })}
      </div>

      {/* スロット結果カード */}
      <div className="rounded-2xl border border-[#39ff14]/40 bg-[#0d131f] p-6 shadow-[0_0_35px_rgba(57,255,20,0.1)]">
        {/* 1. 予想タイム */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-5 text-center">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-400">
            <span>{activeYear}年後の予想フルマラソンタイム</span>
            {reel1Locked && minutesImproved > 0 && (
              <span className="rounded-full bg-[#ff6b00]/20 px-2.5 py-0.5 text-[11px] font-black text-[#ff6b00]">
                -{minutesImproved}分短縮！
              </span>
            )}
          </div>
          <div
            className={`font-cyber mt-2 text-2xl font-black sm:text-4xl ${
              reel1Locked
                ? 'animate-pop-in text-[#39ff14]'
                : 'animate-slot-spin text-slate-400'
            }`}
          >
            {reel1Locked
              ? activeYearData.timeHeadline
              : SLOT_DUMMY_TIMES[spinTimeIdx]}
          </div>
        </div>

        {/* 2. パラメーター */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            {
              label: '体力',
              value: reel2Locked
                ? activeYearData.statGains.stamina
                : spinStats.stamina,
              icon: HeartPulse,
              barColor: 'bg-[#39ff14]',
              textColor: 'text-[#39ff14]',
            },
            {
              label: '精神力',
              value: reel2Locked
                ? activeYearData.statGains.mental
                : spinStats.mental,
              icon: Brain,
              barColor: 'bg-cyan-400',
              textColor: 'text-cyan-400',
            },
            {
              label: '筋力',
              value: reel2Locked
                ? activeYearData.statGains.strength
                : spinStats.strength,
              icon: Dumbbell,
              barColor: 'bg-[#ff6b00]',
              textColor: 'text-[#ff6b00]',
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1 text-slate-300">
                    <Icon className={`h-3.5 w-3.5 ${stat.textColor}`} />
                    {stat.label}
                  </span>
                  <span className={`font-cyber ${stat.textColor}`}>
                    {stat.value}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${stat.barColor} transition-all duration-300`}
                    style={{ width: `${stat.value}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* 3. 得られるメリット */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <div className="mb-2.5 text-xs font-bold text-slate-400">
            走ることで得られる変化・メリット
          </div>
          {reel3Locked ? (
            <ul className="space-y-2">
              {activeYearData.rewards.map((reward) => (
                <li
                  key={reward}
                  className="animate-pop-in flex items-center gap-2 text-sm font-bold text-slate-100"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#39ff14]" />
                  {reward}
                </li>
              ))}
            </ul>
          ) : (
            <div className="animate-slot-spin py-2 text-center text-sm font-bold text-slate-400">
              {SLOT_DUMMY_REWARDS[spinRewardIdx]}
            </div>
          )}
        </div>

        {/* アクションボタン */}
        {slotStage === 'stopped' && activeYearData && result && (
          <div className="animate-pop-in mt-6">
            {unlockedYear < 3 ? (
              <button
                type="button"
                onClick={() => spinForYear((unlockedYear + 1) as 2 | 3)}
                className="animate-glow-green flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#39ff14] to-emerald-400 py-4 text-base font-black text-slate-950 transition hover:brightness-110"
              >
                <Sparkles className="h-5 w-5" />
                {unlockedYear === 1
                  ? '2年後のスロットを回す'
                  : '3年後のスロットを回す'}
                <ChevronRight className="h-5 w-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onStartProgram(profile, result)}
                className="animate-glow-orange flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ff6b00] to-amber-500 py-4 text-base font-black text-slate-950 transition hover:brightness-110"
              >
                シミュレーションを現実にする（今日の目標へ）
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
