/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Comprehensive Farmer Dashboard
 */

import React, { useEffect, useState } from 'react';
import { 
  PlusCircle, 
  Camera, 
  Sliders, 
  Bot, 
  QrCode, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  TrendingUp, 
  Calendar, 
  Building, 
  FileText, 
  ArrowRight, 
  ShieldCheck, 
  FlaskConical, 
  Clock, 
  Sparkles,
  Stethoscope,
  Droplets,
  HeartPulse,
  Wheat,
  Layers,
  User,
  Cpu,
  Wifi,
  WifiOff,
  Thermometer
} from 'lucide-react';
import { 
  QualityAssessment, 
  BatchRecord, 
  DairyAlert, 
  FarmerProfile, 
  AnimalProfile, 
  AnimalObservation, 
  DungObservation 
} from '../types';
import { useLanguage } from '../locales';

interface FarmerDashboardProps {
  farmer: FarmerProfile;
  animals: AnimalProfile[];
  tests: QualityAssessment[];
  batches: BatchRecord[];
  alerts: DairyAlert[];
  animalObservations?: AnimalObservation[];
  dungObservations?: DungObservation[];
  onNavigate: (tab: string) => void;
  onSelectTest: (test: QualityAssessment) => void;
  onSelectBatch: (batch: BatchRecord) => void;
  onStartNewTest: () => void;
}

export const FarmerDashboard: React.FC<FarmerDashboardProps> = ({
  farmer,
  animals = [],
  tests = [],
  batches = [],
  alerts = [],
  animalObservations = [],
  dungObservations = [],
  onNavigate,
  onSelectTest,
  onSelectBatch,
  onStartNewTest
}) => {
  const { t } = useLanguage();
  const [iotHeartbeat, setIotHeartbeat] = useState<{
    deviceId: string;
    batchId: string;
    timestamp: string;
    receivedAt: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/sensors/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.latestHeartbeat) {
          setIotHeartbeat(data.latestHeartbeat);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const isHardwareRecentlyConnected = Boolean(
    iotHeartbeat?.timestamp &&
      Date.now() - Date.parse(iotHeartbeat.timestamp) <= 15 * 60 * 1000
  );

  const lowRiskCount = tests.filter(t => t.risk_level === 'LOW').length;
  const mediumRiskCount = tests.filter(t => t.risk_level === 'MEDIUM').length;
  const highRiskCount = tests.filter(t => t.risk_level === 'HIGH').length;
  const pendingLabCount = tests.filter(t => t.lab_referral_required).length;

  const totalDailyMilk = animals.reduce((acc, a) => acc + (a.milk_yield_liters_per_day || 0), 0);
  const avgFeedScore = tests.length > 0 
    ? Math.round(tests.reduce((acc, t) => acc + t.quality_score, 0) / tests.length)
    : 85;

  const activeAlerts = alerts.filter(a => a.status === 'active');

  const cowCount = animals.filter(a => a.species === 'Cow').length;
  const buffaloCount = animals.filter(a => a.species === 'Buffalo').length;
  const calfCount = animals.filter(a => a.species === 'Calf').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Farmer Welcome & Hero */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none hidden md:flex items-center pr-8">
          <ShieldCheck className="w-80 h-80 text-white" />
        </div>

        <div className="relative z-10 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span>{t.farmerHubBadge}</span>
            </span>

            <button
              onClick={() => onNavigate('farmer-profile')}
              className="inline-flex items-center gap-1 bg-white/10 hover:bg-white/20 text-white text-xs px-2.5 py-1 rounded-full border border-white/20 transition-colors cursor-pointer"
            >
              <User className="w-3 h-3" />
              <span>{farmer.farmer_name} ({farmer.farmer_id})</span>
            </button>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            {farmer.farm_name}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
            {[
              [farmer.village, farmer.district, farmer.state].filter(Boolean).join(', '),
              `${farmer.total_livestock} ${t.headOfLivestock}`,
              farmer.cooperative
            ]
              .filter(Boolean)
              .join(' • ')}
          </p>

          {/* Quick Action Matrix */}
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              onClick={onStartNewTest}
              className="inline-flex items-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-md transition-all text-xs sm:text-sm cursor-pointer"
            >
              <Wheat className="w-4 h-4 text-slate-950" />
              <span>{t.newFeedTest}</span>
            </button>

            <button
              onClick={() => onNavigate('animal-health')}
              className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white font-bold px-4 py-2.5 rounded-xl border border-white/20 backdrop-blur transition-all text-xs sm:text-sm cursor-pointer"
            >
              <Stethoscope className="w-4 h-4 text-emerald-300" />
              <span>{t.animalHealthCheck}</span>
            </button>

            <button
              onClick={() => onNavigate('dung-analysis')}
              className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white font-bold px-4 py-2.5 rounded-xl border border-white/20 backdrop-blur transition-all text-xs sm:text-sm cursor-pointer"
            >
              <Droplets className="w-4 h-4 text-blue-300" />
              <span>{t.dungAnalysis}</span>
            </button>

            <button
              onClick={() => onNavigate('multimodal-advisory')}
              className="inline-flex items-center gap-2 bg-teal-500/80 hover:bg-teal-500 text-white font-bold px-4 py-2.5 rounded-xl border border-teal-400/40 backdrop-blur transition-all text-xs sm:text-sm cursor-pointer"
            >
              <Layers className="w-4 h-4 text-teal-200" />
              <span>{t.multimodalAssessment}</span>
            </button>

            <button
              onClick={() => onNavigate('batch-history')}
              className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white font-bold px-3 py-2.5 rounded-xl border border-white/20 backdrop-blur transition-all text-xs cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>{t.qrBatches}</span>
            </button>

            <button
              onClick={() => onNavigate('agent')}
              className="inline-flex items-center gap-2 bg-emerald-700/60 hover:bg-emerald-600 text-white font-bold px-3 py-2.5 rounded-xl border border-emerald-500/40 backdrop-blur transition-all text-xs cursor-pointer"
            >
              <Bot className="w-4 h-4 text-emerald-300" />
              <span>{t.askAgent}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Primary Stats: Animals, Feed Index, Milk, Alerts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Livestock */}
        <div 
          onClick={() => onNavigate('animal-records')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-emerald-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <HeartPulse className="w-4 h-4 text-emerald-600" />
              {t.herdLivestock}
            </span>
            <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">{t.viewRecordsArrow}</span>
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900">{animals.length || farmer.total_livestock}</p>
          <p className="text-xs text-slate-500 mt-1">
            {cowCount} {t.cowsCount} • {buffaloCount} {t.buffaloesCount} • {calfCount} {t.calvesCount}
          </p>
        </div>

        {/* Feed Quality Index */}
        <div 
          onClick={() => onNavigate('batch-history')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-emerald-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Wheat className="w-4 h-4 text-amber-600" />
              {t.feedQualityIndex}
            </span>
            <span className="text-xs text-emerald-600 font-bold">{lowRiskCount} {t.statusSafe}</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-slate-900">{avgFeedScore}</span>
            <span className="text-xs text-slate-500">/ 100</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {tests.length} {t.batchHistory}
          </p>
        </div>

        {/* Daily Milk Production */}
        <div 
          onClick={() => onNavigate('farm-insights')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:border-emerald-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-teal-600" />
              {t.dailyHerdMilk}
            </span>
            <span className="text-[10px] text-teal-700 font-bold bg-teal-50 px-2 py-0.5 rounded">{t.navInsights} →</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-slate-900">{totalDailyMilk.toFixed(1)}</span>
            <span className="text-xs text-slate-500">{t.litersPerDay}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {t.averageScore}: {(totalDailyMilk / Math.max(1, animals.length)).toFixed(1)} {t.litersPerDayUnit}
          </p>
        </div>

        {/* Active Alerts */}
        <div 
          onClick={() => onNavigate('alerts')}
          className={`p-4 rounded-xl border shadow-2xs transition-colors cursor-pointer ${
            activeAlerts.length > 0 ? 'bg-amber-50/50 border-amber-300' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <AlertTriangle className={`w-4 h-4 ${activeAlerts.length > 0 ? 'text-amber-600' : 'text-slate-400'}`} />
              {t.activeAlerts}
            </span>
            <span className="text-[10px] text-amber-800 font-bold bg-amber-100 px-2 py-0.5 rounded">{t.viewAlertsArrow}</span>
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900">{activeAlerts.length}</p>
          <p className="text-xs text-slate-500 mt-1">
            {highRiskCount > 0 ? `${highRiskCount} ${t.statusCritical}` : t.noAlerts}
          </p>
        </div>
      </div>

      {/* Active Deterioration Alerts Section */}
      {activeAlerts.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <span>{t.activeAlertsCount} ({activeAlerts.length})</span>
            </div>
            <button
              onClick={() => onNavigate('alerts')}
              className="text-xs font-semibold text-amber-800 hover:text-amber-950 underline cursor-pointer"
            >
              {t.viewAllAlerts}
            </button>
          </div>

          <div className="space-y-2.5">
            {activeAlerts.slice(0, 2).map((alert) => (
              <div 
                key={alert.id}
                className="bg-white p-3.5 rounded-lg border border-amber-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      alert.severity === 'CRITICAL' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {alert.severity}
                    </span>
                    <span className="font-bold text-xs sm:text-sm text-slate-900">{alert.title}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{alert.message}</p>
                </div>
                <div className="shrink-0 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded border border-emerald-200">
                  {t.actionRequired} {alert.recommended_action}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Grid: Quality Trends & Active Silage Batches */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Quality Trend Visualization & Recent Tests */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quality Trend Bar Chart */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                  {t.silageQualityTrendTitle}
                </h3>
                <p className="text-xs text-slate-500">
                  {t.batchTrendsTitle}
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                {t.automatedScoring}
              </span>
            </div>

            {/* Custom Bar Visualization */}
            <div className="space-y-3">
              {batches.slice(0, 4).map((batch) => {
                const score = batch.latest_quality_score;
                const isLow = batch.latest_risk_level === 'LOW';
                const isMedium = batch.latest_risk_level === 'MEDIUM';

                return (
                  <div key={batch.batch_id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 font-mono">
                        {batch.batch_id} <span className="font-normal text-slate-500">({t.feed(batch.feed_type)})</span>
                      </span>
                      <span className="font-semibold text-slate-700">
                        {score}/100 •{' '}
                        <span className={isLow ? 'text-emerald-700' : isMedium ? 'text-amber-700' : 'text-rose-700'}>
                          {t.risk(batch.latest_risk_level)}
                        </span>
                      </span>
                    </div>

                    <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isLow ? 'bg-emerald-500' : isMedium ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${score}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Evaluations List */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                {t.recentScreeningsTitle}
              </h3>
              <button
                onClick={() => onNavigate('batch-history')}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                {t.allBatchesArrow}
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {tests.slice(0, 4).map((test) => (
                <div 
                  key={test.id}
                  onClick={() => onSelectTest(test)}
                  className="py-3 flex items-center justify-between hover:bg-slate-50 px-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                      <img 
                        src={test.image_url} 
                        alt={test.feed_type} 
                        className="w-full h-full object-cover"
                        crossOrigin="anonymous" 
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs sm:text-sm text-slate-900">{test.batch_id}</span>
                        <span className="text-[11px] text-slate-500">({t.feed(test.feed_type)})</span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                        <span>{t.pH}: {test.sensors.pH ?? 'N/A'}</span>
                        <span>{t.temp}: {test.sensors.temperature_c ?? 'N/A'}°C</span>
                        <span>{t.moist}: {test.sensors.moisture_pct ?? 'N/A'}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-black text-sm text-slate-900 block">{test.quality_score}/100</span>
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
        </div>

        {/* Right Column: Active Batches & Livestock Summary */}
        <div className="space-y-6">
          {/* Active Silage Bunker Batches */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                {t.currentSilageBatches}
              </h3>
              <button
                onClick={() => onNavigate('batch-history')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                {t.allBatchesArrow}
              </button>
            </div>

            <div className="space-y-3">
              {batches.map((batch) => (
                <div
                  key={batch.batch_id}
                  onClick={() => onSelectBatch(batch)}
                  className="p-3 bg-slate-50 hover:bg-emerald-50/50 rounded-xl border border-slate-200 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 font-mono">
                      {batch.batch_id}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      batch.latest_risk_level === 'LOW'
                        ? 'bg-emerald-100 text-emerald-800'
                        : batch.latest_risk_level === 'MEDIUM'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {t.risk(batch.latest_risk_level)}
                    </span>
                  </div>

                  <div className="mt-2 text-xs text-slate-600">
                    <span className="font-medium text-slate-900">{t.feed(batch.feed_type)}</span> • {batch.storage_method}
                  </div>

                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{batch.tests_count} {t.screeningsRecorded}</span>
                    <span className="font-semibold text-emerald-700">{t.qualityScore}: {batch.latest_quality_score}/100</span>
                  </div>

                  {/* Trend Indicator */}
                  <div className="mt-2 pt-2 border-t border-slate-200/60 text-[11px] flex items-center gap-1 text-slate-600">
                    <TrendingUp className="w-3 h-3 text-slate-400" />
                    <span className="truncate">{batch.trend_summary}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Livestock Overview Widget */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-emerald-600" />
                <span>{t.herdHealthGlance}</span>
              </span>
              <button 
                onClick={() => onNavigate('animal-records')}
                className="text-xs text-emerald-700 font-bold hover:underline cursor-pointer"
              >
                {t.allAnimals} →
              </button>
            </div>

            <div className="space-y-2">
              {animals.slice(0, 3).map((a) => (
                <div key={a.animal_id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">{a.animal_name} ({a.animal_id})</span>
                    <span className="text-[11px] text-slate-500">{t.species(a.species)} • {a.breed}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    a.health_status === 'HEALTHY'
                      ? 'bg-emerald-100 text-emerald-800'
                      : a.health_status === 'MONITOR'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {t.status(a.health_status)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* IoT Sensor Monitoring Section (Phase 2 Summary) */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-5 rounded-xl text-white shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-emerald-400" />
                {t.iotSensorMonitoring}
              </span>
              {isHardwareRecentlyConnected ? (
                <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/30">
                  <Wifi className="w-3 h-3" />
                  {t.iotStateHardwareConnected}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 bg-rose-500/20 text-rose-300 text-[10px] font-bold px-2 py-0.5 rounded border border-rose-500/30">
                  <WifiOff className="w-3 h-3" />
                  {t.iotStateHardwareDisconnected}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {t.iotSensorMonitoringSubtitle}
            </p>

            <div className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-700/70 text-[11px] font-mono text-slate-300 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.iotDeviceLabel}:</span>
                <span>{iotHeartbeat?.deviceId || 'ESP32-001'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.iotLastReceivedTimestamp}:</span>
                <span>
                  {iotHeartbeat?.timestamp
                    ? new Date(iotHeartbeat.timestamp).toLocaleTimeString()
                    : t.iotNoReadingYet}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1">
              <button
                onClick={() => onNavigate('iot-sensors')}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Thermometer className="w-3.5 h-3.5" />
                <span>{t.iotOpenFullMonitor}</span>
              </button>
              <button
                onClick={() => onNavigate('sensor-test')}
                className="w-full bg-slate-700/80 hover:bg-slate-700 text-slate-200 font-semibold py-1.5 rounded-lg text-[11px] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Sliders className="w-3 h-3" />
                <span>{t.openSensorCalibration}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
