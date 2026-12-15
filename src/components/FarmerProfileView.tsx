/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Comprehensive Farmer Account & Farm Profile
 */

import React, { useState, useEffect } from 'react';
import { 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Building2, 
  Save, 
  CheckCircle2, 
  Download, 
  Trash2, 
  AlertCircle,
  HelpCircle,
  Lock,
  Layers,
  Sparkles,
  LogOut
} from 'lucide-react';
import { FarmerProfile, LanguageCode } from '../types';
import { useLanguage } from '../locales';

interface FarmerProfileViewProps {
  profile: FarmerProfile;
  onUpdateProfile: (updated: FarmerProfile) => Promise<void> | void;
  onLogout?: () => Promise<void> | void;
}

export const FarmerProfileView: React.FC<FarmerProfileViewProps> = ({
  profile,
  onUpdateProfile,
  onLogout
}) => {
  const { t, language, setLanguage } = useLanguage();
  const [formData, setFormData] = useState<FarmerProfile>({ ...profile });
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [privacyTab, setPrivacyTab] = useState<'profile' | 'privacy'>('profile');

  useEffect(() => {
    setFormData({ ...profile });
  }, [profile]);

  const handleChange = (field: keyof FarmerProfile, val: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: val
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError('');
    setSaveSuccess(false);
    setIsSaving(true);
    try {
      const total = Number(formData.cattle_count || 0) + Number(formData.buffalo_count || 0);
      const updated: FarmerProfile = {
        ...formData,
        farmer_id: profile.farmer_id,
        total_livestock: total,
        is_demo_account: false
      };
      await onUpdateProfile(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setSaveError(err?.message || t.errorSomethingWentWrong);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(profile, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `dairyguard_farm_profile_${profile.farmer_id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-700/60 border border-emerald-500/40 text-emerald-200 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
              <User className="w-3.5 h-3.5 text-emerald-300" />
              <span>{t.farmerAccountBadge}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {formData.farm_name || t.formFarmName}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/90">
              {t.authAuthenticatedUid}: <strong className="font-mono text-white">{formData.farmer_id}</strong>
              {[formData.village, formData.district].filter(Boolean).length > 0 && (
                <span> • {[formData.village, formData.district].filter(Boolean).join(', ')}</span>
              )}
            </p>
          </div>

          {/* Authenticated UID Badge & Logout */}
          <div className="shrink-0 bg-white/10 backdrop-blur border border-white/20 p-3 rounded-xl text-right space-y-1.5">
            <div className="flex items-center justify-end gap-2">
              <span className="bg-emerald-400 text-slate-900 text-[11px] font-extrabold px-2 py-0.5 rounded">
                {t.realAccount}
              </span>
              {onLogout && (
                <button
                  type="button"
                  onClick={() => onLogout()}
                  className="inline-flex items-center gap-1 text-xs bg-rose-500 hover:bg-rose-600 text-white font-bold px-2.5 py-1 rounded transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.authLogout}</span>
                </button>
              )}
            </div>
            {formData.email && (
              <span className="text-[11px] text-emerald-100 font-mono block">{formData.email}</span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-bold">
        <button
          onClick={() => setPrivacyTab('profile')}
          className={`pb-3 border-b-2 cursor-pointer transition-colors ${
            privacyTab === 'profile'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          {t.tabProfile}
        </button>
        <button
          onClick={() => setPrivacyTab('privacy')}
          className={`pb-3 border-b-2 cursor-pointer transition-colors ${
            privacyTab === 'privacy'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          {t.tabPrivacy}
        </button>
      </div>

      {privacyTab === 'profile' ? (
        <form onSubmit={handleSave} className="space-y-6">
          {saveError && (
            <div className="bg-rose-50 border border-rose-300 text-rose-900 p-3.5 rounded-xl flex items-center gap-2 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {saveSuccess && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3.5 rounded-xl flex items-center gap-2 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{t.profileSavedSuccess}</span>
            </div>
          )}

          {/* Section 1: Farmer Personal Details */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-600" />
              {t.tabProfile}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.formFarmerName}
                </label>
                <input
                  type="text"
                  value={formData.farmer_name}
                  onChange={(e) => handleChange('farmer_name', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.formPhone}
                </label>
                <input
                  type="text"
                  value={formData.mobile_number}
                  onChange={(e) => handleChange('mobile_number', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.formEmail}
                </label>
                <input
                  type="email"
                  value={formData.email || ''}
                  readOnly
                  className="w-full bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.formVillage}
                </label>
                <input
                  type="text"
                  value={formData.village}
                  onChange={(e) => handleChange('village', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.formDistrict}
                </label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => handleChange('district', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.formState}
                </label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => handleChange('state', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Farm & Livestock Details */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-600" />
              {t.farmDetailsTitle}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.formFarmName}
                </label>
                <input
                  type="text"
                  value={formData.farm_name}
                  onChange={(e) => handleChange('farm_name', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.formCattleCount}
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.cattle_count}
                  onChange={(e) => handleChange('cattle_count', Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.formBuffaloCount}
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.buffalo_count}
                  onChange={(e) => handleChange('buffalo_count', Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('dairyType', 'Dairy Herd Type / Breeds')}
                </label>
                <input
                  type="text"
                  value={formData.dairy_type}
                  onChange={(e) => handleChange('dairy_type', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  placeholder="e.g. Jersey Cross, HF Cross, Murrah"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('farmLandAcres', 'Fodder Cultivation Land (Acres)')}
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.farm_size_acres || 0}
                  onChange={(e) => handleChange('farm_size_acres', Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.formCooperative}
                </label>
                <input
                  type="text"
                  value={formData.cooperative || ''}
                  onChange={(e) => handleChange('cooperative', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  placeholder="e.g. Aavin, Amul, Nandini, Milma"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('emergencyVetContact', 'Emergency Veterinary Contact / Local Dispensary')}
              </label>
              <input
                type="text"
                value={formData.emergency_contact || ''}
                onChange={(e) => handleChange('emergency_contact', e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                placeholder="e.g. +91 94432 10987"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold px-6 py-2.5 rounded-xl shadow-sm transition-colors text-xs flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {t.saveProfileBtn}
            </button>
          </div>
        </form>
      ) : (
        /* Section 3: Privacy, Security & Data Ownership */
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-700">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {t.tabPrivacy}
              </h3>
              <p className="text-xs text-slate-500">
                {t.rapidScreeningNotice}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 flex flex-wrap items-center justify-between gap-4">
            <button
              onClick={handleExportData}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              {t.exportDataBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
