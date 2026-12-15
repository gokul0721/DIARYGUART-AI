/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Animal Health Screening Component
 */

import React, { useState } from 'react';
import { 
  Camera, 
  Upload, 
  AlertCircle, 
  CheckCircle2, 
  ShieldAlert, 
  Stethoscope, 
  Sparkles, 
  RefreshCw, 
  ChevronRight,
  Info,
  Activity,
  HeartPulse
} from 'lucide-react';
import { AnimalProfile, AnimalObservation, AnimalConcernLevel } from '../types';
import { useLanguage } from '../locales';
import { analyzeAnimalImageService, validateAnimalImage } from '../services/animalHealthService';

interface AnimalHealthCheckViewProps {
  animals: AnimalProfile[];
  onSaveObservation: (obs: AnimalObservation) => void;
  onNavigateToRecords?: () => void;
}

export const AnimalHealthCheckView: React.FC<AnimalHealthCheckViewProps> = ({
  animals,
  onSaveObservation,
  onNavigateToRecords
}) => {
  const { t, language } = useLanguage();

  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(animals[0]?.animal_id || 'COW-001');
  const [selectedSpecies, setSelectedSpecies] = useState<'Cow' | 'Buffalo' | 'Calf'>('Cow');
  const [viewType, setViewType] = useState<'side' | 'front' | 'close_up'>('side');
  
  // Image state
  const [imageUrl, setImageUrl] = useState<string>(
    'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80'
  );
  const [simulateType, setSimulateType] = useState<'none' | 'thin_bcs' | 'dull_coat' | 'ocular_discharge' | 'swelling'>('none');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [observation, setObservation] = useState<AnimalObservation | null>(null);

  const selectedAnimal = animals.find(a => a.animal_id === selectedAnimalId) || animals[0];

  // Presets
  const samplePresets = [
    {
      id: 'healthy',
      title: t.sampleHealthyCow,
      url: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80',
      sim: 'none' as const,
      species: 'Cow' as const
    },
    {
      id: 'thin',
      title: t.sampleThinBcs,
      url: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80',
      sim: 'thin_bcs' as const,
      species: 'Cow' as const
    },
    {
      id: 'coat',
      title: t.sampleRoughCoat,
      url: 'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&w=600&q=80',
      sim: 'dull_coat' as const,
      species: 'Buffalo' as const
    },
    {
      id: 'discharge',
      title: t.sampleOcularDischarge,
      url: 'https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&w=600&q=80',
      sim: 'ocular_discharge' as const,
      species: 'Calf' as const
    },
    {
      id: 'swelling',
      title: t.sampleLowerLimbSwelling,
      url: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=600&q=80',
      sim: 'swelling' as const,
      species: 'Cow' as const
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

  const handleSelectPreset = (preset: typeof samplePresets[0]) => {
    setImageUrl(preset.url);
    setSimulateType(preset.sim);
    setSelectedSpecies(preset.species);
    setObservation(null);
  };

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const result = analyzeAnimalImageService({
        animal_id: selectedAnimal?.animal_id || 'COW-001',
        animal_name: selectedAnimal?.animal_name || 'Dairy Animal',
        species: selectedSpecies,
        images: [{ url: imageUrl, view_type: viewType }],
        options: { simulateIssue: simulateType }
      });
      setObservation(result);
      onSaveObservation(result);
      setIsAnalyzing(false);
    }, 700);
  };

  const getConcernBadge = (level: AnimalConcernLevel) => {
    switch (level) {
      case 'NORMAL':
        return <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-200">{t.noObviousAbnormality}</span>;
      case 'MONITOR':
        return <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-1 rounded-full border border-amber-200">{t.statusMonitor}</span>;
      case 'ATTENTION_RECOMMENDED':
        return <span className="bg-orange-100 text-orange-800 text-xs font-bold px-2.5 py-1 rounded-full border border-orange-200">{t.statusAttentionNeeded}</span>;
      case 'VETERINARY_CONSULTATION_RECOMMENDED':
        return <span className="bg-rose-100 text-rose-800 text-xs font-bold px-2.5 py-1 rounded-full border border-rose-200">{t.veterinaryConsultationRequired}</span>;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-emerald-900 to-slate-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-700/60 border border-emerald-500/40 text-emerald-200 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
              <HeartPulse className="w-3.5 h-3.5 text-emerald-300" />
              <span>{t.animalHealthCheck}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.animalHealthTitle}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/90 max-w-2xl">
              {t.animalHealthDesc}
            </p>
          </div>

          <div className="shrink-0 bg-white/10 backdrop-blur border border-white/20 p-3 rounded-xl text-right">
            <span className="text-[11px] text-emerald-200 font-semibold uppercase block">{t.screeningProtocol}</span>
            <span className="text-sm font-bold text-white">{t.visualVigorBcs}</span>
          </div>
        </div>
      </div>

      {/* Strict Cautionary Disclaimer */}
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl shadow-2xs">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 leading-relaxed">
            <span className="font-bold">{t('preliminaryDecisionTool', 'Preliminary Decision-Support Tool')}: </span>
            {t.animalHealthDisclaimer}
          </div>
        </div>
      </div>

      {/* Main Grid: Upload & Inputs on Left, Visual Findings & Advisory on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Image Selection & Animal Details */}
        <div className="lg:col-span-6 space-y-6">
          {/* Animal Selector Card */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                {t.stepSelectAnimal}
              </h3>
              {onNavigateToRecords && (
                <button
                  onClick={onNavigateToRecords}
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                >
                  {t.manageHerdRecords}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.targetAnimalProfile}
                </label>
                <select
                  value={selectedAnimalId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedAnimalId(id);
                    const match = animals.find(a => a.animal_id === id);
                    if (match) setSelectedSpecies(match.species as any);
                  }}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {animals.map((a) => (
                    <option key={a.animal_id} value={a.animal_id}>
                      {a.animal_name} ({a.animal_id}) - {a.breed}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.cameraAngleView}
                </label>
                <select
                  value={viewType}
                  onChange={(e) => setViewType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="side">{t.viewFullSide}</option>
                  <option value="front">{t.viewFrontFace}</option>
                  <option value="close_up">{t.viewCloseUp}</option>
                </select>
              </div>
            </div>

            {selectedAnimal && (
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs flex items-center justify-between text-slate-600">
                <span>{t.breedLabel}: <strong className="text-slate-900">{selectedAnimal.breed}</strong></span>
                <span>{t.ageLabel}: <strong className="text-slate-900">{selectedAnimal.age_years} {t.yearsUnit}</strong></span>
                <span>{t.tableColYield || 'Milk'}: <strong className="text-slate-900">{selectedAnimal.milk_yield_liters_per_day} {t.litersPerDayUnit}</strong></span>
              </div>
            )}
          </div>

          {/* Image Upload & Preview Card */}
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
                {samplePresets.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition-all cursor-pointer ${
                      imageUrl === preset.url
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold shadow-2xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {preset.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Upload Area */}
            <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-4 text-center bg-slate-50/50 transition-colors">
              <div className="relative group">
                {imageUrl ? (
                  <div className="relative max-h-64 overflow-hidden rounded-lg mx-auto">
                    <img 
                      src={imageUrl} 
                      alt="Animal sample" 
                      className="w-full h-56 object-cover rounded-lg"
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
                <span>📸 {t('goodDaylight', 'Good daylight')}</span>
                <span>📐 {t('distanceMeters', '2–3m distance')}</span>
                <span>🎯 {t('steadyFocus', 'Steady focus')}</span>
              </div>
            </div>

            {/* Analyze Action */}
            <button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-bold py-3 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{t.analyzingBiomarkers}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                  <span>{t.runAnimalHealthScan}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: AI Findings, BCS, & Advisory */}
        <div className="lg:col-span-6 space-y-6">
          {observation ? (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Top Result Card */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-emerald-600" />
                    <h3 className="font-extrabold text-slate-900 text-base">
                      {t.visualFindingsTitle}
                    </h3>
                  </div>
                  {getConcernBadge(observation.concern_level)}
                </div>

                {/* BCS Gauge & Physical Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">{t.bcsScore}</span>
                    <span className="text-xl font-black text-slate-900">
                      {observation.visible_features.body_condition_score.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-slate-500 block capitalize">
                      {t(`bcsCategory.${observation.visible_features.bcs_category}`, observation.visible_features.bcs_category)}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">{t.coatCondition}</span>
                    <span className="text-xs font-extrabold text-slate-900 capitalize mt-1 block">
                      {observation.visible_features.coat_and_skin.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">{t.eyeClarity}</span>
                    <span className="text-xs font-extrabold text-slate-900 capitalize mt-1 block">
                      {observation.visible_features.eyes_and_muzzle.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">{t.mobilityPosture}</span>
                    <span className="text-xs font-extrabold text-slate-900 capitalize mt-1 block">
                      {observation.visible_features.posture.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {/* Key Observations List */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-slate-700 block">
                    {t.visualFindingsTitle}:
                  </span>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {observation.preliminary_findings.map((finding, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Possible Nutritional / Physical Considerations */}
                {observation.possible_considerations.length > 0 && (
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1">
                    <span className="text-[11px] font-bold text-slate-700 uppercase block">
                      {t.possibleConcern}:
                    </span>
                    {observation.possible_considerations.map((c, i) => (
                      <p key={i} className="text-xs text-slate-600 leading-relaxed">• {c}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* Actionable Advice & Referral Slip */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm">
                  <Activity className="w-4 h-4 text-emerald-700" />
                  <span>{t.immediateActionPlan}</span>
                </div>
                <p className="text-xs text-emerald-900 font-medium leading-relaxed">
                  {observation.suggested_action[language] || observation.suggested_action.en}
                </p>

                {observation.veterinary_referral_required && (
                  <div className="mt-3 bg-white p-3.5 rounded-lg border border-rose-200 shadow-2xs space-y-2">
                    <div className="flex items-center gap-2 text-rose-800 font-bold text-xs">
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                      <span>{t.veterinaryReferralSlip}</span>
                    </div>
                    <p className="text-xs text-slate-700">
                      <strong>{t('reason', 'Reason')}:</strong> {observation.veterinary_referral_reason}
                    </p>
                    <p className="text-[11px] text-slate-500 italic">
                      {t.veterinaryConsultationRequired} ({observation.animal_id}).
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-xl border border-slate-200 text-center text-slate-500 space-y-3 shadow-2xs">
              <Stethoscope className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-700 text-base">{t('readyForScreening', 'Ready for Screening')}</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {t.animalHealthDesc}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
