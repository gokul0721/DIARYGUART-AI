/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Knowledge Center & RAG Guidelines View
 */

import React, { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  Tag, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle,
  FileCheck,
  FlaskConical,
  Lightbulb
} from 'lucide-react';
import { LanguageCode, KnowledgeArticle } from '../types';
import { useLanguage } from '../locales';
import { KNOWLEDGE_ARTICLES, searchKnowledgeBase } from '../services/knowledgeBase';

interface KnowledgeCenterViewProps {
  language?: LanguageCode;
}

export const KnowledgeCenterView: React.FC<KnowledgeCenterViewProps> = () => {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [expandedId, setExpandedId] = useState<string>(KNOWLEDGE_ARTICLES[0]?.id || '');

  const categories = [
    { key: 'ALL', label: t.categoryAll },
    { key: 'pH', label: t.categoryPh },
    { key: 'Temperature', label: t.categoryTemp },
    { key: 'Moisture', label: t.categoryMoisture },
    { key: 'Mold', label: t.categoryMold },
    { key: 'Storage', label: t.categoryStorage },
    { key: 'Animal feeding precautions', label: t.categoryAnimal }
  ];

  const filteredArticles = searchKnowledgeBase(
    searchQuery, 
    selectedCategory === 'ALL' ? undefined : selectedCategory
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-emerald-600" />
          <span>{t.knowledgeTitle}</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          {t.knowledgeSubtitle}
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchKnowledge}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedCategory === cat.key
                  ? 'bg-emerald-700 text-white font-bold shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Accordion List */}
      <div className="space-y-3">
        {filteredArticles.map((art) => {
          const isExpanded = expandedId === art.id;

          // Localized Title, Summary, and Tips
          const localized = (language === 'ta' || language === 'hi') ? art.language_translations?.[language as 'ta' | 'hi'] : null;
          const title = localized?.title || art.title;
          const summary = localized?.summary || art.summary;
          const tips = localized?.farmer_tips || art.farmer_tips;

          return (
            <div
              key={art.id}
              className={`rounded-2xl border transition-all ${
                isExpanded 
                  ? 'border-emerald-500 bg-white shadow-sm' 
                  : 'border-slate-200 bg-slate-50/50 hover:bg-white'
              }`}
            >
              <div
                onClick={() => setExpandedId(isExpanded ? '' : art.id)}
                className="p-4 sm:p-5 flex items-center justify-between cursor-pointer"
              >
                <div className="min-w-0 pr-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      {art.category}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                    {title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                    {summary}
                  </p>
                </div>

                <div className="text-slate-400 shrink-0">
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 sm:px-6 pb-5 pt-2 border-t border-slate-100 space-y-4 text-xs leading-relaxed">
                  {/* Detailed Description */}
                  <div className="text-slate-700 whitespace-pre-line leading-relaxed">
                    {art.content}
                  </div>

                  {/* Actionable Farmer Tips Card */}
                  {tips && tips.length > 0 && (
                    <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl text-emerald-950 font-medium space-y-2">
                      <span className="font-bold text-emerald-800 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                        <Lightbulb className="w-4 h-4 text-emerald-700" />
                        {t.farmerActionTips}
                      </span>
                      <ul className="space-y-1">
                        {tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-emerald-700 font-bold">•</span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Scientific Benchmarks */}
                  {art.scientific_benchmarks && (
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                      <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                        <FlaskConical className="w-4 h-4 text-slate-600" />
                        {t.scientificBenchmarks}
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700">
                        {Object.entries(art.scientific_benchmarks).map(([k, v], i) => (
                          <div key={i} className="bg-white p-2 rounded border border-slate-200 flex justify-between items-center">
                            <span className="font-medium text-slate-600">{k}:</span>
                            <span className="font-mono font-bold text-slate-900">{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
