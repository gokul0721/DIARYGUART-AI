/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Centralized Internationalization (i18n) Engine
 * Supporting 7 Official Indian Dairy Region Languages:
 * English (en), Tamil (ta), Hindi (hi), Kannada (kn),
 * Telugu (te), Malayalam (ml), Punjabi (pa).
 */

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { LanguageCode } from '../types';
import { en } from './en';
import { ta } from './ta';
import { hi } from './hi';
import { kn } from './kn';
import { te } from './te';
import { ml } from './ml';
import { pa } from './pa';

export type TranslationDictionary = typeof en;

export type TranslationFunction = {
  (key: string, fallback?: string): string;
  [key: string]: any;
} & TranslationDictionary & {
  status: (val?: string) => string;
  risk: (val?: string) => string;
  species: (val?: string) => string;
  feed: (val?: string) => string;
  format: (template: string, params: Record<string, string | number>) => string;
};

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  speechCode: string;
  region: string;
}

export const SUPPORTED_LANGUAGES: Record<LanguageCode, LanguageMeta> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    speechCode: 'en-IN',
    region: 'Pan-India & International'
  },
  ta: {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    speechCode: 'ta-IN',
    region: 'Tamil Nadu & Puducherry'
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    speechCode: 'hi-IN',
    region: 'North & Central India'
  },
  kn: {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    speechCode: 'kn-IN',
    region: 'Karnataka'
  },
  te: {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    speechCode: 'te-IN',
    region: 'Andhra Pradesh & Telangana'
  },
  ml: {
    code: 'ml',
    name: 'Malayalam',
    nativeName: 'മലയാളം',
    speechCode: 'ml-IN',
    region: 'Kerala'
  },
  pa: {
    code: 'pa',
    name: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    speechCode: 'pa-IN',
    region: 'Punjab & Haryana'
  }
};

const RAW_DICTIONARIES: Record<LanguageCode, any> = {
  en,
  ta,
  hi,
  kn,
  te,
  ml,
  pa
};

/**
 * Creates a safe fallback callable proxy for a language dictionary.
 * Supports:
 * - t('key')
 * - t('key', 'Default Fallback')
 * - t('dashboard.newFeedTest')
 * - t.animalHealthCheck
 * - t.status('Safe') / t.risk('LOW') / t.species('Cow')
 */
export function getSafeDictionary(lang: LanguageCode): TranslationFunction {
  const targetDict = RAW_DICTIONARIES[lang] || en;
  const englishDict = en as any;

  // Base translation resolver function
  const translateFn = function (key: string, fallback?: string): string {
    if (!key) return '';

    // Direct match in target
    if (targetDict[key] !== undefined && targetDict[key] !== '') {
      return targetDict[key];
    }

    // Dot notation alias, e.g. "dashboard.animalHealthCheck" -> "animalHealthCheck"
    const simpleKey = key.includes('.') ? key.split('.').pop()! : key;
    if (targetDict[simpleKey] !== undefined && targetDict[simpleKey] !== '') {
      return targetDict[simpleKey];
    }

    // CamelCase variation of dot notation
    const camel = key.replace(/\.([a-z])/g, (_, g) => g.toUpperCase());
    if (targetDict[camel] !== undefined && targetDict[camel] !== '') {
      return targetDict[camel];
    }

    // English fallback
    if (englishDict[key] !== undefined && englishDict[key] !== '') {
      return englishDict[key];
    }
    if (englishDict[simpleKey] !== undefined && englishDict[simpleKey] !== '') {
      return englishDict[simpleKey];
    }

    return fallback !== undefined ? fallback : key;
  };

  // Helper mappings
  const helpers = {
    status: (val?: string): string => {
      if (!val) return '';
      const v = String(val).toUpperCase().trim();
      if (v === 'SAFE') return translateFn('statusSafe');
      if (v === 'HEALTHY') return translateFn('statusHealthy');
      if (v === 'MONITOR') return translateFn('statusMonitor');
      if (v === 'ATTENTION_NEEDED' || v === 'ATTENTION NEEDED') return translateFn('statusAttentionNeeded');
      if (v === 'CRITICAL') return translateFn('statusCritical');
      if (v === 'WARNING') return translateFn('statusWarning');
      if (v === 'INFO') return translateFn('statusInfo');
      if (v === 'LAB_REQUIRED' || v === 'LAB REQUIRED') return translateFn('statusLabRequired');
      if (v === 'UNCERTAIN') return translateFn('statusUncertain');
      if (v === 'RESOLVED') return translateFn('statusResolved');
      return translateFn(val, val);
    },

    risk: (val?: string): string => {
      if (!val) return '';
      const v = String(val).toUpperCase().trim();
      if (v === 'LOW' || v === 'LOW RISK' || v === 'SAFE') return translateFn('lowRisk');
      if (v === 'MEDIUM' || v === 'MEDIUM RISK' || v === 'MODERATE') return translateFn('mediumRisk');
      if (v === 'HIGH' || v === 'HIGH RISK' || v === 'CRITICAL') return translateFn('highRisk');
      if (v === 'LAB' || v === 'LAB_REQUIRED') return translateFn('statusLabRequired');
      return translateFn(val, val);
    },

    species: (val?: string): string => {
      if (!val) return '';
      const v = String(val).toLowerCase().trim();
      if (v.includes('cow') || v.includes('cattle')) return translateFn('speciesCow');
      if (v.includes('buffalo')) return translateFn('speciesBuffalo');
      if (v.includes('calf') || v.includes('calves')) return translateFn('speciesCalf');
      return val;
    },

    feed: (val?: string): string => {
      if (!val) return '';
      const v = String(val).toLowerCase().trim();
      if (v.includes('maize')) return translateFn('maizeSilage', val);
      if (v.includes('sorghum')) return translateFn('sorghumSilage', val);
      if (v.includes('grass')) return translateFn('grassSilage', val);
      if (v.includes('hay')) return translateFn('hayDryForage', val);
      return val;
    },

    format: (template: string, params: Record<string, string | number>): string => {
      let result = template;
      for (const [k, v] of Object.entries(params)) {
        result = result.replace(new RegExp(`{${k}}`, 'g'), String(v));
      }
      return result;
    }
  };

  return new Proxy(translateFn as any, {
    get(target, prop: string) {
      if (prop in helpers) {
        return (helpers as any)[prop];
      }
      if (prop in targetDict && targetDict[prop] !== undefined && targetDict[prop] !== '') {
        return targetDict[prop];
      }
      if (prop in englishDict && englishDict[prop] !== undefined && englishDict[prop] !== '') {
        return englishDict[prop];
      }
      return translateFn(prop);
    }
  });
}

/**
 * Pre-compiled safe dictionary map for all 7 languages.
 */
export const TRANSLATIONS: Record<LanguageCode, TranslationFunction> = {
  en: getSafeDictionary('en'),
  ta: getSafeDictionary('ta'),
  hi: getSafeDictionary('hi'),
  kn: getSafeDictionary('kn'),
  te: getSafeDictionary('te'),
  ml: getSafeDictionary('ml'),
  pa: getSafeDictionary('pa')
};

// React Context for global reactive language switching
interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationFunction;
  meta: LanguageMeta;
  speak: (text: string) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('dairyguard_language') as LanguageCode;
      if (saved && saved in SUPPORTED_LANGUAGES) {
        return saved;
      }
    } catch {
      // localStorage may fail in restricted sandboxes
    }
    return 'en';
  });

  const setLanguage = (newLang: LanguageCode) => {
    if (newLang in SUPPORTED_LANGUAGES) {
      setLanguageState(newLang);
      try {
        localStorage.setItem('dairyguard_language', newLang);
        document.documentElement.lang = newLang;
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = useMemo(() => TRANSLATIONS[language], [language]);
  const meta = useMemo(() => SUPPORTED_LANGUAGES[language], [language]);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = meta.speechCode;
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  return React.createElement(
    LanguageContext.Provider,
    { value: { language, setLanguage, t, meta, speak } },
    children
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      language: 'en',
      setLanguage: () => {},
      t: TRANSLATIONS.en,
      meta: SUPPORTED_LANGUAGES.en,
      speak: () => {}
    };
  }
  return context;
};

export { en, ta, hi, kn, te, ml, pa };
