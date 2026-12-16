import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { ConfettiOverlay } from './components/ConfettiOverlay';
import { DashboardScreen } from './components/DashboardScreen';
import { DebugBar } from './components/DebugBar';
import { DiagnosisSlotScreen } from './components/DiagnosisSlotScreen';
import {
  HabitEntryModal,
  LossAversionModal,
  PraiseModal,
  RaceFinishModal,
  RescueModal,
} from './components/Modals';
import {
  ACCENT_MISSIONS,
  HABIT_THRESHOLD_STAMPS,
  OVER_PRAISE_MESSAGES,
  RESCUE_MISSIONS,
  formatMinutesToJapanese,
  getVirtualDateKey,
  getVirtualDateLabel,
} from './data/coachingData';
import { AppState, SimulationResult, UserProfile } from './types';
import { soundEngine } from './utils/soundEngine';
import {
  clearAppState,
  createInitialState,
  loadAppState,
  saveAppState,
} from './utils/storage';

const clampStat = (v: number) => Math.max(0, Math.min(100, Math.round(v)));

export const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => loadAppState());

  // Visual effect triggers
  const [burstKey, setBurstKey] = useState(0);
  const [burstVariant, setBurstVariant] = useState<'neon' | 'gold' | 'warning'>(
    'neon'
  );

  // Modal states
  const [praiseModal, setPraiseModal] = useState<{
    open: boolean;
    message: string;
    subHeadline?: string;
    isRescue?: boolean;
    isGoalCertificate?: boolean;
    certificateTitle?: string;
    certificateBody?: string;
  }>({ open: false, message: '' });

  const [rescueOpen, setRescueOpen] = useState(false);
  const [rescueText, setRescueText] = useState(RESCUE_MISSIONS[0]);
  const [lossAlertOpen, setLossAlertOpen] = useState(false);
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [finishModalOpen, setFinishModalOpen] = useState(false);
  const [bgmPlaying, setBgmPlaying] = useState(false);

  // Persist to localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      soundEngine.stopBgm();
    };
  }, []);

  const handleToggleBgm = () => {
    if (bgmPlaying) {
      soundEngine.stopBgm();
      setBgmPlaying(false);
    } else {
      soundEngine.startBgm();
      setBgmPlaying(true);
    }
  };

  const triggerBurst = (variant: 'neon' | 'gold' | 'warning' = 'neon') => {
    setBurstVariant(variant);
    setBurstKey((k) => k + 1);
  };

  /* Step 1 -> Step 2 */
  const handleStartProgram = (
    profile: UserProfile,
    simulation: SimulationResult
  ) => {
    setState((prev) => ({
      ...prev,
      phase: 'habit',
      profile,
      simulation,
    }));
    triggerBurst('neon');
  };

  const todayDateKey = getVirtualDateKey(state.currentDay);
  const hasStampedToday =
    state.lastCompletedDateKey === todayDateKey ||
    state.stamps.some(
      (s) => s.type !== 'race' && s.dateKey === todayDateKey
    );

  /* Add Stamp Helper (used by Achieve, Rescue, and Debug +1) */
  const recordCompletion = (mode: 'normal' | 'rescue' | 'debug') => {
    setState((prev) => {
      const prevDateKey = getVirtualDateKey(prev.currentDay);
      const alreadyDone =
        prev.lastCompletedDateKey === prevDateKey ||
        prev.stamps.some(
          (s) => s.type !== 'race' && s.dateKey === prevDateKey
        );

      // 通常・救済は1日1スタンプ厳守
      if (mode !== 'debug' && alreadyDone) {
        return prev;
      }

      // デモ用「スタンプ+1」ボタンは既に当日済みなら自動で翌日分として押す
      const targetDay =
        mode === 'debug' && alreadyDone ? prev.currentDay + 1 : prev.currentDay;
      const targetDateKey = getVirtualDateKey(targetDay);
      const nextStampsCount = prev.stamps.length + 1;

      const isCountdown = prev.phase === 'countdown' && prev.race !== null;

      const newStamp = {
        dayIndex: targetDay,
        dateKey: targetDateKey,
        dateLabel: getVirtualDateLabel(targetDay),
        type: mode === 'rescue' ? ('rescue' as const) : ('normal' as const),
        note: mode === 'rescue' ? '救済ミッションクリア' : 'ランニング達成',
      };

      const statDelta = mode === 'rescue' ? 2 : 5;
      const addictionDelta = mode === 'rescue' ? 4 : 9;

      const updatedStats = {
        stamina: clampStat(prev.stats.stamina + statDelta),
        mental: clampStat(prev.stats.mental + (mode === 'rescue' ? 4 : 5)),
        strength: clampStat(prev.stats.strength + (mode === 'rescue' ? 1 : 4)),
        addictionLevel: clampStat(prev.stats.addictionLevel + addictionDelta),
        dopamine: clampStat(prev.stats.dopamine + (mode === 'rescue' ? 10 : 18)),
        anandamide: clampStat(
          prev.stats.anandamide + (mode === 'rescue' ? 6 : 16)
        ),
      };

      const updatedRace =
        isCountdown && prev.race
          ? {
              ...prev.race,
              weeklyCompletedRuns: prev.race.weeklyCompletedRuns + 1,
              daysRemaining: Math.max(0, prev.race.daysRemaining - 1),
            }
          : prev.race;

      // Celebrate every 10 stamps (10, 20, 30, ...)
      if (nextStampsCount % 10 === 0) {
        window.setTimeout(() => {
          triggerBurst('gold');
          soundEngine.playFanfare();
          setPraiseModal({
            open: true,
            subHeadline: `祝・スタンプ ${nextStampsCount} 個突破！！`,
            message: `累計${nextStampsCount}スタンプ達成！あなたの継続力はもはや異次元レベルです！脳内ドーパミン回路が完全に定着しました！`,
            isRescue: false,
            isGoalCertificate: true,
            certificateTitle: `スタンプ ${nextStampsCount}個達成 特別表彰`,
            certificateBody: `あなたは累計${nextStampsCount}回の行動を積み上げ、10スタンプの大きな節目を突破しました！その圧倒的な継続力と進化し続けるランナー脳をここに称えます。`,
          });
        }, 120);
      }

      // Auto-trigger Step 3 Habit Entry Modal when hitting threshold
      if (
        prev.phase === 'habit' &&
        nextStampsCount >= HABIT_THRESHOLD_STAMPS &&
        !prev.habitPromptDismissed
      ) {
        window.setTimeout(() => {
          setEntryModalOpen(true);
        }, mode === 'debug' ? 120 : 650);
      }

      return {
        ...prev,
        currentDay: targetDay,
        lastCompletedDay: targetDay,
        lastCompletedDateKey: targetDateKey,
        streak: prev.streak + 1,
        stamps: [...prev.stamps, newStamp],
        stats: updatedStats,
        race: updatedRace,
      };
    });
  };

  /* Step 2 / Step 4: Achieve Button */
  const handleAchieveMission = () => {
    if (hasStampedToday) return;
    const isCountdown = state.phase === 'countdown' && state.race !== null;
    const nextStampCount = state.stamps.length + 1;
    recordCompletion('normal');
    triggerBurst(isCountdown ? 'gold' : 'neon');
    soundEngine.playFanfare();

    // Every 10 stamps gets the dedicated milestone certificate modal from recordCompletion
    if (nextStampCount % 10 === 0) return;

    if (isCountdown && state.race) {
      const nextCompleted = state.race.weeklyCompletedRuns + 1;
      const reachedWeeklyGoal = nextCompleted >= state.race.weeklyQuotaRuns;

      setPraiseModal({
        open: true,
        subHeadline: reachedWeeklyGoal
          ? `今週のノルマ（週${state.race.weeklyQuotaRuns}回）達成！！`
          : `今週ノルマ前進！目標「${state.race.targetTime}」が射程圏内！`,
        message: `このペースなら過去の自分を超えて「${state.race.targetTime}」達成も夢じゃない！参加費${state.race.entryFee.toLocaleString()}円の元を100倍取り返す走りに、脳の報酬系が完全覚醒しています！`,
        isRescue: false,
        isGoalCertificate: reachedWeeklyGoal,
        certificateTitle: `今週のノルマ（週${state.race.weeklyQuotaRuns}回）達成`,
        certificateBody: `あなたは「${state.race.raceName}」に向けて設定した今週のノルマ（週${state.race.weeklyQuotaRuns}回）を見事に達成しました。このペースなら目標「${state.race.targetTime}」突破も夢ではありません！`,
      });
    } else {
      const msg =
        OVER_PRAISE_MESSAGES[
          Math.floor(Math.random() * OVER_PRAISE_MESSAGES.length)
        ];
      setPraiseModal({
        open: true,
        subHeadline: 'スタンプ獲得！脳内報酬系がフル稼働中！',
        message: msg,
        isRescue: false,
        isGoalCertificate: false,
      });
    }
  };

  /* Step 2 / Step 4: Slack Button */
  const handleSlackClick = () => {
    if (hasStampedToday) return;
    if (state.phase === 'countdown' && state.race) {
      triggerBurst('warning');
      setLossAlertOpen(true);
    } else {
      const nextRescue =
        RESCUE_MISSIONS[Math.floor(Math.random() * RESCUE_MISSIONS.length)];
      setRescueText(nextRescue);
      setRescueOpen(true);
    }
  };

  /* Step 2: Complete Rescue Mission */
  const handleCompleteRescue = () => {
    if (hasStampedToday) return;
    setRescueOpen(false);
    recordCompletion('rescue');
    triggerBurst('neon');
    setPraiseModal({
      open: true,
      subHeadline: 'ストリーク死守！！ゼロにしなかったあなたが最強！',
      message:
        '「玄関で深呼吸」だけでも脳は“今日も習慣を守った！”と認識します。完璧主義を捨てて連続記録を繋いだあなたは天才です！',
      isRescue: true,
    });
  };

  /* Random Accent Gacha */
  const handleRerollAccent = () => {
    setState((prev) => {
      const candidates = ACCENT_MISSIONS.filter(
        (a) => a.id !== prev.currentAccentId
      );
      const picked =
        candidates[Math.floor(Math.random() * candidates.length)] ??
        ACCENT_MISSIONS[0];
      return {
        ...prev,
        currentAccentId: picked.id,
      };
    });
  };

  /* Step 3 -> Step 4: Confirm Marathon Entry */
  const handleConfirmEntry = (payload: {
    raceName: string;
    targetMinutes: number;
    totalDays: number;
    entryFee: number;
    weeklyQuotaRuns: number;
  }) => {
    setEntryModalOpen(false);
    setPraiseModal((p) => ({ ...p, open: false }));
    triggerBurst('gold');

    setState((prev) => ({
      ...prev,
      phase: 'countdown',
      habitPromptDismissed: true,
      stats: {
        ...prev.stats,
        addictionLevel: clampStat(prev.stats.addictionLevel + 15),
        mental: clampStat(prev.stats.mental + 10),
      },
      race: {
        raceName: payload.raceName,
        targetTime: formatMinutesToJapanese(payload.targetMinutes),
        targetMinutes: payload.targetMinutes,
        entryFee: payload.entryFee,
        totalDays: payload.totalDays,
        daysRemaining: payload.totalDays,
        weeklyQuotaRuns: payload.weeklyQuotaRuns,
        weeklyCompletedRuns: 0,
        loopCount: (prev.race?.loopCount ?? 0) + 1,
      },
    }));
  };

  /* Update Weekly Quota (Runs per week) */
  const handleUpdateWeeklyQuota = (runs: number) => {
    const clamped = Math.max(1, Math.min(7, runs));
    setState((prev) =>
      prev.race
        ? {
            ...prev,
            race: {
              ...prev.race,
              weeklyQuotaRuns: clamped,
            },
          }
        : prev
    );
  };

  /* 20-Second Rule: Mark shoes prepared at the entrance after training */
  const handleConfirmShoesReady = () => {
    setState((prev) => {
      if (prev.shoesReadyDay === prev.currentDay) return prev;
      return {
        ...prev,
        shoesReadyDay: prev.currentDay,
        stats: {
          ...prev.stats,
          mental: clampStat(prev.stats.mental + 2),
          addictionLevel: clampStat(prev.stats.addictionLevel + 2),
        },
      };
    });
  };

  /* Step 5: Open Race Finish Celebration */
  const handleOpenFinishModal = () => {
    if (!state.race) return;
    triggerBurst('gold');
    soundEngine.playFanfare();
    setFinishModalOpen(true);
  };

  /* Step 5: Infinite Loop into Next Race */
  const handleStartNextLoop = (
    nextRaceName: string,
    nextTargetMinutes: number,
    actualFinishTime: string
  ) => {
    setFinishModalOpen(false);
    triggerBurst('gold');

    setState((prev) => {
      if (!prev.race) return prev;
      const finished = {
        raceName: prev.race.raceName,
        finishTime: actualFinishTime,
        finishMinutes: nextTargetMinutes + 12,
        completedDay: prev.currentDay,
        loopNumber: prev.race.loopCount,
      };
      const nextLoopCount = prev.race.loopCount + 1;
      const nextQuota = Math.min(7, prev.race.weeklyQuotaRuns + 1);

      return {
        ...prev,
        completedRaces: [...prev.completedRaces, finished],
        stamps: [
          ...prev.stamps,
          {
            dayIndex: prev.currentDay,
            dateLabel: getVirtualDateLabel(prev.currentDay),
            type: 'race',
            note: `${prev.race.raceName} 完走`,
          },
        ],
        stats: {
          stamina: clampStat(prev.stats.stamina + 12),
          mental: clampStat(prev.stats.mental + 15),
          strength: clampStat(prev.stats.strength + 10),
          addictionLevel: clampStat(prev.stats.addictionLevel + 15),
          dopamine: 100,
          anandamide: 100,
        },
        race: {
          raceName: nextRaceName,
          targetTime: formatMinutesToJapanese(nextTargetMinutes),
          targetMinutes: nextTargetMinutes,
          entryFee: 10000,
          totalDays: 84,
          daysRemaining: 84,
          weeklyQuotaRuns: nextQuota,
          weeklyCompletedRuns: 0,
          loopCount: nextLoopCount,
        },
      };
    });
  };

  /* Debug Bar Handlers */
  const handleDebugAddStamp = () => {
    recordCompletion('debug');
    triggerBurst('neon');
  };

  const handleDebugAdvanceDay = () => {
    setState((prev) => ({
      ...prev,
      currentDay: prev.currentDay + 1,
      race: prev.race
        ? {
            ...prev.race,
            daysRemaining: Math.max(0, prev.race.daysRemaining - 1),
          }
        : null,
    }));
  };

  const handleReset = () => {
    clearAppState();
    setPraiseModal({ open: false, message: '' });
    setRescueOpen(false);
    setLossAlertOpen(false);
    setEntryModalOpen(false);
    setFinishModalOpen(false);
    setState(createInitialState());
  };

  const getWallpaperTier = () => {
    if (state.phase === 'diagnosis') return 1;
    const lv = state.stats.addictionLevel;
    if (lv >= 95) return 5;
    if (lv >= 75) return 4;
    if (lv >= 50) return 3;
    if (lv >= 25) return 2;
    return 1;
  };

  const wallpaperTier = getWallpaperTier();

  return (
    <div
      className={`wallpaper-layer relative min-h-screen overflow-x-hidden text-slate-100 bg-tier-${wallpaperTier}`}
    >
      {/* Tier 4〜5 の豪華スポットライト・光の演出 */}
      {wallpaperTier >= 4 && (
        <div
          className={`pointer-events-none fixed inset-0 z-0 animate-gold-shimmer ${
            wallpaperTier === 5
              ? 'bg-[radial-gradient(ellipse_at_top,rgba(250,204,21,0.22),transparent_60%),radial-gradient(ellipse_at_bottom,rgba(255,107,0,0.18),transparent_55%)]'
              : 'bg-[radial-gradient(ellipse_at_top,rgba(57,255,20,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(255,107,0,0.14),transparent_50%)]'
          }`}
        />
      )}

      <div className="relative z-10">
      <ConfettiOverlay burstKey={burstKey} variant={burstVariant} />

      {/* Dopamine BGM Toggle (Top-right corner) */}
      <button
        type="button"
        onClick={handleToggleBgm}
        className={`fixed right-3 top-3 z-30 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-black backdrop-blur transition active:scale-95 ${
          bgmPlaying
            ? 'border-[#39ff14] bg-[#39ff14]/20 text-[#39ff14] shadow-[0_0_16px_rgba(57,255,20,0.35)]'
            : 'border-slate-700 bg-[#0d131f]/85 text-slate-300 hover:border-slate-500 hover:text-white'
        }`}
        title="ドーパミンBGMのON/OFFを切り替えます"
      >
        {bgmPlaying ? (
          <>
            <Volume2 className="h-3.5 w-3.5 animate-pulse" />
            BGM ON
          </>
        ) : (
          <>
            <VolumeX className="h-3.5 w-3.5" />
            BGM OFF
          </>
        )}
      </button>

      {state.phase === 'diagnosis' ? (
        <DiagnosisSlotScreen
          initialProfile={state.profile}
          onStartProgram={handleStartProgram}
          onTriggerBurst={() => triggerBurst('neon')}
        />
      ) : (
        <DashboardScreen
          state={state}
          hasStampedToday={hasStampedToday}
          onAchieveMission={handleAchieveMission}
          onSlackClick={handleSlackClick}
          onRerollAccent={handleRerollAccent}
          onUpdateWeeklyQuota={handleUpdateWeeklyQuota}
          onOpenEntryModal={() => setEntryModalOpen(true)}
          onOpenFinishModal={handleOpenFinishModal}
        />
      )}

      {/* Modals */}
      <PraiseModal
        open={praiseModal.open}
        message={praiseModal.message}
        subHeadline={praiseModal.subHeadline}
        stats={state.stats}
        isRescue={praiseModal.isRescue}
        isGoalCertificate={praiseModal.isGoalCertificate}
        certificateTitle={praiseModal.certificateTitle}
        certificateBody={praiseModal.certificateBody}
        dateLabel={getVirtualDateLabel(state.currentDay)}
        onConfirmShoesReady={handleConfirmShoesReady}
        onClose={() => setPraiseModal((p) => ({ ...p, open: false }))}
      />

      <RescueModal
        open={rescueOpen}
        missionText={rescueText}
        onCompleteRescue={handleCompleteRescue}
        onClose={() => setRescueOpen(false)}
      />

      {state.race && (
        <LossAversionModal
          open={lossAlertOpen}
          race={state.race}
          streak={state.streak}
          onComply={() => setLossAlertOpen(false)}
        />
      )}

      <HabitEntryModal
        open={entryModalOpen}
        stampCount={state.stamps.length}
        defaultTargetMinutes={state.simulation?.predictedMinutes ?? 235}
        onConfirmEntry={handleConfirmEntry}
        onDismiss={() => {
          setEntryModalOpen(false);
          setState((prev) => ({ ...prev, habitPromptDismissed: true }));
        }}
      />

      {state.race && (
        <RaceFinishModal
          open={finishModalOpen}
          race={state.race}
          dateLabel={getVirtualDateLabel(state.currentDay)}
          onStartNextLoop={handleStartNextLoop}
          onClose={() => setFinishModalOpen(false)}
        />
      )}

      {/* Bottom Demo Debug Bar */}
      <DebugBar
        phase={state.phase}
        currentDay={state.currentDay}
        stampCount={state.stamps.length}
        onAddStamp={handleDebugAddStamp}
        onAdvanceDay={handleDebugAdvanceDay}
        onDemoFinishRace={handleOpenFinishModal}
        onReset={handleReset}
      />
      </div>
    </div>
  );
};

export default App;
