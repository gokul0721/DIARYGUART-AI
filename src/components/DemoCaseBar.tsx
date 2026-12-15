/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Evaluation Cases Bar
 */

import React from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, XCircle, HelpCircle, Info } from 'lucide-react';
import { LanguageCode } from '../types';
import { useLanguage } from '../locales';

interface DemoCaseBarProps {
  language?: LanguageCode;
  onSelectCase: (caseNumber: 1 | 2 | 3 | 4) => void;
  activeCaseNumber?: number | null;
}

export const DemoCaseBar: React.FC<DemoCaseBarProps> = ({
  onSelectCase,
  activeCaseNumber
}) => {
  const { t } = useLanguage();

  return (
    <div className="bg-slate-900 text-slate-100 border-b border-slate-800 px-4 py-2.5 shadow-inner">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-3 text-xs">
        {/* Rebranded Header: DAIRYGUARD AI • DEMO MODE */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 font-extrabold px-2.5 py-0.5 rounded border border-emerald-500/30 uppercase tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t.demoModeHeader}</span>
          </div>

          <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono text-[11px] border border-slate-700">
            SIH26111
          </span>

          <span className="text-slate-400 hidden xl:inline flex items-center gap-1">
            <Info className="w-3 h-3 text-slate-400 inline" />
            <span>{t.demoCasesNotice}</span>
          </span>
        </div>

        {/* 4 Case Selector Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 w-full lg:w-auto">
          {/* Case 1 */}
          <button
            onClick={() => onSelectCase(1)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded font-semibold transition-all text-left cursor-pointer ${
              activeCaseNumber === 1
                ? 'bg-emerald-600 text-white ring-2 ring-emerald-300 shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
            title={t.case1Title}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate font-medium">{t.case1Healthy}</span>
          </button>

          {/* Case 2 */}
          <button
            onClick={() => onSelectCase(2)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded font-semibold transition-all text-left cursor-pointer ${
              activeCaseNumber === 2
                ? 'bg-amber-600 text-white ring-2 ring-amber-300 shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
            title={t.case2Title}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate font-medium">{t.case2Medium}</span>
          </button>

          {/* Case 3 */}
          <button
            onClick={() => onSelectCase(3)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded font-semibold transition-all text-left cursor-pointer ${
              activeCaseNumber === 3
                ? 'bg-rose-600 text-white ring-2 ring-rose-300 shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
            title={t.case3Title}
          >
            <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="truncate font-medium">{t.case3HighMold}</span>
          </button>

          {/* Case 4 */}
          <button
            onClick={() => onSelectCase(4)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded font-semibold transition-all text-left cursor-pointer ${
              activeCaseNumber === 4
                ? 'bg-purple-600 text-white ring-2 ring-purple-300 shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
            title={t.case4Title}
          >
            <HelpCircle className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <span className="truncate font-medium">{t.case4Uncertain}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
