/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Aggregate Farm Insights & Herd Analytics
 */

import React from 'react';
import { 
  TrendingUp, 
  BarChart3, 
  ShieldCheck, 
  AlertTriangle, 
  FlaskConical, 
  Calendar,
  Wheat,
  Stethoscope,
  Droplets,
  HeartPulse,
  Info
} from 'lucide-react';
import { 
  FarmerProfile, 
  AnimalProfile, 
  QualityAssessment, 
  AnimalObservation, 
  DungObservation, 
  DairyAlert,
  LabReferral 
} from '../types';
import { useLanguage } from '../locales';

interface FarmInsightsViewProps {
  farmer: FarmerProfile;
  animals: AnimalProfile[];
  tests: QualityAssessment[];
  observations: AnimalObservation[];
  dungObservations: DungObservation[];
  alerts: DairyAlert[];
  referrals: LabReferral[];
}

export const FarmInsightsView: React.FC<FarmInsightsViewProps> = ({
  farmer,
  animals,
  tests,
  observations,
  dungObservations,
  alerts,
  referrals
}) => {
  const { t } = useLanguage();

  // Computations
  const avgFeedScore = tests.length > 0 
    ? Math.round(tests.reduce((acc, t) => acc + t.quality_score, 0) / tests.length)
    : 85;

  const healthyAnimalsCount = animals.filter(a => a.health_status === 'HEALTHY').length;
  const monitorAnimalsCount = animals.filter(a => a.health_status === 'MONITOR').length;
  const attentionAnimalsCount = animals.filter(a => a.health_status === 'ATTENTION_NEEDED').length;

  const totalDailyMilk = animals.reduce((acc, a) => acc + (a.milk_yield_liters_per_day || 0), 0);

  const optimalDungCount = dungObservations.filter(d => d.consistency_score === 3 || d.consistency_score === 2.5).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-700/60 border border-emerald-500/40 text-emerald-200 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
              <BarChart3 className="w-3.5 h-3.5 text-emerald-300" />
              <span>{t.farmInsightsBadge}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.farmInsightsTitle}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/90 max-w-2xl">
              {t.farmInsightsDesc}
            </p>
          </div>

          <div className="shrink-0 bg-white/10 backdrop-blur border border-white/20 p-3 rounded-xl text-right">
            <span className="text-[11px] text-emerald-200 font-semibold uppercase block">{t.herdLivestock}</span>
            <span className="text-sm font-bold text-white">{farmer.total_livestock} {t.headOfLivestock}</span>
          </div>
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">{t.avgFeedScoreKpi}</span>
            <Wheat className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{avgFeedScore}</span>
            <span className="text-xs text-slate-500">/ 100</span>
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold block mt-1">
            {tests.length} {t.batchHistory}
          </span>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">{t.dailyMilkOutputKpi}</span>
            <TrendingUp className="w-4 h-4 text-teal-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{totalDailyMilk.toFixed(1)}</span>
            <span className="text-xs text-slate-500">{t.litersPerDay}</span>
          </div>
          <span className="text-[11px] text-slate-600 font-semibold block mt-1">
            {t.averageScore}: {(totalDailyMilk / Math.max(1, animals.length)).toFixed(1)} {t.litersPerDayUnit}
          </span>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">{t.herdHealthRatioKpi}</span>
            <HeartPulse className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-700">
              {Math.round((healthyAnimalsCount / Math.max(1, animals.length)) * 100)}%
            </span>
            <span className="text-xs text-slate-500">{t.statusHealthy}</span>
          </div>
          <span className="text-[11px] text-slate-600 font-semibold block mt-1">
            {healthyAnimalsCount} {t.statusHealthy} • {monitorAnimalsCount} {t.statusMonitor}
          </span>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">{t.optimalDigestionKpi}</span>
            <Droplets className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">
              {dungObservations.length > 0
                ? `${Math.round((optimalDungCount / dungObservations.length) * 100)}%`
                : '100%'}
            </span>
            <span className="text-xs text-slate-500">{t('optimalScore3', 'Optimal (Score 3)')}</span>
          </div>
          <span className="text-[11px] text-slate-600 font-semibold block mt-1">
            {dungObservations.length} {t('samplesAnalyzed', 'samples analyzed')}
          </span>
        </div>
      </div>

      {/* Grid: Feed Score Distribution & Herd Health Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Feed Batch Distribution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wide flex items-center gap-2">
              <Wheat className="w-4 h-4 text-emerald-600" />
              {t.silageQualityTrendTitle}
            </h3>
            <span className="text-xs text-slate-500 font-medium">{tests.length} {t.batchHistory}</span>
          </div>

          <div className="space-y-3">
            {tests.slice(0, 4).map((test) => (
              <div key={test.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900 block">{test.batch_id}</span>
                  <span className="text-slate-500 text-[11px]">{t.feed(test.feed_type)} • {t.pH} {test.sensors.pH ?? 'N/A'}</span>
                </div>
                <div className="text-right">
                  <span className="font-extrabold text-slate-900 block">{test.quality_score}/100</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    test.risk_level === 'LOW' 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : test.risk_level === 'MEDIUM' 
                      ? 'bg-amber-100 text-amber-800' 
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {t.risk(test.risk_level)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Herd Status Distribution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wide flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-teal-600" />
              {t.herdHealthDistributionTitle}
            </h3>
            <span className="text-xs text-slate-500 font-medium">{animals.length} {t.herdLivestock}</span>
          </div>

          <div className="space-y-3">
            {animals.map((a) => (
              <div key={a.animal_id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900 block">{a.animal_name} ({a.animal_id})</span>
                  <span className="text-slate-500 text-[11px]">{t.species(a.species)} • {a.breed}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-900 block">{a.milk_yield_liters_per_day} {t.litersPerDayUnit}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    a.health_status === 'HEALTHY'
                      ? 'bg-emerald-100 text-emerald-800'
                      : a.health_status === 'MONITOR'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {t.status(a.health_status)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Referrals & Laboratory Verification Summary */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wide flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-emerald-600" />
            {t.laboratoryConfirmation}
          </h3>
          <span className="text-xs text-slate-500 font-medium">{referrals.length} {t('samples', 'Samples')}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {referrals.map((ref) => (
            <div key={ref.referral_id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 font-mono">{ref.referral_id}</span>
                <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">
                  {t.status(ref.status)}
                </span>
              </div>
              <p className="text-slate-600">{ref.reason}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
