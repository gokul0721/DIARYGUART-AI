/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Integrated Multimodal Advisory & Diagnostics
 */

import React, { useState } from 'react';
import { 
  Sparkles, 
  Activity, 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Info, 
  RefreshCw, 
  Terminal, 
  ChevronDown, 
  ChevronUp,
  FlaskConical,
  Stethoscope,
  Wheat,
  Droplets,
  HeartPulse
} from 'lucide-react';
import { 
  AnimalProfile, 
  QualityAssessment, 
  AnimalObservation, 
  DungObservation, 
  IntegratedMultimodalAssessment, 
  AgentToolTrace 
} from '../types';
import { useLanguage } from '../locales';
import { runCombinedOrchestration } from '../services/combinedMultimodalEngine';

interface MultimodalAdvisoryViewProps {
  farmerId: string;
  animals: AnimalProfile[];
  feedAssessments: QualityAssessment[];
  animalObservations: AnimalObservation[];
  dungObservations: DungObservation[];
}

export const MultimodalAdvisoryView: React.FC<MultimodalAdvisoryViewProps> = ({
  farmerId,
  animals,
  feedAssessments,
  animalObservations,
  dungObservations
}) => {
  const { t, language } = useLanguage();

  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(animals[0]?.animal_id || 'COW-001');
  const [selectedFeedId, setSelectedFeedId] = useState<string>(feedAssessments[0]?.id || 'TEST-DEMO-001-HEALTHY');
  const [selectedObsId, setSelectedObsId] = useState<string>(animalObservations[0]?.id || '');
  const [selectedDungId, setSelectedDungId] = useState<string>(dungObservations[0]?.id || '');

  const [isProcessing, setIsProcessing] = useState(false);
  const [assessment, setAssessment] = useState<IntegratedMultimodalAssessment | null>(null);
  const [showTrace, setShowTrace] = useState(true);

  const selectedAnimal = animals.find(a => a.animal_id === selectedAnimalId) || animals[0];
  const selectedFeed = feedAssessments.find(f => f.id === selectedFeedId) || feedAssessments[0];
  const selectedObs = animalObservations.find(o => o.id === selectedObsId) || animalObservations[0];
  const selectedDung = dungObservations.find(d => d.id === selectedDungId) || dungObservations[0];

  const handleRunOrchestration = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const result = runCombinedOrchestration({
        farmerId,
        animal: selectedAnimal,
        feedAssessment: selectedFeed,
        animalObservation: selectedObs,
        dungObservation: selectedDung
      });
      setAssessment(result);
      setIsProcessing(false);
    }, 800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-950 via-emerald-900 to-slate-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-700/60 border border-emerald-500/40 text-emerald-200 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
              <Layers className="w-3.5 h-3.5 text-emerald-300" />
              <span>{t.multimodalAdvisoryBadge}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.multimodalAdvisoryTitle}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/90 max-w-2xl">
              {t.multimodalAdvisoryDesc}
            </p>
          </div>

          <div className="shrink-0 bg-white/10 backdrop-blur border border-white/20 p-3 rounded-xl text-right">
            <span className="text-[11px] text-emerald-200 font-semibold uppercase block">{t('reasoningEngine', 'Reasoning Engine')}</span>
            <span className="text-sm font-bold text-white">Gemini Multimodal Agent</span>
          </div>
        </div>
      </div>

      {/* Cautionary Disclaimer */}
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl shadow-2xs">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 leading-relaxed">
            <span className="font-bold">{t('multimodalDecisionSupport', 'Multimodal Decision-Support Protocol')}: </span>
            {t.rapidScreeningNotice} {t.confirmatoryReferralNeeded}
          </div>
        </div>
      </div>

      {/* Inputs Selector Matrix */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
          {t.selectInputs}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Target Animal */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
              <HeartPulse className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t.targetAnimalProfile}</span>
            </div>
            <select
              value={selectedAnimalId}
              onChange={(e) => setSelectedAnimalId(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800"
            >
              {animals.map((a) => (
                <option key={a.animal_id} value={a.animal_id}>
                  {a.animal_name} ({t.species(a.species)} - {a.breed})
                </option>
              ))}
            </select>
            <span className="block text-[11px] text-slate-500 mt-1">
              {t.tableColYield || 'Yield'}: {selectedAnimal?.milk_yield_liters_per_day} {t.litersPerDayUnit}
            </span>
          </div>

          {/* 2. Feed Quality Test */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
              <Wheat className="w-3.5 h-3.5 text-amber-600" />
              <span>{t.feedQualitySection}</span>
            </div>
            <select
              value={selectedFeedId}
              onChange={(e) => setSelectedFeedId(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800"
            >
              {feedAssessments.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.batch_id} ({t.feed(f.feed_type)}) - {f.quality_score}/100
                </option>
              ))}
            </select>
            <span className="block text-[11px] text-slate-500 mt-1">
              {t.tableColRisk}: <strong>{t.risk(selectedFeed?.risk_level)}</strong>
            </span>
          </div>

          {/* 3. Animal Visual Observation */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
              <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
              <span>{t.animalPhysicalSection}</span>
            </div>
            <select
              value={selectedObsId}
              onChange={(e) => setSelectedObsId(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800"
            >
              {animalObservations.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.animal_name} - BCS {o.visible_features.body_condition_score} ({t.status(o.concern_level)})
                </option>
              ))}
            </select>
            <span className="block text-[11px] text-slate-500 mt-1">
              {t.bcsScore}: {selectedObs?.visible_features.body_condition_score ?? 3.25} / 5.0
            </span>
          </div>

          {/* 4. Dung Consistency Observation */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
              <Droplets className="w-3.5 h-3.5 text-blue-600" />
              <span>{t.dungAnalysisSection}</span>
            </div>
            <select
              value={selectedDungId}
              onChange={(e) => setSelectedDungId(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800"
            >
              {dungObservations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.animal_name || 'Animal'} - {t.consistencyScore} {d.consistency_score}
                </option>
              ))}
            </select>
            <span className="block text-[11px] text-slate-500 mt-1">
              {t.consistencyScore}: {selectedDung?.consistency_score ?? 3} / 5
            </span>
          </div>
        </div>

        <button
          onClick={handleRunOrchestration}
          disabled={isProcessing}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
        >
          {isProcessing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>{t.processingCrossDomain}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-emerald-200" />
              <span>{t.runIntegratedAssessment}</span>
            </>
          )}
        </button>
      </div>

      {/* Results Section */}
      {assessment && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Correlation Insights Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-slate-900 text-base">
                  {t.unifiedIndex}
                </h3>
              </div>
              <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-semibold">
                ID: {assessment.id}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <span className="text-slate-500 font-bold uppercase block text-[10px]">{t('feedFactor', 'Feed Factor')}</span>
                <strong className="text-slate-900 text-sm mt-0.5 block">{t.feed(assessment.feed_quality_summary.feed_type)}</strong>
                <span className="text-slate-600">{t.tableColScore}: {assessment.feed_quality_summary.score}/100 • {t.tableColRisk}: {t.risk(assessment.feed_quality_summary.risk)}</span>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <span className="text-slate-500 font-bold uppercase block text-[10px]">{t('animalVigorFactor', 'Animal Vigor Factor')}</span>
                <strong className="text-slate-900 text-sm mt-0.5 block">{assessment.animal_name} ({t.bcsScore} {assessment.animal_obs_summary.bcs})</strong>
                <span className="text-slate-600 capitalize">{t.mobilityPosture}: {assessment.animal_obs_summary.posture}</span>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <span className="text-slate-500 font-bold uppercase block text-[10px]">{t('digestiveFactor', 'Digestive Factor')}</span>
                <strong className="text-slate-900 text-sm mt-0.5 block">{t.consistencyScore}: {assessment.dung_obs_summary.consistency_score} / 5</strong>
                <span className="text-slate-600">{t.visibleFeedParticles}: {assessment.dung_obs_summary.undigested_grain ? t('detected', 'Detected') : t('none', 'None')}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wide block">
                {t('multiFactorCorrelationLogic', 'Multi-Factor Correlation Logic')}:
              </span>
              <div className="space-y-2">
                {assessment.correlated_diagnosis_insights.map((insight, i) => (
                  <div key={i} className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 text-xs text-slate-800 font-medium leading-relaxed flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{insight}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Integrated Localized Advisory & Ration Adjustments */}
          <div className="bg-emerald-900 text-white p-6 rounded-2xl shadow-md space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-300" />
              <h3 className="font-extrabold text-white text-base">
                {t.immediateActionPlan}
              </h3>
            </div>

            <div className="bg-white/10 backdrop-blur p-4 rounded-xl border border-white/20 text-sm font-semibold leading-relaxed">
              {assessment.integrated_farmer_advisory[language] || assessment.integrated_farmer_advisory.en}
            </div>

            {/* Ration Adjustment Tips */}
            <div className="space-y-2 pt-2 border-t border-white/20">
              <span className="text-xs font-bold text-emerald-200 uppercase tracking-wide block">
                {t('practicalRationTips', 'Practical Ration Balancing Tips')}:
              </span>
              <ul className="space-y-1.5 text-xs text-emerald-100">
                {(assessment.ration_adjustment_tips[language] || assessment.ration_adjustment_tips.en).map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Referral Recommendations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Lab Verification Referral */}
            <div className={`p-4 rounded-xl border ${
              assessment.referral_status.lab 
                ? 'bg-rose-50 border-rose-200 text-rose-900' 
                : 'bg-white border-slate-200 text-slate-700'
            }`}>
              <div className="flex items-center gap-2 font-bold text-xs">
                <FlaskConical className={`w-4 h-4 ${assessment.referral_status.lab ? 'text-rose-600' : 'text-slate-400'}`} />
                <span>{t.laboratoryConfirmation}</span>
              </div>
              <p className="text-xs mt-1.5">
                {assessment.referral_status.lab 
                  ? t.confirmatoryReferralNeeded
                  : t.safeForFeeding}
              </p>
            </div>

            {/* Veterinary Referral */}
            <div className={`p-4 rounded-xl border ${
              assessment.referral_status.vet 
                ? 'bg-orange-50 border-orange-200 text-orange-900' 
                : 'bg-white border-slate-200 text-slate-700'
            }`}>
              <div className="flex items-center gap-2 font-bold text-xs">
                <Stethoscope className={`w-4 h-4 ${assessment.referral_status.vet ? 'text-orange-600' : 'text-slate-400'}`} />
                <span>{t.veterinaryConsultationRequired}</span>
              </div>
              <p className="text-xs mt-1.5">
                {assessment.referral_status.vet 
                  ? t.veterinaryConsultationRequired
                  : t.noObviousAbnormality}
              </p>
            </div>
          </div>

          {/* Agent Tool Execution Trace */}
          <div className="bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
            <button
              onClick={() => setShowTrace(!showTrace)}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  {t.orchestrationTraceTitle} ({assessment.orchestration_trace.length})
                </span>
              </div>
              {showTrace ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {showTrace && (
              <div className="p-5 border-t border-slate-800 font-mono text-xs space-y-3 bg-slate-950">
                {assessment.orchestration_trace.map((tr) => (
                  <div key={tr.step_number} className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-emerald-400 font-bold">
                        {t('step', 'Step')} {tr.step_number}: {tr.tool_name}()
                      </span>
                      <span className="text-slate-500">{tr.timestamp.slice(11, 19)}</span>
                    </div>
                    <p className="text-slate-300 text-[11px]">
                      <span className="text-slate-500">{t('inputSummary', 'Input')}:</span> {tr.input_summary}
                    </p>
                    <p className="text-teal-300 text-[11px]">
                      <span className="text-slate-500">{t('outputSummary', 'Output')}:</span> {tr.output_summary}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
