/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Dung / Manure Visual Analysis Component
 */

import React, { useState } from 'react';
import { 
  Camera, 
  Upload, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  RefreshCw, 
  Sparkles, 
  Activity, 
  ShieldAlert,
  Wheat,
  Droplets
} from 'lucide-react';
import { AnimalProfile, DungObservation, BatchRecord } from '../types';
import { useLanguage } from '../locales';
import { analyzeDungImageService } from '../services/dungAnalysisService';

interface DungAnalysisViewProps {
  animals: AnimalProfile[];
  batches: BatchRecord[];
  onSaveDungObservation: (obs: DungObservation) => void;
}

export const DungAnalysisView: React.FC<DungAnalysisViewProps> = ({
  animals,
  batches,
  onSaveDungObservation
}) => {
  const { t, language } = useLanguage();

  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(animals[0]?.animal_id || 'COW-001');
  const [selectedBatchId, setSelectedBatchId] = useState<string>(batches[0]?.batch_id || 'BATCH-MS-2026-08A');
  const [imageUrl, setImageUrl] = useState<string>(
    'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80'
  );
  const [simulateType, setSimulateType] = useState<
    'score_3_optimal' | 'score_2_loose' | 'score_1_watery' | 'score_4_firm' | 'undigested_grains'
  >('score_3_optimal');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [observation, setObservation] = useState<DungObservation | null>(null);

  const selectedAnimal = animals.find(a => a.animal_id === selectedAnimalId) || animals[0];

  const presets = [
    {
      id: 'score3',
      title: t.sampleScore3Optimal,
      sim: 'score_3_optimal' as const,
      url: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'score2',
      title: t.sampleScore2Loose,
      sim: 'score_2_loose' as const,
      url: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'score1',
      title: t.sampleScore1Watery,
      sim: 'score_1_watery' as const,
      url: 'https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'score4',
      title: t.sampleScore4Firm,
      sim: 'score_4_firm' as const,
      url: 'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 'grains',
      title: t.sampleUndigestedGrains,
      sim: 'undigested_grains' as const,
      url: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=600&q=80'
    }
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImageUrl(event.target.result as string);
          setObservation(null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectPreset = (p: typeof presets[0]) => {
    setImageUrl(p.url);
    setSimulateType(p.sim);
    setObservation(null);
  };

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const result = analyzeDungImageService({
        animal_id: selectedAnimal?.animal_id,
        animal_name: selectedAnimal?.animal_name,
        batch_id: selectedBatchId,
        image_url: imageUrl,
        options: { simulateType }
      });
      setObservation(result);
      onSaveDungObservation(result);
      setIsAnalyzing(false);
    }, 600);
  };

  const getScoreColor = (score: number) => {
    if (score === 3) return 'bg-emerald-500 text-white';
    if (score === 2.5) return 'bg-teal-500 text-white';
    if (score === 2 || score === 4) return 'bg-amber-500 text-white';
    return 'bg-rose-500 text-white';
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-700/60 border border-emerald-500/40 text-emerald-200 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
              <Droplets className="w-3.5 h-3.5 text-emerald-300" />
              <span>{t.dungAnalysis}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.dungAnalysisTitle}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/90 max-w-2xl">
              {t.dungAnalysisDesc}
            </p>
          </div>

          <div className="shrink-0 bg-white/10 backdrop-blur border border-white/20 p-3 rounded-xl text-right">
            <span className="text-[11px] text-emerald-200 font-semibold uppercase block">{t('standardLabel', 'Standard')}</span>
            <span className="text-sm font-bold text-white">Penn State / Hall 1–5</span>
          </div>
        </div>
      </div>

      {/* Cautionary Disclaimer */}
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl shadow-2xs">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 leading-relaxed">
            <span className="font-bold">{t('preliminaryNutritionalIndicator', 'Preliminary Nutritional Indicator')}: </span>
            {t.dungDisclaimer}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Sample Image & Settings */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
              {t.stepLinkAnimalBatch}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('observedAnimal', 'Observed Animal')}
                </label>
                <select
                  value={selectedAnimalId}
                  onChange={(e) => setSelectedAnimalId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {animals.map((a) => (
                    <option key={a.animal_id} value={a.animal_id}>
                      {a.animal_name} ({a.animal_id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.targetBatchId}
                </label>
                <select
                  value={selectedBatchId}
                  onChange={(e) => setSelectedBatchId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {batches.map((b) => (
                    <option key={b.batch_id} value={b.batch_id}>
                      {b.batch_id} - {t.feed(b.feed_type)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
              {t.stepCaptureSelectImage}
            </h3>

            {/* Presets */}
            <div>
              <span className="text-xs font-semibold text-slate-500 block mb-2">
                {t.orSelectSampleCondition}
              </span>
              <div className="flex flex-wrap gap-2">
                {presets.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPreset(p)}
                    className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition-all cursor-pointer ${
                      imageUrl === p.url && simulateType === p.sim
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold shadow-2xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Photo Box */}
            <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-4 text-center bg-slate-50/50 transition-colors">
              <div className="relative group">
                {imageUrl ? (
                  <div className="relative max-h-56 overflow-hidden rounded-lg mx-auto">
                    <img 
                      src={imageUrl} 
                      alt="Manure sample" 
                      className="w-full h-52 object-cover rounded-lg"
                      crossOrigin="anonymous"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-2">
                      <Camera className="w-4 h-4" /> {t('replaceImage', 'Replace Image')}
                    </div>
                  </div>
                ) : (
                  <div className="py-8">
                    <Camera className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                    <p className="text-xs font-medium text-slate-600">
                      {t.captureImageDesc}
                    </p>
                  </div>
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileUpload} 
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  title="Upload photo"
                />
              </div>

              <div className="mt-3 flex items-center justify-center gap-4 text-[11px] text-slate-500">
                <span>📸 {t('overheadAngle', 'Overhead angle')}</span>
                <span>💧 {t('freshSample', 'Fresh sample')}</span>
                <span>☀️ {t('daylight', 'Daylight')}</span>
              </div>
            </div>

            <button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-bold py-3 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{t.analyzingDigestion}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                  <span>{t.runDungAnalysis}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: AI Scoring & Digestion Insights */}
        <div className="lg:col-span-6 space-y-6">
          {observation ? (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Score Display Card */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-slate-900 text-base">
                    {t.dungFindingsTitle}
                  </h3>
                  <span className={`text-xs font-extrabold px-3 py-1 rounded-full ${getScoreColor(observation.consistency_score)}`}>
                    {t.consistencyScore}: {observation.consistency_score}
                  </span>
                </div>

                {/* Score Scale Bar */}
                <div className="space-y-1.5">
                  <div className="h-3 w-full bg-slate-100 rounded-full flex overflow-hidden">
                    <div className="w-1/5 bg-rose-400" title="Score 1: Watery"></div>
                    <div className="w-1/5 bg-amber-400" title="Score 2: Loose"></div>
                    <div className="w-1/5 bg-emerald-500" title="Score 3: Optimal"></div>
                    <div className="w-1/5 bg-amber-400" title="Score 4: Firm"></div>
                    <div className="w-1/5 bg-rose-400" title="Score 5: Dry Balls"></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 font-semibold px-0.5">
                    <span>1 ({t('liquid', 'Liquid')})</span>
                    <span>2 ({t('loose', 'Loose')})</span>
                    <span className="font-bold text-emerald-700">3 ({t('optimal', 'Optimal')})</span>
                    <span>4 ({t('firm', 'Firm')})</span>
                    <span>5 ({t('dry', 'Dry')})</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-xs font-bold text-slate-900 block">
                    {observation.consistency_label}
                  </span>
                  <p className="text-xs text-slate-600 mt-1">
                    {observation.texture}
                  </p>
                </div>

                {/* Physical Indicators */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">{t.colourLabel}</span>
                    <span className="font-bold text-slate-900 mt-0.5 block">{observation.color}</span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">{t.visibleFeedParticles}</span>
                    <span className={`font-bold mt-0.5 block ${observation.undigested_grain_particles ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {observation.undigested_grain_particles ? t('visibleGrainKernels', 'Visible Grain Kernels') : t('wellProcessed', 'Well Processed')}
                    </span>
                  </div>
                </div>

                {/* Digestion Implications */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-700 block">
                    {t.possibleDigestiveConcern}:
                  </span>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {observation.digestive_implications.map((imp, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Diet Correlation */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs text-slate-600">
                  <strong className="text-slate-800 block mb-0.5">{t('dietFeedCorrelation', 'Feed / Diet Correlation')}:</strong>
                  {observation.diet_feed_correlation}
                </div>
              </div>

              {/* Action Recommendation */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm">
                  <Activity className="w-4 h-4 text-emerald-700" />
                  <span>{t.immediateActionPlan}</span>
                </div>
                <p className="text-xs text-emerald-900 font-medium leading-relaxed">
                  {observation.suggested_action[language] || observation.suggested_action.en}
                </p>

                {observation.veterinary_referral_required && (
                  <div className="mt-3 bg-white p-3.5 rounded-lg border border-rose-200 shadow-2xs space-y-1.5">
                    <div className="flex items-center gap-2 text-rose-800 font-bold text-xs">
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                      <span>{t.veterinaryConsultationRequired}</span>
                    </div>
                    <p className="text-xs text-slate-700">
                      {observation.veterinary_referral_reason}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-xl border border-slate-200 text-center text-slate-500 space-y-3 shadow-2xs">
              <Wheat className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-700 text-base">{t('awaitingManureSample', 'Awaiting Manure Sample')}</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {t.dungAnalysisDesc}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
