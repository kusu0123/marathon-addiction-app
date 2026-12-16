import React from 'react';
import { CalendarPlus, Plus, RotateCcw, Trophy } from 'lucide-react';
import { AppPhase } from '../types';

interface DebugBarProps {
  phase: AppPhase;
  currentDay: number;
  stampCount: number;
  onAddStamp: () => void;
  onAdvanceDay: () => void;
  onDemoFinishRace: () => void;
  onReset: () => void;
}

export const DebugBar: React.FC<DebugBarProps> = ({
  phase,
  onAddStamp,
  onAdvanceDay,
  onDemoFinishRace,
  onReset,
}) => {
  return (
    <div className="fixed bottom-2 left-2 right-2 z-30 flex flex-wrap items-center justify-center gap-1.5 rounded-lg border border-slate-800/80 bg-[#070b12]/90 px-2.5 py-1.5 text-[11px] text-slate-400 opacity-80 backdrop-blur transition hover:opacity-100 sm:bottom-3 sm:left-auto sm:right-3 sm:justify-end">
      <span className="mr-1 text-[10px] font-bold text-slate-500">デモ用:</span>

      {phase !== 'diagnosis' && (
        <>
          <button
            type="button"
            onClick={onAddStamp}
            className="inline-flex items-center gap-0.5 rounded bg-slate-800/90 px-2 py-1 font-bold text-[#39ff14] hover:bg-slate-700"
          >
            <Plus className="h-3 w-3" />
            スタンプ+1
          </button>

          <button
            type="button"
            onClick={onAdvanceDay}
            className="inline-flex items-center gap-0.5 rounded bg-slate-800/90 px-2 py-1 font-bold text-slate-300 hover:bg-slate-700"
          >
            <CalendarPlus className="h-3 w-3" />
            日付+1
          </button>
        </>
      )}

      {phase === 'countdown' && (
        <button
          type="button"
          onClick={onDemoFinishRace}
          className="inline-flex items-center gap-0.5 rounded bg-slate-800/90 px-2 py-1 font-bold text-[#ff6b00] hover:bg-slate-700"
        >
          <Trophy className="h-3 w-3" />
          完走
        </button>
      )}

      <button
        type="button"
        onClick={onReset}
        className="inline-flex items-center gap-0.5 rounded bg-slate-800/90 px-2 py-1 font-bold text-slate-400 hover:bg-red-950/60 hover:text-red-300"
      >
        <RotateCcw className="h-3 w-3" />
        リセット
      </button>
    </div>
  );
};
