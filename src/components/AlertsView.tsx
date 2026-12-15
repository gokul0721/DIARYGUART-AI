/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Alerts & Early Warning Management System
 */

import React, { useState } from 'react';
import { 
  Bell, 
  AlertTriangle, 
  XCircle, 
  Info, 
  CheckCircle2, 
  ShieldAlert, 
  ArrowRight,
  Filter,
  FileText,
  Check,
  Stethoscope,
  Wheat,
  Droplets,
  Layers
} from 'lucide-react';
import { DairyAlert, AlertCategory, LanguageCode } from '../types';
import { useLanguage } from '../locales';

interface AlertsViewProps {
  alerts: DairyAlert[];
  onSelectBatchId?: (batchId: string) => void;
  onGenerateReport?: (alert: DairyAlert) => void;
  onResolveAlert?: (alertId: string) => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({ 
  alerts, 
  onSelectBatchId,
  onGenerateReport,
  onResolveAlert
}) => {
  const { t } = useLanguage();
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [resolvedIds, setResolvedIds] = useState<Set<string>>(new Set());

  const categories: { key: string; label: string }[] = [
    { key: 'ALL', label: t.catAll },
    { key: 'Immediate Danger', label: t.catImmediateDanger },
    { key: 'Action Recommended', label: t.catActionRecommended },
    { key: 'Monitor Closely', label: t.catMonitorClosely },
    { key: 'Professional Consultation Recommended', label: t.catProfessionalConsultation }
  ];

  const handleResolve = (id: string) => {
    setResolvedIds(prev => new Set(prev).add(id));
    if (onResolveAlert) onResolveAlert(id);
  };

  const filteredAlerts = alerts.filter(a => {
    if (filterCategory === 'ALL') return true;
    return a.category === filterCategory;
  });

  const getSourceIcon = (alert: DairyAlert) => {
    if (alert.animal_id) return <Stethoscope className="w-3.5 h-3.5 text-teal-600" />;
    if (alert.batch_id?.includes('HERD') || alert.batch_id?.includes('DUNG')) return <Droplets className="w-3.5 h-3.5 text-blue-600" />;
    return <Wheat className="w-3.5 h-3.5 text-amber-600" />;
  };

  const getSourceLabel = (alert: DairyAlert) => {
    if (alert.animal_id) return `${t.sourceAnimal} (${alert.animal_id})`;
    if (alert.batch_id?.includes('HERD') || alert.batch_id?.includes('DUNG')) return t.sourceManure;
    return `${t.sourceFeedBatch} (${alert.batch_id})`;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-amber-600" />
            <span>{t.earlyWarningTitle}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.earlyWarningDesc}
          </p>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200 text-xs font-semibold">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setFilterCategory(cat.key)}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              filterCategory === cat.key 
                ? 'bg-white text-slate-900 shadow-2xs font-extrabold' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Alerts Stream List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center text-slate-500 space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="font-extrabold text-slate-800 text-sm">{t.noAlerts}</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {t.safeForFeeding}
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const isResolved = resolvedIds.has(alert.id);
            const isCritical = alert.severity === 'CRITICAL' || alert.category === 'Immediate Danger';
            const isWarning = alert.severity === 'WARNING' || alert.category === 'Action Recommended';

            return (
              <div
                key={alert.id}
                className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                  isResolved
                    ? 'bg-slate-50 border-slate-200 opacity-60'
                    : isCritical 
                    ? 'bg-rose-50/70 border-rose-200 shadow-2xs' 
                    : isWarning 
                    ? 'bg-amber-50/70 border-amber-200 shadow-2xs' 
                    : 'bg-blue-50/70 border-blue-200 shadow-2xs'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isResolved
                        ? 'bg-slate-400 text-white'
                        : isCritical 
                        ? 'bg-rose-600 text-white' 
                        : isWarning 
                        ? 'bg-amber-600 text-white' 
                        : 'bg-blue-600 text-white'
                    }`}>
                      {isCritical ? <XCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Severity & Category Badge */}
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${
                          isCritical ? 'bg-rose-200 text-rose-900' : isWarning ? 'bg-amber-200 text-amber-900' : 'bg-blue-200 text-blue-900'
                        }`}>
                          {t.status(alert.category || alert.severity)}
                        </span>

                        {/* Source Tag */}
                        <span className="flex items-center gap-1 text-[11px] bg-white border border-slate-200 text-slate-700 px-2 py-0.5 rounded font-medium">
                          {getSourceIcon(alert)}
                          <span>{getSourceLabel(alert)}</span>
                        </span>

                        <span className="text-xs font-mono text-slate-400">
                          {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <h4 className="font-bold text-sm text-slate-900">
                        {alert.title}
                      </h4>

                      <p className="text-xs text-slate-700 leading-relaxed">
                        {alert.message}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center gap-2 pt-1">
                        <div className="bg-white px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-emerald-800 shadow-2xs">
                          <strong>{t.actionRequired}</strong> {alert.recommended_action}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0 pt-2 sm:pt-0">
                    {!isResolved ? (
                      <button
                        onClick={() => handleResolve(alert.id)}
                        className="text-xs font-bold bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{t.btnResolve}</span>
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {t.statusResolved}
                      </span>
                    )}

                    {onGenerateReport && (
                      <button
                        onClick={() => onGenerateReport(alert)}
                        className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{t.btnGenerateReport}</span>
                      </button>
                    )}

                    {onSelectBatchId && alert.batch_id && (
                      <button
                        onClick={() => onSelectBatchId(alert.batch_id!)}
                        className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                      >
                        <span>{t.btnViewBatch}</span> <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
