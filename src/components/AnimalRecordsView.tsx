/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Animal Profiles & Observation History
 */

import React, { useState } from 'react';
import { 
  QrCode, 
  Plus, 
  Activity, 
  Droplets, 
  ChevronRight, 
  Calendar, 
  TrendingUp, 
  HeartPulse, 
  Info,
  CheckCircle2,
  AlertTriangle,
  Stethoscope,
  Wheat,
  X
} from 'lucide-react';
import { AnimalProfile, AnimalObservation, DungObservation, QualityAssessment } from '../types';
import { useLanguage } from '../locales';

interface AnimalRecordsViewProps {
  animals: AnimalProfile[];
  animalObservations: AnimalObservation[];
  dungObservations: DungObservation[];
  feedAssessments: QualityAssessment[];
  onAddAnimal: (animal: Partial<AnimalProfile>) => void;
  onSelectAnimalForHealthCheck: (animalId: string) => void;
  onSelectAnimalForDungCheck: (animalId: string) => void;
}

export const AnimalRecordsView: React.FC<AnimalRecordsViewProps> = ({
  animals,
  animalObservations,
  dungObservations,
  feedAssessments,
  onAddAnimal,
  onSelectAnimalForHealthCheck,
  onSelectAnimalForDungCheck
}) => {
  const { t } = useLanguage();
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(animals[0]?.animal_id || 'COW-001');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New animal form state
  const [newAnimal, setNewAnimal] = useState({
    animal_id: '',
    animal_name: '',
    species: 'Cow' as 'Cow' | 'Buffalo' | 'Calf',
    breed: 'Jersey Cross',
    age_years: 3,
    sex: 'Female' as const,
    lactation_stage: '1st Lactation',
    milk_yield_liters_per_day: 14,
    health_notes: 'Newly enrolled animal'
  });

  const selectedAnimal = animals.find(a => a.animal_id === selectedAnimalId) || animals[0];

  const filteredObservations = animalObservations.filter(
    o => o.animal_id.toLowerCase() === (selectedAnimal?.animal_id || '').toLowerCase()
  );

  const filteredDung = dungObservations.filter(
    d => d.animal_id?.toLowerCase() === (selectedAnimal?.animal_id || '').toLowerCase()
  );

  const handleCreateAnimal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnimal.animal_id || !newAnimal.animal_name) return;
    onAddAnimal({
      ...newAnimal,
      last_observation_date: new Date().toISOString().split('T')[0],
      health_status: 'HEALTHY',
      qr_code_data: `DAIRYGUARD:ANIMAL:${newAnimal.animal_id}:${newAnimal.animal_name}`,
      milk_history: [
        { date: new Date().toISOString().split('T')[0], yield_liters: newAnimal.milk_yield_liters_per_day }
      ]
    });
    setSelectedAnimalId(newAnimal.animal_id);
    setIsAddModalOpen(false);
  };

  const getStatusBadge = (status: AnimalProfile['health_status']) => {
    switch (status) {
      case 'HEALTHY':
        return <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">{t.statusHealthy}</span>;
      case 'MONITOR':
        return <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded-full border border-amber-200">{t.statusMonitor}</span>;
      case 'ATTENTION_NEEDED':
        return <span className="bg-rose-100 text-rose-800 text-[11px] font-bold px-2 py-0.5 rounded-full border border-rose-200">{t.statusAttentionNeeded}</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {t.animalRecordsTitle}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {t.animalRecordsDesc}
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          {t.enrollNewAnimal}
        </button>
      </div>

      {/* Main Grid: Animals List on Left, Selected Animal Record on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Animal Selection Cards */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 uppercase tracking-wide px-1">
            <span>{t.herdLivestock} ({animals.length})</span>
          </div>

          <div className="space-y-2.5">
            {animals.map((animal) => {
              const isSelected = animal.animal_id === selectedAnimal?.animal_id;
              return (
                <div
                  key={animal.animal_id}
                  onClick={() => setSelectedAnimalId(animal.animal_id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50/80 border-emerald-500 ring-2 ring-emerald-200 shadow-2xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-slate-900 text-sm">
                          {animal.animal_name}
                        </h4>
                        <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                          {animal.animal_id}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t.species(animal.species)} • {animal.breed}
                      </p>
                    </div>

                    <div className="text-right">
                      {getStatusBadge(animal.health_status)}
                      <span className="block text-[11px] text-slate-500 font-semibold mt-1">
                        {animal.milk_yield_liters_per_day} {t.litersPerDayUnit}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Detailed Animal Dossier */}
        <div className="lg:col-span-8 space-y-6">
          {selectedAnimal && (
            <div className="space-y-6">
              {/* Profile Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-4">
                    {selectedAnimal.image_url ? (
                      <img 
                        src={selectedAnimal.image_url} 
                        alt={selectedAnimal.animal_name}
                        className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                        crossOrigin="anonymous"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-xl shrink-0">
                        {selectedAnimal.animal_name[0]}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-black text-slate-900">
                          {selectedAnimal.animal_name}
                        </h2>
                        {getStatusBadge(selectedAnimal.health_status)}
                      </div>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">
                        {selectedAnimal.animal_id} • {t.species(selectedAnimal.species)} ({selectedAnimal.breed})
                      </p>
                    </div>
                  </div>

                  {/* Fast Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => onSelectAnimalForHealthCheck(selectedAnimal.animal_id)}
                      className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Stethoscope className="w-3.5 h-3.5" />
                      {t.healthScreening}
                    </button>
                    <button
                      onClick={() => onSelectAnimalForDungCheck(selectedAnimal.animal_id)}
                      className="text-xs bg-teal-600 hover:bg-teal-700 text-white font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Droplets className="w-3.5 h-3.5" />
                      {t.dungCheck}
                    </button>
                  </div>
                </div>

                {/* Key Animal Parameters */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.ageLabel}</span>
                    <strong className="text-sm font-extrabold text-slate-900 mt-0.5 block">{selectedAnimal.age_years} {t.yearsUnit}</strong>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.lactationStage}</span>
                    <strong className="text-sm font-extrabold text-slate-900 mt-0.5 block truncate">{selectedAnimal.lactation_stage}</strong>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">{t.milkYieldDaily}</span>
                    <strong className="text-sm font-extrabold text-slate-900 mt-0.5 block">{selectedAnimal.milk_yield_liters_per_day} {t.litersPerDayUnit}</strong>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">{t('lastObservation', 'Last Screened')}</span>
                    <strong className="text-sm font-extrabold text-slate-900 mt-0.5 block">{selectedAnimal.last_observation_date || 'N/A'}</strong>
                  </div>
                </div>

                {/* QR Code Tag info */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <QrCode className="w-5 h-5 text-slate-700 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-800 block">{t('livestockQrTag', 'Livestock Ear Tag QR Code')}</span>
                      <span className="font-mono text-[11px] text-slate-500">{selectedAnimal.qr_code_data}</span>
                    </div>
                  </div>
                  <span className="text-[10px] bg-white border border-slate-200 font-bold px-2 py-1 rounded text-slate-600">
                    {t('rfidVisualTag', 'RFID / Visual Tag')}
                  </span>
                </div>
              </div>

              {/* Milk History Trend */}
              {selectedAnimal.milk_history && selectedAnimal.milk_history.length > 0 && (
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      <span>{t.milkProductionLivestockTitle}</span>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">{t.litersPerDay}</span>
                  </div>

                  <div className="grid grid-cols-5 gap-2 pt-2">
                    {selectedAnimal.milk_history.map((record, i) => (
                      <div key={i} className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
                        <span className="text-[10px] text-slate-400 block font-mono">
                          {record.date.slice(5)}
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 block mt-0.5">
                          {record.yield_liters} L
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Observation Timeline (Health & Dung) */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                  {t('observationHistory', 'Observation History')} ({filteredObservations.length + filteredDung.length})
                </h3>

                {filteredObservations.length === 0 && filteredDung.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    {t('noObservationsYet', 'No physical or manure observations logged for this animal yet.')}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {/* Health checks */}
                    {filteredObservations.map((obs) => (
                      <div key={obs.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 font-bold text-slate-900">
                            <HeartPulse className="w-4 h-4 text-emerald-600" />
                            <span>{t.animalHealthCheck}</span>
                          </div>
                          <span className="text-slate-400 text-[11px] font-mono">
                            {new Date(obs.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-4 text-slate-600">
                          <span>{t.bcsScore}: <strong className="text-slate-900">{obs.visible_features.body_condition_score}</strong></span>
                          <span>{t.mobilityPosture}: <strong className="text-slate-900 capitalize">{obs.visible_features.posture}</strong></span>
                          <span>{t.coatCondition}: <strong className="text-slate-900 capitalize">{obs.visible_features.coat_and_skin}</strong></span>
                        </div>
                      </div>
                    ))}

                    {/* Dung checks */}
                    {filteredDung.map((dung) => (
                      <div key={dung.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 font-bold text-slate-900">
                            <Droplets className="w-4 h-4 text-teal-600" />
                            <span>{t.dungAnalysis}</span>
                          </div>
                          <span className="text-slate-400 text-[11px] font-mono">
                            {new Date(dung.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-4 text-slate-600">
                          <span>{t.consistencyScore}: <strong className="text-slate-900">{dung.consistency_score} / 5</strong></span>
                          <span>{t.textureLabel}: <strong className="text-slate-900">{dung.consistency_label}</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Livestock Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                {t.newLivestockModalTitle}
              </h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAnimal} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{t('livestockTagId', 'Livestock Tag ID')}</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. COW-003"
                    value={newAnimal.animal_id}
                    onChange={(e) => setNewAnimal({ ...newAnimal, animal_id: e.target.value.toUpperCase() })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">{t('animalNameIdentifier', 'Name / Identifier')}</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ganga"
                    value={newAnimal.animal_name}
                    onChange={(e) => setNewAnimal({ ...newAnimal, animal_name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{t('colBreed', 'Species')}</label>
                  <select
                    value={newAnimal.species}
                    onChange={(e) => setNewAnimal({ ...newAnimal, species: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  >
                    <option value="Cow">{t.speciesCow}</option>
                    <option value="Buffalo">{t.speciesBuffalo}</option>
                    <option value="Calf">{t.speciesCalf}</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">{t.breedLabel}</label>
                  <input
                    type="text"
                    value={newAnimal.breed}
                    onChange={(e) => setNewAnimal({ ...newAnimal, breed: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{t.ageLabel} ({t.yearsUnit})</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newAnimal.age_years}
                    onChange={(e) => setNewAnimal({ ...newAnimal, age_years: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">{t.milkYieldDaily}</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newAnimal.milk_yield_liters_per_day}
                    onChange={(e) => setNewAnimal({ ...newAnimal, milk_yield_liters_per_day: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  {t.saveLivestockBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
