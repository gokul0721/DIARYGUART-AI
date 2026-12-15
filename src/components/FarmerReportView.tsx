/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Comprehensive Multi-Domain Farmer & Herd Report View
 */

import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { 
  FileText, 
  Printer, 
  Download, 
  Leaf, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  FlaskConical, 
  ShieldCheck, 
  Building,
  HeartPulse,
  Droplets,
  Stethoscope,
  Wheat,
  Layers
} from 'lucide-react';
import { 
  QualityAssessment, 
  LanguageCode, 
  FarmerProfile, 
  AnimalProfile, 
  AnimalObservation, 
  DungObservation 
} from '../types';
import { useLanguage } from '../locales';

interface FarmerReportViewProps {
  test: QualityAssessment;
  farmer?: FarmerProfile;
  animals?: AnimalProfile[];
  animalObservations?: AnimalObservation[];
  dungObservations?: DungObservation[];
  language?: LanguageCode;
  onClose?: () => void;
}

export const FarmerReportView: React.FC<FarmerReportViewProps> = ({
  test,
  farmer,
  animals = [],
  animalObservations = [],
  dungObservations = [],
  onClose
}) => {
  const { t, language } = useLanguage();
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [reportScope, setReportScope] = useState<'feed_only' | 'comprehensive'>('comprehensive');

  useEffect(() => {
    QRCode.toDataURL(`DAIRYGUARD:REPORT:${test.id}:${test.batch_id}:${test.risk_level}`, {
      width: 140,
      margin: 1,
      color: { dark: '#064e3b', light: '#ffffff' }
    }).then(url => setQrCodeUrl(url)).catch(() => {});
  }, [test]);

  const handlePrint = () => {
    window.print();
  };

  const latestAnimalObs = animalObservations[0];
  const latestDungObs = dungObservations[0];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-4">
      {/* Control Action Bar */}
      <div className="print:hidden flex flex-wrap items-center justify-between bg-slate-900 text-white p-3.5 rounded-xl gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <FileText className="w-4 h-4 text-emerald-400" />
          <span>DairyGuard Inspection Dossier • {test.id}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Scope Toggle */}
          <div className="bg-slate-800 p-0.5 rounded-lg flex text-xs">
            <button
              onClick={() => setReportScope('comprehensive')}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                reportScope === 'comprehensive' ? 'bg-emerald-600 text-white' : 'text-slate-300'
              }`}
            >
              {t.fullHerdFeedDossier}
            </button>
            <button
              onClick={() => setReportScope('feed_only')}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                reportScope === 'feed_only' ? 'bg-emerald-600 text-white' : 'text-slate-300'
              }`}
            >
              {t.feedBatchOnly}
            </button>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg cursor-pointer"
            >
              {t.backToDashboard}
            </button>
          )}

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.printReport}</span>
          </button>
        </div>
      </div>

      {/* Printable Report Document Card */}
      <div className="bg-white p-6 sm:p-10 rounded-2xl border border-slate-300 shadow-sm print:shadow-none print:border-none print:p-0 space-y-6 text-slate-800 font-sans">
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b-2 border-emerald-800 pb-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-700 flex items-center justify-center text-white shrink-0">
              <Leaf className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                DAIRYGUARD AI
              </h1>
              <p className="text-xs text-emerald-800 font-bold uppercase tracking-wider">
                {t.reportTitle}
              </p>
              <p className="text-[11px] text-slate-500">
                {t.decisionSupportSentinel} • SIH26111
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 text-right">
            <div>
              <div className="text-xs font-mono font-bold text-slate-900">
                {t.testId}: {test.id}
              </div>
              <div className="text-[11px] text-slate-500">
                {new Date(test.timestamp).toLocaleDateString()} {new Date(test.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            {qrCodeUrl && (
              <img src={qrCodeUrl} alt="Report QR" className="w-16 h-16 rounded border border-slate-200" />
            )}
          </div>
        </div>

        {/* 1. Farmer & Farm Information Box */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.farmerName}</span>
            <span className="font-bold text-slate-900">{farmer?.farmer_name || test.farm_info.farmer_name}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.farmName} / {t.village}</span>
            <span className="font-medium text-slate-800">{farmer?.farm_name || test.farm_info.village}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.district} / {t.state}</span>
            <span className="font-medium text-slate-800">{farmer?.district || 'Erode'}, {farmer?.state || 'Tamil Nadu'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.herdInventory}</span>
            <span className="font-medium text-slate-800">{animals.length || farmer?.total_livestock || 12} {t.headOfLivestock}</span>
          </div>
        </div>

        {/* 2. Feed & Silage Quality Summary */}
        <div className="space-y-3">
          <h3 className="font-extrabold text-sm uppercase tracking-wide text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-1">
            <Wheat className="w-4 h-4 text-emerald-600" />
            {t.feedSilageAssessment} ({t.batchId}: {test.batch_id})
          </h3>

          <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            test.risk_level === 'LOW' 
              ? 'bg-emerald-50 border-emerald-300' 
              : test.risk_level === 'MEDIUM' 
              ? 'bg-amber-50 border-amber-300' 
              : 'bg-rose-50 border-rose-300'
          }`}>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block mb-0.5">
                {t.qualityScore}
              </span>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-black text-slate-900 font-mono">
                  {test.quality_score}<span className="text-sm font-normal text-slate-500">/100</span>
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase text-white ${
                  test.risk_level === 'LOW' ? 'bg-emerald-600' : test.risk_level === 'MEDIUM' ? 'bg-amber-600' : 'bg-rose-600'
                }`}>
                  {t.risk(test.risk_level)}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {t.visualInspection}: <strong>{test.vision_result.visual_quality}</strong> • {t.mold}: {test.vision_result.mold_detected ? t.detected : t.noneDetected}
              </p>
            </div>

            {/* Sensor readings summary */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-white p-2 rounded border border-slate-200">
                <span className="text-slate-400 block text-[9px] uppercase font-bold">{t.pH}</span>
                <span className="font-mono font-bold text-slate-900">{test.sensors.pH ?? 'N/A'}</span>
              </div>
              <div className="bg-white p-2 rounded border border-slate-200">
                <span className="text-slate-400 block text-[9px] uppercase font-bold">{t.temperature}</span>
                <span className="font-mono font-bold text-slate-900">{test.sensors.temperature_c ?? 'N/A'}°C</span>
              </div>
              <div className="bg-white p-2 rounded border border-slate-200">
                <span className="text-slate-400 block text-[9px] uppercase font-bold">{t.moisture}</span>
                <span className="font-mono font-bold text-slate-900">{test.sensors.moisture_pct ?? 'N/A'}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Comprehensive Sections (Animal & Dung) */}
        {reportScope === 'comprehensive' && (
          <>
            {/* 3. Animal Health Screening Findings */}
            {latestAnimalObs && (
              <div className="space-y-3">
                <h3 className="font-extrabold text-sm uppercase tracking-wide text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-1">
                  <Stethoscope className="w-4 h-4 text-teal-600" />
                  {t.animalHealthCheck} ({latestAnimalObs.animal_name || t.herdLivestock} - {latestAnimalObs.animal_id})
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.bcsLabel}</span>
                    <strong className="text-slate-900 text-sm">{latestAnimalObs.visible_features.body_condition_score} / 5.0</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.postureLabel}</span>
                    <strong className="text-slate-900 capitalize">{latestAnimalObs.visible_features.posture}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.coatSkinLabel}</span>
                    <strong className="text-slate-900 capitalize">{latestAnimalObs.visible_features.coat_and_skin}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.vigorConcern}</span>
                    <strong className={`capitalize ${latestAnimalObs.concern_level === 'high' || latestAnimalObs.concern_level === 'ATTENTION_RECOMMENDED' || latestAnimalObs.concern_level === 'VETERINARY_CONSULTATION_RECOMMENDED' ? 'text-rose-600' : 'text-slate-900'}`}>
                      {t.status(latestAnimalObs.concern_level)}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Dung & Digestion Observations */}
            {latestDungObs && (
              <div className="space-y-3">
                <h3 className="font-extrabold text-sm uppercase tracking-wide text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-1">
                  <Droplets className="w-4 h-4 text-blue-600" />
                  {t.dungAnalysis}
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.manureConsistency}</span>
                    <strong className="text-slate-900 text-sm">{t.score} {latestDungObs.consistency_score} / 5</strong>
                    <span className="text-slate-500 block text-[11px]">{latestDungObs.consistency_label}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.grainPassage}</span>
                    <strong className={`text-sm ${latestDungObs.undigested_grain_particles ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {latestDungObs.undigested_grain_particles ? t.visibleBypass : t.normalGrainPassage}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.dietFeedCorrelation}</span>
                    <span className="text-slate-700 text-[11px]">{latestDungObs.diet_feed_correlation}</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* 5. Multilingual Actionable Farmer Advisory */}
        <div className="border-2 border-emerald-600/30 bg-emerald-50/50 p-4 rounded-xl text-xs space-y-2">
          <span className="font-bold text-emerald-900 uppercase tracking-wider text-[11px] block">
            {t.immediateActionPlan}
          </span>
          <p className="text-slate-900 font-semibold leading-relaxed">
            {test.recommendation[language as keyof typeof test.recommendation] || test.recommendation.en}
          </p>
        </div>

        {/* 6. Referral & Consultation Slip */}
        {test.lab_referral_required && (
          <div className="border-2 border-purple-500/40 bg-purple-50/60 p-4 rounded-xl text-xs text-purple-950 space-y-2">
            <div className="flex items-center gap-2 font-bold text-purple-900">
              <FlaskConical className="w-4 h-4 text-purple-600" />
              <span>{t.laboratoryConfirmation} & {t.veterinaryReferralRequired}</span>
            </div>
            <p className="leading-relaxed">
              <strong>{t.labReferralReason}:</strong> {test.lab_referral_reason || t.labRequiredDesc}
            </p>
            <p className="text-[11px] text-purple-800">
              {t.targetTests}: HPLC Mycotoxins (Aflatoxin B1/M1), calibrated pH, crude protein.
            </p>
          </div>
        )}

        {/* 7. Mandatory Scientific Disclaimer */}
        <div className="border-t border-slate-200 pt-4 text-[10px] text-slate-500 space-y-1">
          <p>
            <strong>{t.diagnosticNotice}: </strong>
            {t.footerDisclaimer}
          </p>
          <p className="text-slate-400">
            Smart India Hackathon • SIH26111 • DairyGuard AI
          </p>
        </div>
      </div>
    </div>
  );
};
