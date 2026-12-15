/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Welcome, Farmer Registration, Login & Password Reset Portal
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Leaf,
  UserPlus,
  LogIn,
  Mail,
  Lock,
  User,
  Phone,
  MapPin,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  ChevronDown,
  Check,
  KeyRound
} from 'lucide-react';
import { LanguageCode, FarmerProfile } from '../types';
import { useLanguage } from '../locales';
import {
  registerFarmerWithEmail,
  loginFarmerWithEmail,
  sendFarmerPasswordReset,
  mapFirebaseAuthErrorToKey
} from '../firebase';
import {
  buildDefaultFarmerProfileFromUser,
  saveFarmerProfileToFirestore
} from '../services/farmerAuthService';

type AuthMode = 'welcome' | 'register' | 'login' | 'reset';

interface AuthPortalViewProps {
  initialMode?: AuthMode;
  onProfileReady?: (profile: FarmerProfile) => void;
}

export const AuthPortalView: React.FC<AuthPortalViewProps> = ({
  initialMode = 'welcome',
  onProfileReady
}) => {
  const { language, setLanguage, t, meta } = useLanguage();
  const [mode, setMode] = useState<AuthMode>(initialMode);

  // Language dropdown state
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

  // Registration form fields
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('');

  // Login form fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Reset form field
  const [resetEmail, setResetEmail] = useState('');

  // UI feedback states
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const switchMode = (nextMode: AuthMode) => {
    setErrorMsg('');
    setSuccessMsg('');
    setMode(nextMode);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanName = fullName.trim();
    const cleanEmail = regEmail.trim();
    if (!cleanName || !cleanEmail || !regPassword || !confirmPassword) {
      setErrorMsg(t.authErrorRequiredFields);
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg(t.authErrorPasswordLength);
      return;
    }
    if (regPassword !== confirmPassword) {
      setErrorMsg(t.authErrorPasswordMismatch);
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await registerFarmerWithEmail({
        fullName: cleanName,
        email: cleanEmail,
        password: regPassword
      });

      const initialProfile = buildDefaultFarmerProfileFromUser(user, language, {
        farmer_name: cleanName,
        email: cleanEmail,
        mobile_number: phone.trim(),
        village: village.trim()
      });

      const savedProfile = await saveFarmerProfileToFirestore(
        user.uid,
        initialProfile,
        language
      );

      if (onProfileReady) {
        onProfileReady(savedProfile);
      }
    } catch (error) {
      const errKey = mapFirebaseAuthErrorToKey(error);
      setErrorMsg(t[errKey] || t.authErrorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = loginEmail.trim();
    if (!cleanEmail || !loginPassword) {
      setErrorMsg(t.authErrorRequiredFields);
      return;
    }

    setIsSubmitting(true);
    try {
      await loginFarmerWithEmail(cleanEmail, loginPassword);
    } catch (error) {
      const errKey = mapFirebaseAuthErrorToKey(error);
      setErrorMsg(t[errKey] || t.authErrorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = resetEmail.trim();
    if (!cleanEmail) {
      setErrorMsg(t.authErrorInvalidEmail);
      return;
    }

    setIsSubmitting(true);
    try {
      await sendFarmerPasswordReset(cleanEmail);
      setSuccessMsg(t.authResetSuccess);
    } catch (error) {
      const errKey = mapFirebaseAuthErrorToKey(error);
      setErrorMsg(t[errKey] || t.authErrorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/80 text-slate-900 font-sans flex flex-col">
      {/* Top Announcement & Language Header */}
      <header className="bg-white/95 backdrop-blur border-b border-emerald-100 shadow-2xs">
        <div className="bg-emerald-900 text-emerald-100 px-4 py-1.5 text-[11px] flex flex-wrap items-center justify-between gap-2 border-b border-emerald-800">
          <span className="font-semibold">{t.sihBannerTitle}</span>
          <span className="text-emerald-300 hidden md:inline">{t.sihBannerNotice}</span>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 select-none">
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

          {/* 7-Language Switcher */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-800 transition-colors shadow-2xs cursor-pointer"
              title="Select Language"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-800">{meta.nativeName}</span>
              <ChevronDown className="w-3 h-3 text-slate-500 ml-0.5" />
            </button>

            {langDropdownOpen && (
              <div className="absolute right-0 mt-1 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50">
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  Language / மொழி / भाषा
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                  {languageList.map((item) => {
                    const isSelected = language === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          setLanguage(item.code);
                          setLangDropdownOpen(false);
                        }}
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
        </div>
      </header>

      {/* Main Centered Auth Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
          {/* Top Emerald Gradient Header */}
          <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-6">
            <div className="inline-flex items-center gap-2 bg-emerald-700/60 border border-emerald-500/40 text-emerald-200 px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>{t.farmerHubBadge}</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight">
              {mode === 'welcome' && t.authWelcomeTitle}
              {mode === 'register' && t.authCreateAccountTitle}
              {mode === 'login' && t.authLoginTitle}
              {mode === 'reset' && t.authResetTitle}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              {mode === 'welcome' && t.authWelcomeSubtitle}
              {mode === 'register' && t.authCreateAccountSubtitle}
              {mode === 'login' && t.authLoginSubtitle}
              {mode === 'reset' && t.authResetSubtitle}
            </p>
          </div>

          <div className="p-6 space-y-5">
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* 1. WELCOME SCREEN */}
            {mode === 'welcome' && (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="w-full flex items-center justify-between p-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 text-left">
                    <div className="p-2.5 rounded-lg bg-emerald-500/40">
                      <UserPlus className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold">{t.authCreateFarmerAccount}</div>
                      <div className="text-[11px] text-emerald-100">{t.authCreateAccountSubtitle}</div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="w-full flex items-center justify-between p-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 text-left">
                    <div className="p-2.5 rounded-lg bg-slate-800">
                      <LogIn className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold">{t.authExistingFarmerLogin}</div>
                      <div className="text-[11px] text-slate-300">{t.authLoginSubtitle}</div>
                    </div>
                  </div>
                </button>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{t.authSecurityNote}</span>
                </div>
              </div>
            )}

            {/* 2. REGISTRATION FORM */}
            {mode === 'register' && (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.authFullNameLabel} *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.authFullNamePlaceholder}
                      required
                      maxLength={120}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.authEmailLabel} *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder={t.authEmailPlaceholder}
                      required
                      maxLength={200}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.authPasswordLabel} *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder={t.authPasswordPlaceholder}
                        required
                        minLength={6}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-9 py-2 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                        tabIndex={-1}
                      >
                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.authConfirmPasswordLabel} *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={t.authConfirmPasswordPlaceholder}
                        required
                        minLength={6}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-9 py-2 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.authPhoneOptionalLabel}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t.authPhonePlaceholder}
                        maxLength={32}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t.authVillageOptionalLabel}
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        placeholder={t.authVillagePlaceholder}
                        maxLength={120}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-xs py-3 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{isSubmitting ? t.authCreatingAccount : t.authRegisterButton}</span>
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                  <button
                    type="button"
                    onClick={() => switchMode('welcome')}
                    className="text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{t.authBackToWelcome}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-emerald-700 hover:text-emerald-800 font-bold cursor-pointer"
                  >
                    {t.authSwitchToLogin}
                  </button>
                </div>
              </form>
            )}

            {/* 3. LOGIN FORM */}
            {mode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.authEmailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder={t.authEmailPlaceholder}
                      required
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      {t.authPasswordLabel}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setResetEmail(loginEmail);
                        switchMode('reset');
                      }}
                      className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                    >
                      {t.authForgotPasswordLink}
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder={t.authPasswordPlaceholder}
                      required
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-9 py-2 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      tabIndex={-1}
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-xs py-3 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isSubmitting ? t.authLoggingIn : t.authLoginButton}</span>
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                  <button
                    type="button"
                    onClick={() => switchMode('welcome')}
                    className="text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{t.authBackToWelcome}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="text-emerald-700 hover:text-emerald-800 font-bold cursor-pointer"
                  >
                    {t.authSwitchToRegister}
                  </button>
                </div>
              </form>
            )}

            {/* 4. PASSWORD RESET FORM */}
            {mode === 'reset' && (
              <form onSubmit={handleResetSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.authEmailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder={t.authEmailPlaceholder}
                      required
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-extrabold text-xs py-3 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-emerald-400" />
                  <span>{isSubmitting ? t.authSendingReset : t.authSendResetButton}</span>
                </button>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{t.authBackToLogin}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-4 border-t border-slate-800 text-xs">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <span className="font-semibold text-slate-200">{t.footerSystemName}</span>
          <span className="text-[11px]">{t.footerDisclaimer}</span>
        </div>
      </footer>
    </div>
  );
};
