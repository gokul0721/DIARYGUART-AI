/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Batch History & QR Code Management View
 */

import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { 
  QrCode, 
  TrendingUp, 
  Calendar, 
  ChevronRight, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Plus, 
  FileText,
  Search,
  ArrowDownRight,
  Sparkles
} from 'lucide-react';
import { BatchRecord, QualityAssessment, LanguageCode } from '../types';
import { useLanguage } from '../locales';

interface BatchHistoryViewProps {
  batches: BatchRecord[];
  language?: LanguageCode;
  onSelectTest: (test: QualityAssessment) => void;
  onStartNewTestWithBatch: (batchId: string) => void;
}

export const BatchHistoryView: React.FC<BatchHistoryViewProps> = ({
  batches,
  onSelectTest,
  onStartNewTestWithBatch
}) => {
  const { t } = useLanguage();
  const [selectedBatch, setSelectedBatch] = useState<BatchRecord>(batches[0] || null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Generate QR code for selected batch
  useEffect(() => {
    if (selectedBatch) {
      QRCode.toDataURL(selectedBatch.qr_code_data, {
        width: 180,
        margin: 2,
        color: {
          dark: '#064e3b',
          light: '#ffffff'
        }
      }).then(url => {
        setQrCodeDataUrl(url);
      }).catch(err => console.warn('QR generation error:', err));
    }
  }, [selectedBatch]);

  const filteredBatches = batches.filter(b => 
    b.batch_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.feed_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.farmer_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <QrCode className="w-6 h-6 text-emerald-600" />
            <span>{t.batchHistoryTitle}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.batchHistorySubtitle}
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchBatches}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
          />
        </div>
      </div>

      {/* Main Grid: Batches List (Left) & Selected Batch Deep-Dive (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Batch Cards List */}
        <div className="lg:col-span-5 space-y-3">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            {t.allBatches} ({filteredBatches.length})
          </span>

          {filteredBatches.map((b) => {
            const isSelected = selectedBatch?.batch_id === b.batch_id;
            return (
              <div
                key={b.batch_id}
                onClick={() => setSelectedBatch(b)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/50 shadow-xs ring-1 ring-emerald-600'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-sm text-slate-900">
                    {b.batch_id}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    b.latest_risk_level === 'LOW'
                      ? 'bg-emerald-100 text-emerald-800'
                      : b.latest_risk_level === 'MEDIUM'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}>
                    {b.latest_risk_level === 'LOW' ? t.lowRisk : b.latest_risk_level === 'MEDIUM' ? t.mediumRisk : t.highRisk}
                  </span>
                </div>

                <div className="mt-1 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">{t.feed(b.feed_type)}</span> • {b.storage_method}
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{b.farmer_name}</span>
                  <span className="font-bold text-emerald-800">{t.qualityScore}: {b.latest_quality_score}/100</span>
                </div>

                {/* Deterioration early-warning banner if degrading */}
                {b.deterioration_trend === 'RAPID_DETERIORATION' && (
                  <div className="mt-2 p-1.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" />
                    <span>{t.rapidDeterioration}</span>
                  </div>
                )}
                {b.deterioration_trend === 'SLIGHT_DECLINE' && (
                  <div className="mt-2 p-1.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                    <span>{t.slightDecline}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Column: Selected Batch Inspection & History */}
        {selectedBatch && (
          <div className="lg:col-span-7 space-y-6">
            {/* Batch Overview & QR Header Card */}
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-lg sm:text-xl font-extrabold text-slate-900">
                      {selectedBatch.batch_id}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                      selectedBatch.latest_risk_level === 'LOW'
                        ? 'bg-emerald-100 text-emerald-800'
                        : selectedBatch.latest_risk_level === 'MEDIUM'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {selectedBatch.latest_risk_level === 'LOW' ? t.lowRisk : selectedBatch.latest_risk_level === 'MEDIUM' ? t.mediumRisk : t.highRisk}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {t.feed(selectedBatch.feed_type)} • {selectedBatch.storage_method} • {t('sealedDate', 'Sealed')} {selectedBatch.storage_start_date}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    <strong>{selectedBatch.farmer_name}</strong> ({selectedBatch.village})
                  </p>
                </div>

                {/* QR Code Container */}
                <div className="flex flex-col items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200 shrink-0">
                  {qrCodeDataUrl ? (
                    <img src={qrCodeDataUrl} alt="Batch QR" className="w-24 h-24" />
                  ) : (
                    <div className="w-24 h-24 flex items-center justify-center text-slate-400">
                      <QrCode className="w-8 h-8" />
                    </div>
                  )}
                  <span className="text-[9px] font-mono text-slate-500 mt-1">{t.scanQrBatch}</span>
                </div>
              </div>

              {/* Deterioration Trend Summary */}
              <div className="bg-emerald-50/70 border border-emerald-200 p-3.5 rounded-xl text-xs space-y-1">
                <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-700" />
                  {t.batchTrend}
                </span>
                <p className="text-slate-700">{selectedBatch.trend_summary}</p>
              </div>

              {/* Action Button: Retest this batch */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => onStartNewTestWithBatch(selectedBatch.batch_id)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.newTestWithBatch}</span>
                </button>
              </div>
            </div>

            {/* Test History Timeline for Selected Batch */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span>{t.testHistory} ({selectedBatch.tests.length})</span>
              </h3>

              <div className="space-y-3">
                {selectedBatch.tests.map((test, index) => (
                  <div
                    key={test.id}
                    onClick={() => onSelectTest(test)}
                    className="p-3 rounded-xl border border-slate-200 hover:border-emerald-400 bg-slate-50/50 hover:bg-white transition-all cursor-pointer flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-200 shrink-0">
                        {test.image_url && (
                          <img src={test.image_url} alt="" className="w-full h-full object-cover" crossOrigin="anonymous" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {new Date(test.timestamp).toLocaleDateString()} at {new Date(test.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                            test.risk_level === 'LOW' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : test.risk_level === 'MEDIUM' 
                              ? 'bg-amber-100 text-amber-800' 
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {test.risk_level === 'LOW' ? t.lowRisk : test.risk_level === 'MEDIUM' ? t.mediumRisk : t.highRisk}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {t.pH}: {test.sensors.pH ?? 'N/A'} • {t.temperature}: {test.sensors.temperature_c ?? 'N/A'}°C • {t.moisture}: {test.sensors.moisture_pct ?? 'N/A'}%
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex items-center gap-2">
                      <div className="text-sm font-extrabold text-slate-900">
                        {test.quality_score}<span className="text-[10px] text-slate-400 font-normal">/100</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
