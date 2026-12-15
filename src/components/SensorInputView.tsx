/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Sensor Analysis & IoT Hardware Hub
 */

import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Cpu, 
  Thermometer, 
  Droplets, 
  Activity, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  AlertTriangle,
  RefreshCw,
  Radio,
  Wifi,
  ShieldCheck,
  Info
} from 'lucide-react';
import { SensorData, FeedType, LanguageCode } from '../types';
import { useLanguage } from '../locales';
import { validateSensorInputs, evaluateSensorFermentation } from '../services/sensorAnalysis';

interface SensorInputViewProps {
  language?: LanguageCode;
}

export const SensorInputView: React.FC<SensorInputViewProps> = () => {
  const { t } = useLanguage();
  const [feedType, setFeedType] = useState<FeedType>('Maize Silage');
  const [isEspConnected, setIsEspConnected] = useState<boolean>(true);
  const [lastHeartbeat, setLastHeartbeat] = useState<string>('Just now');
  const [simulatingReading, setSimulatingReading] = useState<boolean>(false);

  const [sensorValues, setSensorValues] = useState<SensorData>({
    pH: 3.9,
    moisture_pct: 65,
    temperature_c: 23,
    relative_humidity_pct: 70,
    storage_duration_days: 45,
    exposure_hours_after_opening: 4,
    source: 'esp32_hardware',
    esp32_device_id: 'ESP32-DAIRY-PROBE-04'
  });

  const [validation, setValidation] = useState(validateSensorInputs(sensorValues, feedType));
  const [evaluation, setEvaluation] = useState(evaluateSensorFermentation(sensorValues, feedType));

  // Re-run validation whenever sensor values change
  useEffect(() => {
    setValidation(validateSensorInputs(sensorValues, feedType));
    setEvaluation(evaluateSensorFermentation(sensorValues, feedType));
  }, [sensorValues, feedType]);

  // Simulate probe read
  const handleProbeRead = () => {
    setSimulatingReading(true);
    setTimeout(() => {
      // Simulate live read
      setSensorValues({
        pH: parseFloat((3.8 + Math.random() * 0.4).toFixed(2)),
        moisture_pct: Math.round(63 + Math.random() * 5),
        temperature_c: Math.round(22 + Math.random() * 4),
        relative_humidity_pct: Math.round(68 + Math.random() * 6),
        storage_duration_days: sensorValues.storage_duration_days,
        exposure_hours_after_opening: sensorValues.exposure_hours_after_opening,
        source: 'esp32_hardware',
        esp32_device_id: 'ESP32-DAIRY-PROBE-04'
      });
      setLastHeartbeat('Just now');
      setSimulatingReading(false);
    }, 800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header & Hardware Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Sliders className="w-6 h-6 text-emerald-600" />
            <span>{t.iotHardwareHubTitle}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.iotHardwareHubSubtitle}
          </p>
        </div>

        {/* ESP32 Hardware Status Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-900 text-white px-3 py-1.5 rounded-xl text-xs font-mono">
            <Radio className={`w-3.5 h-3.5 ${isEspConnected ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
            <span>{sensorValues.esp32_device_id || 'ESP32-PROBE'}</span>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded">
              {isEspConnected ? t.hardwareOnline : t.hardwareOffline}
            </span>
          </div>

          <button
            onClick={handleProbeRead}
            disabled={simulatingReading}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${simulatingReading ? 'animate-spin' : ''}`} />
            <span>{t.readProbe}</span>
          </button>
        </div>
      </div>

      {/* Sensor Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* pH Card */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span className="flex items-center gap-1.5 text-slate-700">
              <Droplets className="w-4 h-4 text-blue-500" />
              {t.pH}
            </span>
            <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-mono">
              {t.safePhRange}
            </span>
          </div>

          <div className="flex items-baseline justify-between pt-1">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">
              {sensorValues.pH !== null ? sensorValues.pH : 'Unknown'}
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded ${
              sensorValues.pH !== null && sensorValues.pH <= 4.2 
                ? 'bg-emerald-100 text-emerald-800' 
                : sensorValues.pH !== null && sensorValues.pH <= 4.8 
                ? 'bg-amber-100 text-amber-800' 
                : 'bg-rose-100 text-rose-800'
            }`}>
              {sensorValues.pH !== null && sensorValues.pH <= 4.2 ? 'Optimal' : sensorValues.pH !== null && sensorValues.pH <= 4.8 ? 'Caution' : 'Critical'}
            </span>
          </div>

          <input 
            type="range"
            min="3.0"
            max="7.5"
            step="0.1"
            value={sensorValues.pH || 3.9}
            onChange={(e) => setSensorValues({ ...sensorValues, pH: parseFloat(e.target.value) })}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <span className="text-[10px] text-slate-400 block">{t.safePhRange}</span>
        </div>

        {/* Moisture Card */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span className="flex items-center gap-1.5 text-slate-700">
              <Activity className="w-4 h-4 text-teal-500" />
              {t.moisture} (%)
            </span>
            <span className="text-[10px] bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded font-mono">
              {t.targetMoistureRange}
            </span>
          </div>

          <div className="flex items-baseline justify-between pt-1">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">
              {sensorValues.moisture_pct !== null ? `${sensorValues.moisture_pct}%` : 'Unknown'}
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded ${
              sensorValues.moisture_pct !== null && sensorValues.moisture_pct >= 60 && sensorValues.moisture_pct <= 70
                ? 'bg-emerald-100 text-emerald-800' 
                : 'bg-amber-100 text-amber-800'
            }`}>
              {sensorValues.moisture_pct !== null && sensorValues.moisture_pct >= 60 && sensorValues.moisture_pct <= 70 ? 'In Range' : 'Deviation'}
            </span>
          </div>

          <input 
            type="range"
            min="40"
            max="85"
            step="1"
            value={sensorValues.moisture_pct || 65}
            onChange={(e) => setSensorValues({ ...sensorValues, moisture_pct: parseInt(e.target.value) })}
            className="w-full accent-teal-600 cursor-pointer"
          />
          <span className="text-[10px] text-slate-400 block">Dry matter: {100 - (sensorValues.moisture_pct || 65)}%</span>
        </div>

        {/* Internal Temperature Card */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span className="flex items-center gap-1.5 text-slate-700">
              <Thermometer className="w-4 h-4 text-orange-500" />
              {t.temperature} (°C)
            </span>
            <span className="text-[10px] bg-orange-50 text-orange-700 px-1.5 py-0.5 rounded font-mono">
              {t.safeTempRange}
            </span>
          </div>

          <div className="flex items-baseline justify-between pt-1">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">
              {sensorValues.temperature_c !== null ? `${sensorValues.temperature_c}°C` : 'Unknown'}
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded ${
              sensorValues.temperature_c !== null && sensorValues.temperature_c <= 28
                ? 'bg-emerald-100 text-emerald-800' 
                : sensorValues.temperature_c !== null && sensorValues.temperature_c <= 34
                ? 'bg-amber-100 text-amber-800' 
                : 'bg-rose-100 text-rose-800'
            }`}>
              {sensorValues.temperature_c !== null && sensorValues.temperature_c <= 28 ? 'Cool / Stable' : sensorValues.temperature_c !== null && sensorValues.temperature_c <= 34 ? 'Heating' : 'Severe Rot'}
            </span>
          </div>

          <input 
            type="range"
            min="15"
            max="55"
            step="1"
            value={sensorValues.temperature_c || 23}
            onChange={(e) => setSensorValues({ ...sensorValues, temperature_c: parseInt(e.target.value) })}
            className="w-full accent-orange-600 cursor-pointer"
          />
          <span className="text-[10px] text-slate-400 block">Heating indicates yeast respiration</span>
        </div>

        {/* Air Exposure Hours Card */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span className="flex items-center gap-1.5 text-slate-700">
              <Clock className="w-4 h-4 text-purple-500" />
              {t.exposureHours}
            </span>
            <span className="text-[10px] bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded font-mono">
              {t.exposureLimit}
            </span>
          </div>

          <div className="flex items-baseline justify-between pt-1">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">
              {sensorValues.exposure_hours_after_opening || 0} hrs
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded ${
              (sensorValues.exposure_hours_after_opening || 0) <= 12
                ? 'bg-emerald-100 text-emerald-800' 
                : 'bg-amber-100 text-amber-800'
            }`}>
              {(sensorValues.exposure_hours_after_opening || 0) <= 12 ? 'Fresh Cut' : 'Stale Face'}
            </span>
          </div>

          <input 
            type="range"
            min="0"
            max="72"
            step="1"
            value={sensorValues.exposure_hours_after_opening || 4}
            onChange={(e) => setSensorValues({ ...sensorValues, exposure_hours_after_opening: parseInt(e.target.value) })}
            className="w-full accent-purple-600 cursor-pointer"
          />
          <span className="text-[10px] text-slate-400 block">Time since silage face opened</span>
        </div>
      </div>

      {/* Biological Validation Alerts */}
      {!validation.isValid && (
        <div className="bg-rose-50 border border-rose-300 rounded-xl p-4 text-xs text-rose-800 space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-rose-900">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            Biological Implausibility Flagged:
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-rose-700">
            {validation.errors.map((e, idx) => (
              <li key={idx}>{e.message}</li>
            ))}
          </ul>
        </div>
      )}

      {validation.warnings.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 text-xs text-amber-900 space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            Fermentation Warnings:
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-amber-800">
            {validation.warnings.map((w, idx) => (
              <li key={idx}>{w.message}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Fermentation Indexing & Scientific Evaluation */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>Fermentation Quality Evaluation (Flieg Indexing)</span>
          </h3>
          <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
            Index: {evaluation.flieg_score_estimate}/100
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
            <span className="font-bold text-slate-800 block">Biological Diagnosis</span>
            <p className="text-slate-700 leading-relaxed">{evaluation.summary}</p>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
            <span className="font-bold text-slate-800 block">Key Indicators</span>
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Acidification Status:</span>
                <span className="font-semibold text-slate-900">{evaluation.acidification_status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Aerobic Stability:</span>
                <span className="font-semibold text-slate-900">{evaluation.aerobic_stability}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Clostridial Risk:</span>
                <span className="font-semibold text-slate-900">{evaluation.clostridial_risk}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
