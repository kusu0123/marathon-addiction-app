import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  Infinity as InfinityIcon,
  Trophy,
  X,
} from 'lucide-react';
import {
  RACE_PRESETS,
  formatMinutesToJapanese,
} from '../data/coachingData';
import { RaceEntry, UserStats } from '../types';

/* -------------------------------------------------------------------------- */
/* 1. 達成時の全力褒め ＆ 脳内物質メーター                                    */
/* -------------------------------------------------------------------------- */
interface PraiseModalProps {
  open: boolean;
  message: string;
  subHeadline?: string;
  stats: UserStats;
  isRescue?: boolean;
  isGoalCertificate?: boolean;
  certificateTitle?: string;
  certificateBody?: string;
  dateLabel?: string;
  onConfirmShoesReady: () => void;
  onClose: () => void;
}

export const PraiseModal: React.FC<PraiseModalProps> = ({
  open,
  message,
  subHeadline,
  stats,
  isGoalCertificate = false,
  certificateTitle,
  certificateBody,
  dateLabel,
  onConfirmShoesReady,
  onClose,
}) => {
  const [shoesChecked, setShoesChecked] = useState(false);

  useEffect(() => {
    if (open) {
      setShoesChecked(false);
    }
  }, [open]);

  if (!open) return null;

  const handleComplete = () => {
    if (!shoesChecked) return;
    onConfirmShoesReady();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <div
        className={`animate-pop-in relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border-2 bg-[#0a101b] p-6 ${
          isGoalCertificate
            ? 'border-amber-400 shadow-[0_0_50px_rgba(251,191,36,0.35)]'
            : 'border-[#39ff14] shadow-[0_0_40px_rgba(57,255,20,0.3)]'
        }`}
      >

        {isGoalCertificate ? (
          /* 賞状風カード（週間ノルマ達成時） */
          <div className="relative overflow-hidden rounded-xl border-4 border-double border-amber-500 bg-[#fdfaf0] p-5 text-slate-900 shadow-inner">
            {/* 四隅の装飾 */}
            <span className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l-2 border-t-2 border-amber-600" />
            <span className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r-2 border-t-2 border-amber-600" />
            <span className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b-2 border-l-2 border-amber-600" />
            <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2 border-amber-600" />

            <div className="text-center">
              <div className="text-[10px] font-bold tracking-[0.25em] text-amber-700">
                CERTIFICATE OF ACHIEVEMENT
              </div>
              <h3 className="mt-1 font-serif text-2xl font-black tracking-[0.35em] text-slate-900">
                賞　状
              </h3>
              <div className="mt-1 text-xs font-bold text-amber-800">
                {certificateTitle ?? '今週のノルマ完全達成'}
              </div>
            </div>

            <div className="mt-4 border-y border-amber-300/80 py-3 text-left">
              <div className="font-serif text-sm font-black text-slate-900">
                ランナー 殿
              </div>
              <p className="mt-2 font-serif text-xs font-bold leading-relaxed text-slate-800">
                {certificateBody ??
                  'あなたは自ら設定した今週のランニングノルマを見事に達成しました。その圧倒的な継続力と脳内ドーパミンの覚醒をここに称えます。'}
              </p>
            </div>

            <div className="mt-3 flex items-end justify-between">
              <div className="font-serif text-[11px] font-bold text-slate-600">
                <div>{dateLabel ?? '本日'}</div>
                <div>マラソン中毒メーカー協会</div>
              </div>
              <div className="flex h-12 w-12 rotate-[-8deg] items-center justify-center rounded-full border-2 border-red-600 text-center text-[9px] font-black leading-tight text-red-600">
                目標
                <br />
                達成印
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3.5 pr-6">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[#39ff14] shadow-[0_0_14px_rgba(57,255,20,0.3)]">
              <img
                src="/coach-normal.jpg"
                alt="コーチ"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-black leading-snug text-white sm:text-lg">
                {subHeadline ?? 'スタンプ獲得！素晴らしい行動力です！'}
              </h3>

              <p className="mt-2 rounded-xl bg-[#39ff14]/10 p-3 text-xs font-bold leading-relaxed text-emerald-100 sm:text-sm">
                「{message}」
              </p>
            </div>
          </div>
        )}

        {/* 脳内物質メーター */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
          <div className="mb-3 flex items-center gap-1.5 text-xs font-black text-[#39ff14]">
            <Brain className="h-4 w-4" />
            今あなたの脳内でドーパミンが出ています！
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="mb-1 flex justify-between text-xs font-bold">
                <span className="text-slate-300">ドーパミン（やる気・快感）</span>
                <span className="font-cyber text-[#39ff14]">{stats.dopamine}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-[#39ff14] transition-all duration-700"
                  style={{ width: `${stats.dopamine}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs font-bold">
                <span className="text-slate-300">ランナーズハイ度</span>
                <span className="font-cyber text-[#ff6b00]">{stats.anandamide}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-[#ff6b00] transition-all duration-700"
                  style={{ width: `${stats.anandamide}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 20秒ルール（トレーニング後の必須チェック） */}
        <button
          type="button"
          onClick={() => setShoesChecked((v) => !v)}
          className={`mt-4 w-full rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] ${
            shoesChecked
              ? 'border-[#39ff14] bg-[#39ff14]/15 shadow-[0_0_24px_rgba(57,255,20,0.25)]'
              : 'animate-glow-orange border-[#ff6b00] bg-[#ff6b00]/12 hover:bg-[#ff6b00]/18'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <span
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 transition ${
                shoesChecked
                  ? 'border-[#39ff14] bg-[#39ff14] text-slate-950'
                  : 'border-[#ff6b00] bg-slate-950'
              }`}
            >
              {shoesChecked && <CheckCircle2 className="h-5 w-5" />}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-black ${
                    shoesChecked
                      ? 'bg-[#39ff14] text-slate-950'
                      : 'bg-[#ff6b00] text-slate-950'
                  }`}
                >
                  {shoesChecked ? '準備完了！' : '必須・20秒ルール'}
                </span>
                <span className="text-[11px] font-bold text-slate-300">
                  トレーニング後の仕上げ
                </span>
              </div>
              <div className="mt-1.5 text-base font-black leading-snug text-white">
                明日のためにシューズとウェアを玄関に置いた！
              </div>
              <div className="mt-1 text-[11px] leading-relaxed text-slate-300">
                前日のうちに準備しておけば、明日は20秒以内に走り出せます。
              </div>
            </div>
          </div>
        </button>

        <button
          type="button"
          disabled={!shoesChecked}
          onClick={handleComplete}
          className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl py-3.5 text-sm font-black transition ${
            shoesChecked
              ? 'bg-[#39ff14] text-slate-950 hover:brightness-110'
              : 'cursor-not-allowed border border-slate-800 bg-slate-900 text-slate-500'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {shoesChecked
            ? '準備完了！明日も20秒でスタートする'
            : '上の「20秒ルール」にチェックして完了'}
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. ステップ2：サボりそうな時の救済ミッション                               */
/* -------------------------------------------------------------------------- */
interface RescueModalProps {
  open: boolean;
  missionText: string;
  onCompleteRescue: () => void;
  onClose: () => void;
}

export const RescueModal: React.FC<RescueModalProps> = ({
  open,
  missionText,
  onCompleteRescue,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="animate-pop-in relative w-full max-w-sm rounded-2xl border border-cyan-400/50 bg-[#0b1220] p-6">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="閉じる"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 pr-6">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-cyan-400">
            <img
              src="/coach-normal.jpg"
              alt="コーチ"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="text-xs font-bold text-cyan-300">救済ミッション</div>
            <h3 className="mt-0.5 text-base font-black text-white">
              記録を途切れさせなければOK！
            </h3>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-cyan-400/30 bg-cyan-950/30 p-4 text-center text-base font-black text-white">
          「{missionText}」
        </div>

        <div className="mt-5 space-y-2">
          <button
            type="button"
            onClick={onCompleteRescue}
            className="w-full rounded-xl bg-cyan-400 py-3 text-sm font-black text-slate-950 transition hover:brightness-110"
          >
            これだけやった！（スタンプ獲得）
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl py-2 text-xs font-bold text-slate-400 hover:text-white"
          >
            キャンセル
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. ステップ4：サボり時の損失回避アラート                                   */
/* -------------------------------------------------------------------------- */
interface LossAversionModalProps {
  open: boolean;
  race: RaceEntry;
  streak: number;
  onComply: () => void;
}

export const LossAversionModal: React.FC<LossAversionModalProps> = ({
  open,
  race,
  streak,
  onComply,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-red-950/85 p-4 backdrop-blur-md">
      <div className="animate-shake-alert hazard-stripes w-full max-w-md rounded-2xl border-2 border-red-500 bg-[#140709] p-6 shadow-[0_0_50px_rgba(239,68,68,0.5)]">
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-red-500 shadow-[0_0_24px_rgba(239,68,68,0.6)]">
            <img
              src="/coach-alert.jpg"
              alt="激怒するコーチ"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-black text-red-400">
              <AlertTriangle className="h-4 w-4" />
              損失回避アラート発動
            </div>
            <div className="mt-1 text-base font-black text-[#ff6b00]">
              参加費{race.entryFee.toLocaleString()}円が消えます！
            </div>
          </div>
        </div>

        <p className="mt-4 rounded-xl border border-red-500/40 bg-red-950/60 p-3.5 text-base font-black leading-relaxed text-white">
          「ここでサボると参加費{race.entryFee.toLocaleString()}円とこれまでの努力（{streak}日連続）がすべてドブに捨てられます！今すぐ靴を履いてください！」
        </p>

        <button
          type="button"
          onClick={onComply}
          className="animate-glow-orange mt-6 w-full rounded-xl bg-gradient-to-r from-red-600 to-[#ff6b00] py-3.5 text-sm font-black text-white transition hover:brightness-110"
        >
          わかりました、今すぐ靴を履きます！
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. ステップ3：習慣化判定 ＆ フルマラソンエントリー（1画面で即完了）        */
/* -------------------------------------------------------------------------- */
interface HabitEntryModalProps {
  open: boolean;
  stampCount: number;
  defaultTargetMinutes: number;
  onConfirmEntry: (payload: {
    raceName: string;
    targetMinutes: number;
    totalDays: number;
    entryFee: number;
    weeklyQuotaRuns: number;
  }) => void;
  onDismiss: () => void;
}

export const HabitEntryModal: React.FC<HabitEntryModalProps> = ({
  open,
  stampCount,
  defaultTargetMinutes,
  onConfirmEntry,
  onDismiss,
}) => {
  const [raceName, setRaceName] = useState(RACE_PRESETS[0].name);
  const [targetHours, setTargetHours] = useState(
    Math.floor(defaultTargetMinutes / 60)
  );
  const [targetMins, setTargetMins] = useState(defaultTargetMinutes % 60);
  const [weeklyQuotaRuns, setWeeklyQuotaRuns] = useState(3);

  useEffect(() => {
    if (open) {
      setTargetHours(Math.floor(defaultTargetMinutes / 60));
      setTargetMins(defaultTargetMinutes % 60);
    }
  }, [open, defaultTargetMinutes]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-4">
      <div className="animate-pop-in relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-[#ff6b00] bg-[#0c111c] p-5 shadow-[0_0_45px_rgba(255,107,0,0.3)] sm:p-6">
        <button
          type="button"
          onClick={onDismiss}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="閉じる"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3.5 pr-6">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[#ff6b00] shadow-[0_0_16px_rgba(255,107,0,0.35)]">
            <img
              src="/coach-normal.jpg"
              alt="コーチ"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="text-xs font-black text-[#ff6b00]">
              スタンプ {stampCount} 個達成！習慣化クリア
            </div>
            <h3 className="mt-0.5 text-lg font-black leading-snug text-white">
              今のあなたなら
              <span className="text-[#39ff14]">フルマラソン完走間違いなし！</span>
            </h3>
          </div>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          参加費1万円を支払って大会にエントリーし、「サボると損をする」本番カウントダウンモードへ進みましょう。
        </p>

        <div className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-300">
              エントリーする大会名
            </label>
            <input
              type="text"
              value={raceName}
              onChange={(e) => setRaceName(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-bold text-white outline-none focus:border-[#ff6b00]"
            />
            <div className="mt-1.5 flex flex-wrap gap-1">
              {RACE_PRESETS.slice(0, 3).map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => setRaceName(preset.name)}
                  className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-slate-400 hover:border-[#ff6b00] hover:text-white"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-300">
              目標タイム
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={2}
                max={8}
                value={targetHours}
                onChange={(e) =>
                  setTargetHours(
                    Math.max(2, Math.min(8, Number(e.target.value) || 2))
                  )
                }
                aria-label="目標時間"
                className="font-cyber w-20 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-center text-lg font-black text-[#39ff14] outline-none focus:border-[#39ff14]"
              />
              <span className="text-sm font-bold text-slate-300">時間</span>
              <input
                type="number"
                min={0}
                max={59}
                value={targetMins}
                onChange={(e) =>
                  setTargetMins(
                    Math.max(0, Math.min(59, Number(e.target.value) || 0))
                  )
                }
                aria-label="目標分"
                className="font-cyber w-20 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-center text-lg font-black text-[#39ff14] outline-none focus:border-[#39ff14]"
              />
              <span className="text-sm font-bold text-slate-300">分</span>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-300">
              今週のノルマ（週に何回走る？）
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setWeeklyQuotaRuns(n)}
                  className={`rounded-xl border py-2.5 text-sm font-black transition active:scale-95 ${
                    weeklyQuotaRuns === n
                      ? 'border-[#39ff14] bg-[#39ff14] text-slate-950 shadow-[0_0_12px_rgba(57,255,20,0.35)]'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  週{n}回
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onConfirmEntry({
              raceName: raceName.trim() || RACE_PRESETS[0].name,
              targetMinutes: targetHours * 60 + targetMins,
              totalDays: 84,
              entryFee: 10000,
              weeklyQuotaRuns,
            })
          }
          className="animate-glow-orange mt-5 w-full rounded-xl bg-gradient-to-r from-[#ff6b00] to-amber-500 py-3.5 text-sm font-black text-slate-950 transition hover:brightness-110"
        >
          大会にエントリーした！（参加費1万円を支払った）
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. ステップ5：大会完走 賞状 ＆ 次の大会への無限ループ                      */
/* -------------------------------------------------------------------------- */
interface RaceFinishModalProps {
  open: boolean;
  race: RaceEntry;
  dateLabel: string;
  onStartNextLoop: (
    nextRaceName: string,
    nextTargetMinutes: number,
    actualFinishTime: string
  ) => void;
  onClose: () => void;
}

export const RaceFinishModal: React.FC<RaceFinishModalProps> = ({
  open,
  race,
  dateLabel,
  onStartNextLoop,
  onClose,
}) => {
  const [finishHours, setFinishHours] = useState(
    Math.floor(race.targetMinutes / 60)
  );
  const [finishMinutes, setFinishMinutes] = useState(race.targetMinutes % 60);

  useEffect(() => {
    if (open) {
      setFinishHours(Math.floor(race.targetMinutes / 60));
      setFinishMinutes(race.targetMinutes % 60);
    }
  }, [open, race.targetMinutes]);

  const actualTotalMinutes = finishHours * 60 + finishMinutes;
  const actualFinishTimeStr = `${finishHours}時間${finishMinutes
    .toString()
    .padStart(2, '0')}分`;
  const nextTargetMinutes = Math.max(150, actualTotalMinutes - 12);
  const nextPreset = RACE_PRESETS[race.loopCount % RACE_PRESETS.length].name;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-4">
      <div className="animate-pop-in max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-amber-400 bg-[#0a101b] p-4 shadow-[0_0_60px_rgba(251,191,36,0.35)] sm:p-5">
        {/* 賞状本体 */}
        <div className="relative overflow-hidden rounded-xl border-[5px] border-double border-amber-500 bg-[#fdfaf0] p-6 text-slate-900 shadow-xl">
          {/* 四隅の金枠飾り */}
          <span className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 border-l-2 border-t-2 border-amber-600" />
          <span className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 border-r-2 border-t-2 border-amber-600" />
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-4 w-4 border-b-2 border-l-2 border-amber-600" />
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-4 w-4 border-b-2 border-r-2 border-amber-600" />

          <div className="text-center">
            <div className="inline-flex items-center gap-1.5 text-amber-600">
              <Trophy className="h-5 w-5" />
              <span className="text-[11px] font-black tracking-[0.2em]">
                完走・中毒認定証
              </span>
              <Trophy className="h-5 w-5" />
            </div>
            <h3 className="mt-1 font-serif text-3xl font-black tracking-[0.4em] text-slate-900">
              賞　状
            </h3>
          </div>

          <div className="mt-4 border-y border-amber-300 py-4 text-left">
            <div className="flex items-baseline justify-between">
              <span className="font-serif text-base font-black text-slate-900">
                ランナー 殿
              </span>
              <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-800">
                第{race.loopCount}章 完走
              </span>
            </div>

            <div className="mt-3 rounded-lg bg-amber-50/90 px-3.5 py-3 text-center ring-1 ring-amber-200">
              <div className="text-xs font-bold text-amber-800">
                {race.raceName}（42.195km）
              </div>
              <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5 text-slate-900">
                <span className="text-xs font-bold text-slate-600">
                  達成記録：
                </span>
                <input
                  type="number"
                  min={2}
                  max={8}
                  value={finishHours}
                  onChange={(e) =>
                    setFinishHours(
                      Math.max(2, Math.min(8, Number(e.target.value) || 2))
                    )
                  }
                  aria-label="時間"
                  className="font-cyber w-14 rounded-md border border-amber-400 bg-white px-1.5 py-0.5 text-center text-lg font-black text-slate-900 outline-none focus:ring-2 focus:ring-amber-500"
                />
                <span className="text-sm font-black">時間</span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={finishMinutes}
                  onChange={(e) =>
                    setFinishMinutes(
                      Math.max(0, Math.min(59, Number(e.target.value) || 0))
                    )
                  }
                  aria-label="分"
                  className="font-cyber w-14 rounded-md border border-amber-400 bg-white px-1.5 py-0.5 text-center text-lg font-black text-slate-900 outline-none focus:ring-2 focus:ring-amber-500"
                />
                <span className="text-sm font-black">分</span>
              </div>
              <div className="mt-1 text-[10px] font-bold text-amber-700/80">
                ※タイムは自由に書き換えられます
              </div>
            </div>

            <p className="mt-3 font-serif text-xs font-bold leading-relaxed text-slate-800">
              あなたは練習を乗り越え、見事フルマラソンを完走されました。その不屈の精神力と完全に覚醒したランナーズハイを称え、ここに「マラソン中毒者」として認定します。
            </p>
          </div>

          <div className="mt-4 flex items-end justify-between">
            <div className="font-serif text-xs font-bold text-slate-700">
              <div>{dateLabel}</div>
              <div className="mt-0.5">マラソン中毒メーカー協会 会長</div>
            </div>

            {/* 赤い印鑑 */}
            <div className="flex h-14 w-14 rotate-[-10deg] items-center justify-center rounded-md border-2 border-red-600 bg-red-50/40 text-center font-serif text-[10px] font-black leading-tight text-red-600">
              マラソン
              <br />
              中毒之印
            </div>
          </div>
        </div>

        {/* 次の大会への無限ループ提案 */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-left">
          <div>
            <div className="text-[10px] font-bold text-slate-400">
              次の推奨大会
            </div>
            <div className="mt-0.5 text-xs font-black text-white">
              {nextPreset}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400">
              過去の自分を超える新目標
            </div>
            <div className="font-cyber mt-0.5 text-sm font-black text-[#39ff14]">
              {formatMinutesToJapanese(nextTargetMinutes)}{' '}
              <span className="text-[10px] text-[#ff6b00]">(-12分)</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onStartNextLoop(nextPreset, nextTargetMinutes, actualFinishTimeStr)
          }
          className="animate-glow-orange mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ff6b00] to-[#39ff14] py-3.5 text-sm font-black text-slate-950 transition hover:brightness-110"
        >
          <InfinityIcon className="h-4 w-4" />
          次の大会にエントリーする（無限ループへ）
        </button>

        <button
          type="button"
          onClick={onClose}
          className="mt-1.5 w-full py-2 text-xs font-bold text-slate-400 hover:text-white"
        >
          閉じる
        </button>
      </div>
    </div>
  );
};
