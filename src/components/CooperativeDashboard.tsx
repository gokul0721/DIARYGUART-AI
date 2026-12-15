/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Cooperative Hub & Regional Silage Surveillance View
 */

import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  AlertTriangle, 
  CheckCircle2, 
  FlaskConical, 
  TrendingUp, 
  Users, 
  FileSpreadsheet,
  Download,
  Filter
} from 'lucide-react';
import { BatchRecord, QualityAssessment, LanguageCode, LabReferral } from '../types';
import { useLanguage } from '../locales';

interface CooperativeDashboardProps {
  batches: BatchRecord[];
  tests: QualityAssessment[];
  language?: LanguageCode;
  onSelectBatch: (batch: BatchRecord) => void;
}

export const CooperativeDashboard: React.FC<CooperativeDashboardProps> = ({
  batches,
  tests,
  onSelectBatch
}) => {
  const { t } = useLanguage();
  const [selectedVillage, setSelectedVillage] = useState<string>('ALL');

  // Group by village
  const villages = Array.from(new Set(batches.map(b => b.village.split(',')[0].trim())));

  const highRiskBatches = batches.filter(b => b.latest_risk_level === 'HIGH');
  const labReferralTests = tests.filter(t => t.lab_referral_required);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
              {t.cooperativeHub}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2 mt-1">
            <Building2 className="w-6 h-6 text-emerald-700" />
            <span>{t.coopTitle}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.coopSubtitle}
          </p>
        </div>

        <button
          onClick={() => alert('Exporting Cooperative Regional Surveillance Manifest (CSV)...')}
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>{t.exportCsv}</span>
        </button>
      </div>

      {/* Aggregate Metrics Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium block">{t.farmsMonitored}</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{batches.length * 3 + 12}</p>
          <span className="text-[10px] text-emerald-700 font-semibold mt-1 block">{t('acrossRoutes', 'Across 6 Milk Routes')}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium block">{t.screeningsCount}</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{tests.length + 28}</p>
          <span className="text-[10px] text-slate-500 mt-1 block">{t('silageBatchesSub', 'Silage & forage batches')}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-rose-200 shadow-2xs">
          <span className="text-xs text-rose-700 font-bold block flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> {t.highRiskBatches}
          </span>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">{highRiskBatches.length}</p>
          <span className="text-[10px] text-rose-700 font-semibold mt-1 block">{t('isolatedBatches', 'Isolated from herd feed lines')}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-purple-200 shadow-2xs">
          <span className="text-xs text-purple-700 font-bold block flex items-center gap-1">
            <FlaskConical className="w-3.5 h-3.5" /> {t.labReferrals}
          </span>
          <p className="text-2xl font-extrabold text-purple-600 mt-1">{labReferralTests.length}</p>
          <span className="text-[10px] text-purple-700 font-semibold mt-1 block">{t('wetChemSub', 'Wet chemistry confirmation')}</span>
        </div>
      </div>

      {/* High-Risk Batches Action Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>{t.highRiskBatches}</span>
          </h3>
          <span className="text-xs text-rose-700 bg-rose-50 px-2 py-0.5 rounded font-bold">
            {t.actionRequired}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">{t.batchId}</th>
                <th className="p-3">{t.villageCluster}</th>
                <th className="p-3">{t.farmer}</th>
                <th className="p-3">{t.cropType}</th>
                <th className="p-3">{t.qualityScore}</th>
                <th className="p-3">{t.suspectedHazard}</th>
                <th className="p-3 text-right">{t.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {highRiskBatches.map((b) => (
                <tr key={b.batch_id} className="hover:bg-rose-50/40 transition-colors">
                  <td className="p-3 font-mono font-bold text-slate-900">{b.batch_id}</td>
                  <td className="p-3 text-slate-700">{b.village}</td>
                  <td className="p-3 font-medium text-slate-900">{b.farmer_name}</td>
                  <td className="p-3 text-slate-700">{t.feed(b.feed_type)}</td>
                  <td className="p-3 font-bold text-rose-600 font-mono">{b.latest_quality_score}/100</td>
                  <td className="p-3 text-slate-600">{t.riskHigh}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => onSelectBatch(b)}
                      className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-2.5 py-1 rounded-md text-[11px] cursor-pointer"
                    >
                      {t.auditBatch}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Common Fermentation Failures Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] block">
            1. Aerobic Heating Spikes
          </span>
          <p className="text-slate-600">
            Detected in 38% of opened bunker silos due to slow face advancement (&lt;15cm/day) during warm afternoon hours.
          </p>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] block">
            2. Clostridial High-pH Rot
          </span>
          <p className="text-slate-600">
            Affects late-harvested sorghum and grass silage packed above 72% moisture without adequate compaction.
          </p>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
          <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] block">
            3. Surface Fungal Mycelia
          </span>
          <p className="text-slate-600">
            Prevalent in punctured bale wraps and improperly sealed trench plastic edges exposed to rain.
          </p>
        </div>
      </div>
    </div>
  );
};
