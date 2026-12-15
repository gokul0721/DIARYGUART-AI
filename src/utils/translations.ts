/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Multilingual UI Bridge
 * Re-exports the centralized i18n engine for backward compatibility.
 */

export { 
  TRANSLATIONS, 
  SUPPORTED_LANGUAGES, 
  LanguageProvider, 
  useLanguage, 
  getSafeDictionary 
} from '../locales';
export type { TranslationDictionary, LanguageMeta } from '../locales';
