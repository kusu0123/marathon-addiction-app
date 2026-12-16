import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Brain,
  CheckCircle2,
  Dices,
  Dumbbell,
  Flame,
  HeartPulse,
  Lock,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import {
  ACCENT_MISSIONS,
  HABIT_THRESHOLD_STAMPS,
  SMALL_STEP_MISSIONS,
  getAddictionRank,
  getVirtualDateFullLabel,
} from '../data/coachingData';
import { AppState } from '../types';

interface DashboardScreenProps {
  state: AppState;
  hasStampedToday: boolean;
  onAchieveMission: () => void;
  onSlackClick: () => void;
  onRerollAccent: () => void;
  onUpdateWeeklyQuota: (runs: number) => void;
  onOpenEntryModal: () => void;
  onOpenFinishModal: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  state,
  hasStampedToday,
  onAchieveMission,
  onSlackClick,
  onRerollAccent,
  onUpdateWeeklyQuota,
  onOpenEntryModal,
  onOpenFinishModal,
}) => {
  const [isRolling, setIsRolling] = useState(false);

  const isCountdown = state.phase === 'countdown' && state.race !== null;
  const race = state.race;
  const rank = getAddictionRank(state.stats.addictionLevel);

  const currentMission =
    SMALL_STEP_MISSIONS[
      Math.min(state.stamps.length, SMALL_STEP_MISSIONS.length - 1)
    ];

  const currentAccent =
    ACCENT_MISSIONS.find((a) => a.id === state.currentAccentId) ??
    ACCENT_MISSIONS[0];

  const habitUnlocked =
    state.phase === 'habit' && state.stamps.length >= HABIT_THRESHOLD_STAMPS;

  // 3日目（dayNumber >= 3）から「今日のアクセント」を解放
  const dayNumber = Math.max(state.currentDay, state.stamps.length) + 1;
  const accentUnlocked = dayNumber >= 3;

  // 20秒ルール（玄関シューズ準備チェック）
  const shoesReadyToday = state.shoesReadyDay === state.currentDay;

  // 初日の自分との比較（初期値: stamina=18, mental=20, strength=15）
  const staminaGain = Math.max(0, state.stats.stamina - 18);
  const mentalGain = Math.max(0, state.stats.mental - 20);
  const strengthGain = Math.max(0, state.stats.strength - 15);
  const lastRace =
    state.completedRaces.length > 0
      ? state.completedRaces[state.completedRaces.length - 1]
      : null;
  const raceDiffMinutes =
    lastRace && race
      ? (lastRace.finishMinutes ?? race.targetMinutes + 12) - race.targetMinutes
      : null;

  const handleReroll = () => {
    setIsRolling(true);
    window.setTimeout(() => {
      onRerollAccent();
      setIsRolling(false);
    }, 250);
  };

  // Show 7 clean stamp slots (scrolls window as user progresses past 7)
  const windowStart =
    state.stamps.length >= 7 ? state.stamps.length - 5 : 0;

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-3.5 pb-28 pt-14 sm:space-y-5 sm:px-4 sm:pb-24 sm:pt-6">
      {/* 1. シンプルなヘッダー */}
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-cyber text-xl font-black text-white sm:text-2xl">
            マラソン<span className="text-[#39ff14]">中毒</span>メーカー
          </h1>
          <div className={`text-xs font-bold ${rank.color}`}>{rank.title}</div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-slate-800 bg-[#0d131f] px-2.5 py-1 text-xs font-bold text-slate-300">
            {getVirtualDateFullLabel(state.currentDay)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#ff6b00]/15 px-3 py-1 text-xs font-black text-[#ff6b00]">
            <Flame className="h-3.5 w-3.5" />
            {state.streak}日連続
          </span>
        </div>
      </header>

      {/* 2. ステップ3：習慣化クリア時の大会エントリー誘導バナー */}
      {habitUnlocked && (
        <div className="animate-glow-orange flex flex-col items-start justify-between gap-3 rounded-2xl border-2 border-[#ff6b00] bg-[#160f0a] p-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-black text-[#ff6b00]">
              スタンプ{state.stamps.length}個達成！
            </div>
            <div className="mt-0.5 text-base font-black text-white">
              今のあなたならフルマラソン完走間違いなし！
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenEntryModal}
            className="w-full shrink-0 rounded-xl bg-[#ff6b00] px-4 py-2.5 text-xs font-black text-slate-950 transition hover:brightness-110 sm:w-auto"
          >
            大会にエントリーする
          </button>
        </div>
      )}

      {/* 3. ステップ4：本番カウントダウンパネル（エントリー後のみ表示） */}
      {isCountdown && race && (
        <section className="rounded-2xl border border-[#ff6b00]/60 bg-[#120e10] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#ff6b00]">
                <span>第{race.loopCount}章</span>
                <span>•</span>
                <span>参加費 ¥{race.entryFee.toLocaleString()} 支払済</span>
              </div>
              <h2 className="mt-1 text-lg font-black text-white sm:text-xl">
                {race.raceName}
              </h2>
              <div className="mt-0.5 text-xs text-slate-400">
                目標タイム：
                <span className="font-cyber font-bold text-[#39ff14]">
                  {race.targetTime}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#ff6b00]/40 bg-black/40 px-4 py-2 text-center">
              <div className="text-[10px] font-bold text-slate-400">残り</div>
              <div className="font-cyber text-2xl font-black text-white sm:text-3xl">
                {race.daysRemaining}
                <span className="ml-0.5 text-xs text-slate-400">日</span>
              </div>
            </div>
          </div>

          {/* 今週のノルマ（大きく見やすい選択UI） */}
          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-2 flex items-end justify-between">
              <span className="text-sm font-bold text-slate-200">
                今週のノルマ
              </span>
              <span className="font-cyber text-xl font-black text-[#39ff14]">
                {race.weeklyCompletedRuns}
                <span className="mx-1 text-sm text-slate-500">/</span>
                週{race.weeklyQuotaRuns}回
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#ff6b00] to-[#39ff14] transition-all duration-500"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round(
                      (race.weeklyCompletedRuns / race.weeklyQuotaRuns) * 100
                    )
                  )}%`,
                }}
              />
            </div>

            <div className="mt-4">
              <div className="mb-2 text-xs font-bold text-slate-400">
                週の目標回数をタップで設定
              </div>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {[1, 2, 3, 4, 5, 6, 7].map((n) => {
                  const active = race.weeklyQuotaRuns === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => onUpdateWeeklyQuota(n)}
                      className={`rounded-xl border py-2.5 text-sm font-black transition active:scale-95 ${
                        active
                          ? 'border-[#39ff14] bg-[#39ff14] text-slate-950 shadow-[0_0_14px_rgba(57,255,20,0.4)]'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      週{n}回
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end border-t border-slate-800/80 pt-3">
            <button
              type="button"
              onClick={onOpenFinishModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#39ff14]/15 px-3.5 py-2 text-xs font-black text-[#39ff14] ring-1 ring-[#39ff14]/40 transition hover:bg-[#39ff14] hover:text-slate-950"
            >
              <Trophy className="h-3.5 w-3.5" />
              大会本番を完走した！（ゴール報告）
            </button>
          </div>
        </section>
      )}

      {/* 4. メインカード：今日のミッション ＆ アクション */}
      <section className="rounded-2xl border border-[#39ff14]/40 bg-[#0d1421] p-4 shadow-[0_0_30px_rgba(57,255,20,0.08)] sm:p-6">
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border-2 border-[#39ff14]/70 shadow-[0_0_16px_rgba(57,255,20,0.25)] sm:h-20 sm:w-20">
            <img
              src="/coach-normal.jpg"
              alt="脳科学マラソンコーチ"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-[#39ff14]">
              {isCountdown ? '今日のトレーニング目標' : '今日の極小ミッション'}
            </div>

            <h2 className="mt-1 text-lg font-black leading-snug text-white sm:text-2xl">
              {isCountdown
                ? `今週のノルマ（週${race?.weeklyQuotaRuns ?? 3}回）に向けて1回走ろう`
                : currentMission.title}
            </h2>

            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {isCountdown
                ? `目標「${race?.targetTime}」に向けた逆算メニューです。`
                : currentMission.detail}
            </p>
          </div>
        </div>

        {/* マンネリ防止アクセント（3日目以降解放） */}
        {accentUnlocked ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#ff6b00]">
                <Dices className="h-3.5 w-3.5 shrink-0" />
                <span>今日のアクセント</span>
              </div>
              <div
                className={`mt-0.5 text-xs font-bold leading-snug text-slate-200 ${
                  isRolling ? 'opacity-40' : ''
                }`}
              >
                {currentAccent.title}
              </div>
            </div>

            <button
              type="button"
              onClick={handleReroll}
              disabled={isRolling}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-slate-300 transition hover:border-[#ff6b00] hover:text-white"
            >
              <RefreshCw
                className={`h-3 w-3 ${isRolling ? 'animate-spin' : ''}`}
              />
              変更
            </button>
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-3.5 py-2.5 text-slate-500">
            <div className="flex items-center gap-2 text-xs font-bold">
              <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              <span>今日のアクセント（3日目から解放）</span>
            </div>
            <span className="text-[11px] font-bold text-slate-400">
              あと {3 - dayNumber} 日
            </span>
          </div>
        )}

        {/* メイン操作ボタン（1日1スタンプ制限） */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            disabled={hasStampedToday}
            onClick={onAchieveMission}
            className={`flex items-center justify-center gap-2 rounded-xl py-4 text-base font-black transition sm:col-span-2 ${
              hasStampedToday
                ? 'cursor-not-allowed border border-[#39ff14]/40 bg-[#39ff14]/15 text-[#39ff14]'
                : 'animate-glow-green bg-gradient-to-r from-[#39ff14] to-emerald-400 text-slate-950 hover:brightness-110 active:scale-[0.98]'
            }`}
          >
            {hasStampedToday ? (
              <>
                <CheckCircle2 className="h-5 w-5" />
                本日のスタンプ獲得済み（また明日！）
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                達成した！（走った）
              </>
            )}
          </button>

          <button
            type="button"
            disabled={hasStampedToday}
            onClick={onSlackClick}
            className={`flex items-center justify-center gap-1.5 rounded-xl border py-4 text-sm font-bold transition ${
              hasStampedToday
                ? 'cursor-not-allowed border-slate-800 bg-slate-950/60 text-slate-600'
                : isCountdown
                ? 'border-red-500/50 bg-red-950/30 text-red-200 hover:bg-red-950/60 active:scale-[0.98]'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white active:scale-[0.98]'
            }`}
          >
            {isCountdown && !hasStampedToday && (
              <AlertTriangle className="h-4 w-4 text-[#ff6b00]" />
            )}
            今日はサボりそう…
          </button>
        </div>

        {/* 20秒ルール準備完了バッジ（トレーニング後に完了済みの場合のみ表示） */}
        {shoesReadyToday && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-[#39ff14]/40 bg-[#39ff14]/10 px-3.5 py-2 text-xs font-bold text-[#39ff14]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              明日のシューズを玄関に配置済み
            </span>
            <span className="text-[10px] opacity-85">20秒ルールOK</span>
          </div>
        )}
      </section>

      {/* 5. ステータス（中毒レベル ＆ 3パラメーターを1枚に集約） */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131f] p-5">
        <div className="flex items-end justify-between">
          <span className="text-xs font-bold text-slate-300">
            マラソン中毒レベル
          </span>
          <span className="font-cyber text-2xl font-black text-[#39ff14]">
            {state.stats.addictionLevel}%
          </span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-[#39ff14] to-[#ff6b00] transition-all duration-500"
            style={{ width: `${state.stats.addictionLevel}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-800/80 pt-4">
          {[
            {
              label: '体力',
              value: state.stats.stamina,
              icon: HeartPulse,
              bar: 'bg-[#39ff14]',
              text: 'text-[#39ff14]',
            },
            {
              label: '精神力',
              value: state.stats.mental,
              icon: Brain,
              bar: 'bg-cyan-400',
              text: 'text-cyan-400',
            },
            {
              label: '筋力',
              value: state.stats.strength,
              icon: Dumbbell,
              bar: 'bg-[#ff6b00]',
              text: 'text-[#ff6b00]',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label}>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1 text-slate-300">
                    <Icon className={`h-3.5 w-3.5 ${item.text}`} />
                    {item.label}
                  </span>
                  <span className={`font-cyber ${item.text}`}>
                    {item.value}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${item.bar} transition-all duration-500`}
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* 過去の自分との競争（初日・前回レースとの比較） */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-950/60 px-3.5 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 font-bold text-slate-400">
              <TrendingUp className="h-3.5 w-3.5 text-[#39ff14]" />
              初日の自分より
            </span>
            <span className="font-cyber font-black text-[#39ff14]">
              体力 +{staminaGain}
            </span>
            <span className="font-cyber font-black text-cyan-400">
              精神力 +{mentalGain}
            </span>
            <span className="font-cyber font-black text-[#ff6b00]">
              筋力 +{strengthGain}
            </span>
          </div>

          {raceDiffMinutes !== null && raceDiffMinutes > 0 && (
            <span className="rounded-md bg-[#ff6b00]/15 px-2 py-0.5 font-cyber text-[11px] font-black text-[#ff6b00]">
              前回レースより -{raceDiffMinutes}分 挑戦中
            </span>
          )}
        </div>
      </section>

      {/* 6. スタンプ帳（7枠でスッキリ見やすく） */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d131f] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-300">
            スタンプ帳（累計 {state.stamps.length} 個）
          </h3>
          {state.phase === 'habit' &&
          state.stamps.length < HABIT_THRESHOLD_STAMPS ? (
            <span className="text-xs text-slate-400">
              あと{' '}
              <strong className="text-[#ff6b00]">
                {HABIT_THRESHOLD_STAMPS - state.stamps.length}個
              </strong>{' '}
              で大会エントリー解放
            </span>
          ) : (
            <span className="text-xs text-slate-400">
              次の10個表彰まであと{' '}
              <strong className="text-[#39ff14]">
                {10 - (state.stamps.length % 10)}個
              </strong>
            </span>
          )}
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {Array.from({ length: 7 }).map((_, offset) => {
            const idx = windowStart + offset;
            const stamp = state.stamps[idx];
            const isHabitGoal =
              idx === HABIT_THRESHOLD_STAMPS - 1 && state.phase === 'habit';

            return (
              <div
                key={idx}
                className={`flex aspect-square flex-col items-center justify-center rounded-xl border text-center transition ${
                  stamp
                    ? stamp.type === 'race'
                      ? 'border-[#ff6b00] bg-[#ff6b00]/15'
                      : 'border-[#39ff14]/60 bg-[#39ff14]/12'
                    : isHabitGoal
                    ? 'border-dashed border-[#ff6b00]/70 bg-[#ff6b00]/5'
                    : 'border-slate-800 bg-slate-950/50'
                }`}
              >
                {stamp ? (
                  <>
                    {stamp.type === 'race' ? (
                      <Trophy className="h-4 w-4 text-[#ff6b00] sm:h-5 sm:w-5" />
                    ) : (
                      <CheckCircle2
                        className={`h-4 w-4 sm:h-5 sm:w-5 ${
                          stamp.type === 'rescue'
                            ? 'text-cyan-300'
                            : 'text-[#39ff14]'
                        }`}
                      />
                    )}
                    <span className="mt-0.5 text-[9px] font-bold text-slate-300 sm:text-[10px]">
                      {stamp.dateLabel}
                    </span>
                  </>
                ) : isHabitGoal ? (
                  <span className="text-[9px] font-black leading-tight text-[#ff6b00] sm:text-[10px]">
                    大会解放
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-slate-700 sm:text-xs">
                    {idx + 1}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* 完走履歴がある場合のみコンパクトに表示 */}
        {state.completedRaces.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#ff6b00]">
              <Award className="h-3.5 w-3.5" />
              完走歴:
            </span>
            {state.completedRaces.map((r, i) => (
              <span
                key={`${r.raceName}-${i}`}
                className="rounded-md border border-[#ff6b00]/30 bg-[#ff6b00]/10 px-2 py-0.5 text-xs font-bold text-slate-200"
              >
                {r.raceName}（{r.finishTime}）
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
