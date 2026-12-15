/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Modern Multimodal Navigation Bar
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Leaf, 
  Activity, 
  Wheat, 
  Stethoscope, 
  Droplets, 
  Layers, 
  Bot, 
  QrCode, 
  Bell, 
  FileText, 
  BarChart3,
  User,
  Building2, 
  Wifi, 
  WifiOff, 
  Globe, 
  Menu, 
  X,
  RefreshCw,
  Check,
  ChevronDown,
  Cpu,
  LogOut
} from 'lucide-react';
import { LanguageCode } from '../types';
import { useLanguage } from '../locales';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  language?: LanguageCode;
  setLanguage?: (lang: LanguageCode) => void;
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;
  offlineQueuedCount: number;
  onSyncOfflineData: () => void;
  alertsCount: number;
  authenticatedEmail?: string | null;
  authenticatedName?: string | null;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  language: propLang,
  setLanguage: propSetLang,
  isOnline,
  setIsOnline,
  offlineQueuedCount,
  onSyncOfflineData,
  alertsCount,
  authenticatedEmail,
  authenticatedName,
  onLogout
}) => {
  const { language: ctxLang, setLanguage: ctxSetLang, t, meta } = useLanguage();
  const activeLang = propLang || ctxLang;
  const handleLanguageChange = (code: LanguageCode) => {
    ctxSetLang(code);
    if (propSetLang) {
      propSetLang(code);
    }
    setLangDropdownOpen(false);
  };

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const languageList: { code: LanguageCode; nativeLabel: string; englishLabel: string }[] = [
    { code: 'en', nativeLabel: 'English', englishLabel: 'English' },
    { code: 'ta', nativeLabel: 'தமிழ்', englishLabel: 'Tamil' },
    { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi' },
    { code: 'kn', nativeLabel: 'ಕನ್ನಡ', englishLabel: 'Kannada' },
    { code: 'te', nativeLabel: 'తెలుగు', englishLabel: 'Telugu' },
    { code: 'ml', nativeLabel: 'മലയാളം', englishLabel: 'Malayalam' },
    { code: 'pa', nativeLabel: 'ਪੰਜਾਬੀ', englishLabel: 'Punjabi' }
  ];

  // Restructured Primary Navigation with full i18n
  const primaryNavItems = [
    { id: 'dashboard', label: t.navDashboard, icon: Activity },
    { id: 'new-test', label: t.navFeedTesting, icon: Wheat, highlight: true },
    { id: 'animal-health', label: t.navAnimalHealth, icon: Stethoscope },
    { id: 'dung-analysis', label: t.navDungAnalysis, icon: Droplets },
    { id: 'multimodal-advisory', label: t.navMultimodal, icon: Layers },
    { id: 'animal-records', label: t.navRecords, icon: QrCode },
    { id: 'farm-insights', label: t.navInsights, icon: BarChart3 },
    { id: 'iot-sensors', label: t.iotSensorMonitoring, icon: Cpu },
    { id: 'alerts', label: t.navAlerts, icon: Bell, badge: alertsCount },
    { id: 'agent', label: t.navAgent, icon: Bot },
    { id: 'reports', label: t.navReports, icon: FileText },
    { id: 'farmer-profile', label: t.navProfile, icon: User }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-emerald-100 shadow-xs">
      {/* Top Announcement Banner */}
      <div className="bg-emerald-900 text-emerald-100 px-4 py-1 text-[11px] flex flex-wrap items-center justify-between gap-2 border-b border-emerald-800">
        <div className="flex items-center gap-2 font-medium">
          <span className="font-semibold">{t.sihBannerTitle}</span>
        </div>
        <div className="text-[11px] text-emerald-300 hidden md:flex items-center gap-3">
          <span>{t.sihBannerNotice}</span>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div 
            className="flex items-center gap-3 cursor-pointer select-none"
            onClick={() => setCurrentTab('dashboard')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-sm shadow-emerald-200">
              <Leaf className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-slate-900 tracking-tight">
                  DAIRY<span className="text-emerald-600">GUARD</span>
                </span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-emerald-200">
                  {t.aiAgentBadge}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium hidden sm:block">
                {t.multimodalSystemDesc}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1">
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs'
                      : item.highlight
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-600' : ''}`} />
                  <span>{item.label}</span>
                  {item.badge && item.badge > 0 ? (
                    <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center font-bold">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Controls: Language, Online/Offline, Mobile Toggle */}
          <div className="flex items-center gap-2">
            {/* 7-Language Switcher */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 transition-colors shadow-2xs cursor-pointer"
                title="Select Language / भाषा चुनें / மொழியைத் தேர்ந்தெடுக்கவும்"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-800">{meta.nativeName}</span>
                <ChevronDown className="w-3 h-3 text-slate-500 ml-0.5" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-1 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                    Language / மொழி / भाषा
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                    {languageList.map((item) => {
                      const isSelected = activeLang === item.code;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => handleLanguageChange(item.code)}
                          className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-50/80 text-emerald-800 font-bold'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold">{item.nativeLabel}</span>
                            <span className="text-[10px] text-slate-400">{item.englishLabel}</span>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Online / Offline Sync indicator */}
            <button
              onClick={() => {
                if (!isOnline && offlineQueuedCount > 0) {
                  onSyncOfflineData();
                } else {
                  setIsOnline(!isOnline);
                }
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                isOnline
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-300'
              }`}
            >
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">{t.online}</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                  <span className="hidden sm:inline">{t.offline} ({offlineQueuedCount})</span>
                </>
              )}
            </button>

            {/* Authenticated Farmer Logout */}
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title={authenticatedEmail || t.authLogout}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-xs font-bold text-slate-700 transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.authLogout}</span>
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-1">
          {primaryNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-emerald-600" />
                  <span>{item.label}</span>
                </div>
                {item.badge && item.badge > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
          {onLogout && (
            <div className="pt-2 mt-2 border-t border-slate-200 flex items-center justify-between gap-2 px-2">
              <div className="text-[11px] text-slate-600 truncate">
                <span className="font-bold text-slate-900 block truncate">{authenticatedName || t.farmerLabel}</span>
                {authenticatedEmail && <span className="font-mono">{authenticatedEmail}</span>}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.authLogout}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
