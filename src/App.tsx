/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Main Application Component (SIH26111)
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DemoCaseBar } from './components/DemoCaseBar';
import { FarmerDashboard } from './components/FarmerDashboard';
import { NewFeedTestWizard } from './components/NewFeedTestWizard';
import { VisionScanView } from './components/VisionScanView';
import { SensorInputView } from './components/SensorInputView';
import { AgentChatView } from './components/AgentChatView';
import { BatchHistoryView } from './components/BatchHistoryView';
import { AlertsView } from './components/AlertsView';
import { KnowledgeCenterView } from './components/KnowledgeCenterView';
import { FarmerReportView } from './components/FarmerReportView';
import { CooperativeDashboard } from './components/CooperativeDashboard';
import { AnimalHealthCheckView } from './components/AnimalHealthCheckView';
import { DungAnalysisView } from './components/DungAnalysisView';
import { FarmerProfileView } from './components/FarmerProfileView';
import { AnimalRecordsView } from './components/AnimalRecordsView';
import { FarmInsightsView } from './components/FarmInsightsView';
import { MultimodalAdvisoryView } from './components/MultimodalAdvisoryView';
import { IoTSensorMonitoringView } from './components/IoTSensorMonitoringView';
import { FirestoreErrorBoundary } from './components/FirestoreErrorBoundary';
import { AuthPortalView } from './components/AuthPortalView';
import { useFirebaseAuth, signOutFirebase } from './firebase';
import {
  buildDefaultFarmerProfileFromUser,
  loadFarmerProfileFromFirestore,
  saveFarmerProfileToFirestore
} from './services/farmerAuthService';

import { 
  DEMO_CASE_1_HEALTHY, 
  DEMO_CASE_2_MEDIUM, 
  DEMO_CASE_3_HIGH_RISK, 
  DEMO_CASE_4_LOW_CONFIDENCE,
  INITIAL_BATCHES,
  INITIAL_ALERTS,
  INITIAL_LAB_REFERRALS,
  DEFAULT_FARMER_PROFILE,
  INITIAL_ANIMALS,
  INITIAL_ANIMAL_OBSERVATIONS,
  INITIAL_DUNG_OBSERVATIONS
} from './services/sampleData';

import { 
  QualityAssessment, 
  BatchRecord, 
  DairyAlert, 
  FarmerProfile, 
  AnimalProfile, 
  AnimalObservation, 
  DungObservation, 
  LabReferral 
} from './types';
import { useLanguage } from './locales';

export default function App() {
  const { user, authReady } = useFirebaseAuth();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const { language, setLanguage, t } = useLanguage();
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [activeDemoCaseNumber, setActiveDemoCaseNumber] = useState<number | null>(null);

  // Core Data Stores
  const [farmerProfile, setFarmerProfile] = useState<FarmerProfile>(DEFAULT_FARMER_PROFILE);
  const [animals, setAnimals] = useState<AnimalProfile[]>(INITIAL_ANIMALS);
  const [animalObservations, setAnimalObservations] = useState<AnimalObservation[]>(INITIAL_ANIMAL_OBSERVATIONS);
  const [dungObservations, setDungObservations] = useState<DungObservation[]>(INITIAL_DUNG_OBSERVATIONS);
  const [referrals, setReferrals] = useState<LabReferral[]>(INITIAL_LAB_REFERRALS);

  const [tests, setTests] = useState<QualityAssessment[]>([
    DEMO_CASE_1_HEALTHY,
    DEMO_CASE_2_MEDIUM,
    DEMO_CASE_3_HIGH_RISK,
    DEMO_CASE_4_LOW_CONFIDENCE
  ]);
  const [batches, setBatches] = useState<BatchRecord[]>(INITIAL_BATCHES);
  const [alerts, setAlerts] = useState<DairyAlert[]>(INITIAL_ALERTS);

  // Selected Items & Prefills
  const [selectedTestForReport, setSelectedTestForReport] = useState<QualityAssessment | null>(null);
  const [newTestBatchPrefill, setNewTestBatchPrefill] = useState<string>('');

  // Offline Sync Queue
  const [offlineQueue, setOfflineQueue] = useState<QualityAssessment[]>([]);

  // Hydrate authenticated farmer profile strictly from UID-scoped Firestore record
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setCurrentTab('dashboard');
      setActiveDemoCaseNumber(null);
      setSelectedTestForReport(null);
      setFarmerProfile(DEFAULT_FARMER_PROFILE);
      return;
    }

    let cancelled = false;
    setFarmerProfile(buildDefaultFarmerProfileFromUser(user, language));

    loadFarmerProfileFromFirestore(user, language)
      .then((loaded) => {
        if (!cancelled) {
          setFarmerProfile(loaded);
        }
      })
      .catch((err) => {
        console.warn('Farmer profile Firestore sync warning:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Fetch initial non-PII diagnostic ledger & herd templates once authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    fetch('/api/history')
      .then(res => res.json())
      .then(data => {
        if (data.tests && data.tests.length > 0) setTests(data.tests);
        if (data.batches && data.batches.length > 0) setBatches(data.batches);
      })
      .catch(() => {
        // Local mode fallback
      });

    fetch('/api/animals')
      .then(res => res.json())
      .then(data => {
        if (data && Array.isArray(data) && data.length > 0) setAnimals(data);
      })
      .catch(() => {});
  }, [authReady, user]);

  // Demo Case Selector
  const handleSelectDemoCase = (caseNum: 1 | 2 | 3 | 4) => {
    setActiveDemoCaseNumber(caseNum);
    let targetTest: QualityAssessment;
    if (caseNum === 1) targetTest = DEMO_CASE_1_HEALTHY;
    else if (caseNum === 2) targetTest = DEMO_CASE_2_MEDIUM;
    else if (caseNum === 3) targetTest = DEMO_CASE_3_HIGH_RISK;
    else targetTest = DEMO_CASE_4_LOW_CONFIDENCE;

    setSelectedTestForReport(targetTest);
    setCurrentTab('reports');
  };

  // Complete Feed Test Handler
  const handleCompleteTest = (assessment: QualityAssessment) => {
    if (!isOnline) {
      const queuedItem: QualityAssessment = { ...assessment, offline_queued: true };
      setOfflineQueue(prev => [...prev, queuedItem]);
      setTests(prev => [queuedItem, ...prev]);
    } else {
      setTests(prev => [assessment, ...prev]);
    }

    const batchId = assessment.batch_id || 'BATCH-01';
    setBatches(prev => {
      const existing = prev.find(b => b.batch_id.toLowerCase() === batchId.toLowerCase());
      if (existing) {
        return prev.map(b => {
          if (b.batch_id.toLowerCase() === batchId.toLowerCase()) {
            return {
              ...b,
              tests_count: b.tests_count + 1,
              latest_quality_score: assessment.quality_score,
              latest_risk_level: assessment.risk_level,
              tests: [assessment, ...b.tests]
            };
          }
          return b;
        });
      } else {
        return [
          {
            batch_id: batchId,
            feed_type: assessment.feed_type,
            created_date: new Date().toISOString().split('T')[0],
            storage_start_date: new Date().toISOString().split('T')[0],
            storage_method: assessment.farm_info?.storage_method || 'Silage Pit',
            village: assessment.farm_info?.village || farmerProfile.village,
            farmer_name: assessment.farm_info?.farmer_name || farmerProfile.farmer_name,
            tests_count: 1,
            latest_quality_score: assessment.quality_score,
            latest_risk_level: assessment.risk_level,
            deterioration_trend: 'STABLE_HEALTHY',
            trend_summary: 'Initial screening recorded.',
            qr_code_data: `DAIRYGUARD:BATCH:${batchId}:${assessment.feed_type}`,
            alerts_count: assessment.risk_level === 'HIGH' ? 1 : 0,
            tests: [assessment]
          },
          ...prev
        ];
      }
    });

    if (assessment.risk_level === 'HIGH') {
      const newAlert: DairyAlert = {
        id: `ALERT-${Date.now()}`,
        batch_id: batchId,
        category: 'Immediate Danger',
        severity: 'CRITICAL',
        title: 'Severe Feed Spoilage & Mycotoxin Risk',
        message: `Batch ${batchId} scored ${assessment.quality_score}/100. Rapid mold proliferation detected.`,
        timestamp: new Date().toISOString(),
        status: 'active',
        recommended_action: 'Discard decayed layers immediately. Do not feed lactating herd.'
      };
      setAlerts(prev => [newAlert, ...prev]);
    }

    setSelectedTestForReport(assessment);
    setCurrentTab('reports');
  };

  // Save Animal Health Screening
  const handleSaveAnimalObservation = (obs: AnimalObservation) => {
    setAnimalObservations(prev => [obs, ...prev]);

    // Update animal status in roster
    setAnimals(prev => prev.map(a => {
      if (a.animal_id === obs.animal_id) {
        const isAttention = obs.concern_level === 'high' || obs.concern_level === 'ATTENTION_RECOMMENDED' || obs.concern_level === 'VETERINARY_CONSULTATION_RECOMMENDED';
        const isMonitor = obs.concern_level === 'medium' || obs.concern_level === 'MONITOR';
        return {
          ...a,
          last_observation_date: new Date().toISOString().split('T')[0],
          health_status: isAttention ? 'ATTENTION_NEEDED' : isMonitor ? 'MONITOR' : 'HEALTHY'
        };
      }
      return a;
    }));

    if (obs.concern_level === 'high' || obs.concern_level === 'VETERINARY_CONSULTATION_RECOMMENDED' || obs.veterinary_referral_required) {
      const alert: DairyAlert = {
        id: `ALERT-VET-${Date.now()}`,
        animal_id: obs.animal_id,
        category: 'Professional Consultation Recommended',
        severity: 'WARNING',
        title: `Clinical Attention Needed: ${obs.animal_name} (${obs.animal_id})`,
        message: obs.veterinary_referral_reason || 'Low body condition score or abnormal physical demeanor observed.',
        timestamp: new Date().toISOString(),
        status: 'active',
        recommended_action: 'Consult local Veterinary Assistant Surgeon (VAS) for physical clinical inspection.'
      };
      setAlerts(prev => [alert, ...prev]);
    }
  };

  // Save Dung Observation
  const handleSaveDungObservation = (dung: DungObservation) => {
    setDungObservations(prev => [dung, ...prev]);

    if (dung.consistency_score === 1 || dung.consistency_score === 2) {
      const alert: DairyAlert = {
        id: `ALERT-DUNG-${Date.now()}`,
        animal_id: dung.animal_id,
        batch_id: dung.batch_id || 'HERD-BATCH',
        category: dung.consistency_score === 1 ? 'Immediate Danger' : 'Action Recommended',
        severity: dung.consistency_score === 1 ? 'CRITICAL' : 'WARNING',
        title: `Abnormal Manure Consistency: Score ${dung.consistency_score}`,
        message: `${dung.animal_name || 'Livestock'} exhibits ${dung.consistency_label}. Potential SARA precursor or rapid passage rate.`,
        timestamp: new Date().toISOString(),
        status: 'active',
        recommended_action: 'Increase dry effective fiber (straw/hay 1-2 kg) and review silage moisture.'
      };
      setAlerts(prev => [alert, ...prev]);
    }
  };

  // Add New Animal to Herd
  const handleAddAnimal = (newA: Partial<AnimalProfile>) => {
    const fullAnimal: AnimalProfile = {
      animal_id: newA.animal_id || `COW-${Date.now().toString().slice(-4)}`,
      animal_name: newA.animal_name || 'Livestock',
      species: newA.species || 'Cow',
      breed: newA.breed || 'Jersey Cross',
      age_years: newA.age_years || 3,
      sex: 'Female',
      lactation_stage: newA.lactation_stage || '1st Lactation',
      milk_yield_liters_per_day: newA.milk_yield_liters_per_day || 12,
      last_observation_date: new Date().toISOString().split('T')[0],
      health_status: 'HEALTHY',
      health_notes: newA.health_notes || 'Newly added livestock',
      qr_code_data: `DAIRYGUARD:ANIMAL:${newA.animal_id}:${newA.animal_name}`,
      milk_history: newA.milk_history || [
        { date: new Date().toISOString().split('T')[0], yield_liters: newA.milk_yield_liters_per_day || 12 }
      ],
      linked_feed_tests: [],
      linked_observations: [],
      linked_dung_observations: []
    };

    setAnimals(prev => [fullAnimal, ...prev]);

    // Update livestock count in farmer profile
    setFarmerProfile(prev => ({
      ...prev,
      cattle_count: newA.species === 'Cow' ? prev.cattle_count + 1 : prev.cattle_count,
      buffalo_count: newA.species === 'Buffalo' ? prev.buffalo_count + 1 : prev.buffalo_count,
      total_livestock: prev.total_livestock + 1
    }));
  };

  // Update Farmer Profile (UID-bound in Firestore)
  const handleUpdateFarmerProfile = async (updated: FarmerProfile) => {
    if (!user) return;
    const saved = await saveFarmerProfileToFirestore(
      user.uid,
      {
        ...updated,
        farmer_id: user.uid,
        email: user.email || updated.email,
        is_demo_account: false
      },
      language
    );
    setFarmerProfile(saved);
  };

  // Sign out authenticated farmer and clear user-scoped session state
  const handleLogout = async () => {
    await signOutFirebase();
    setCurrentTab('dashboard');
    setActiveDemoCaseNumber(null);
    setSelectedTestForReport(null);
    setFarmerProfile(DEFAULT_FARMER_PROFILE);
  };

  // Resolve Alert
  const handleResolveAlert = (alertId: string) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: 'resolved' as const } : a));
  };

  // Sync Offline
  const handleSyncOfflineData = async () => {
    if (offlineQueue.length === 0) return;
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queued_tests: offlineQueue })
      });
      const data = await res.json();
      if (data.status === 'synchronized') {
        setOfflineQueue([]);
        alert(`Successfully synchronized ${data.synced_count} offline screenings!`);
      }
    } catch (err) {
      console.warn('Sync error:', err);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-8 py-7 text-center space-y-3 max-w-sm w-full">
          <div className="w-10 h-10 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-800">{t.authRestoringSession}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPortalView onProfileReady={(p) => setFarmerProfile(p)} />;
  }

  return (
    <FirestoreErrorBoundary>
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-sans flex flex-col">
      {/* Top Case Navigation */}
      <DemoCaseBar 
        language={language}
        onSelectCase={handleSelectDemoCase}
        activeCaseNumber={activeDemoCaseNumber}
      />

      {/* Main Navigation Bar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          if (tab !== 'reports') setActiveDemoCaseNumber(null);
        }}
        language={language}
        setLanguage={setLanguage}
        isOnline={isOnline}
        setIsOnline={setIsOnline}
        offlineQueuedCount={offlineQueue.length}
        onSyncOfflineData={handleSyncOfflineData}
        alertsCount={alerts.filter(a => a.status === 'active').length}
        authenticatedEmail={user.email}
        authenticatedName={farmerProfile.farmer_name || user.displayName}
        onLogout={handleLogout}
      />

      {/* Main Viewport Router */}
      <main className="flex-1 pb-16">
        {/* 1. Farmer Dashboard */}
        {currentTab === 'dashboard' && (
          <FarmerDashboard
            farmer={farmerProfile}
            animals={animals}
            tests={tests}
            batches={batches}
            alerts={alerts}
            animalObservations={animalObservations}
            dungObservations={dungObservations}
            onNavigate={(tab) => setCurrentTab(tab)}
            onSelectTest={(test) => {
              setSelectedTestForReport(test);
              setCurrentTab('reports');
            }}
            onSelectBatch={(batch) => {
              setCurrentTab('batch-history');
            }}
            onStartNewTest={() => {
              setNewTestBatchPrefill('');
              setCurrentTab('new-test');
            }}
          />
        )}

        {/* 2. Feed Testing Wizard */}
        {currentTab === 'new-test' && (
          <NewFeedTestWizard
            language={language}
            initialBatchId={newTestBatchPrefill}
            onCompleteTest={handleCompleteTest}
            onCancel={() => setCurrentTab('dashboard')}
          />
        )}

        {/* 3. Animal Health Screening */}
        {currentTab === 'animal-health' && (
          <AnimalHealthCheckView
            animals={animals}
            onSaveObservation={handleSaveAnimalObservation}
          />
        )}

        {/* 4. Dung & Manure Analysis */}
        {currentTab === 'dung-analysis' && (
          <DungAnalysisView
            animals={animals}
            batches={batches}
            onSaveDungObservation={handleSaveDungObservation}
          />
        )}

        {/* 5. Multimodal Advisory */}
        {currentTab === 'multimodal-advisory' && (
          <MultimodalAdvisoryView
            farmerId={farmerProfile.farmer_id}
            animals={animals}
            feedAssessments={tests}
            animalObservations={animalObservations}
            dungObservations={dungObservations}
          />
        )}

        {/* 6. Animal Roster & Records */}
        {currentTab === 'animal-records' && (
          <AnimalRecordsView
            animals={animals}
            animalObservations={animalObservations}
            dungObservations={dungObservations}
            feedAssessments={tests}
            onAddAnimal={handleAddAnimal}
            onSelectAnimalForHealthCheck={(animalId) => {
              setCurrentTab('animal-health');
            }}
            onSelectAnimalForDungCheck={(animalId) => {
              setCurrentTab('dung-analysis');
            }}
          />
        )}

        {/* 7. Farm Insights */}
        {currentTab === 'farm-insights' && (
          <FarmInsightsView
            farmer={farmerProfile}
            animals={animals}
            tests={tests}
            observations={animalObservations}
            dungObservations={dungObservations}
            alerts={alerts}
            referrals={referrals}
          />
        )}

        {/* 8. Deterioration Alerts */}
        {currentTab === 'alerts' && (
          <AlertsView
            alerts={alerts}
            onSelectBatchId={(bId) => setCurrentTab('batch-history')}
            onResolveAlert={handleResolveAlert}
            onGenerateReport={(alert) => {
              setSelectedTestForReport(tests[0]);
              setCurrentTab('reports');
            }}
          />
        )}

        {/* 9. AI Agent Orchestrator */}
        {currentTab === 'agent' && (
          <AgentChatView
            language={language}
            onNavigate={(tab) => setCurrentTab(tab)}
          />
        )}

        {/* 10. Official Farmer Reports */}
        {currentTab === 'reports' && (
          <FarmerReportView
            test={selectedTestForReport || tests[0]}
            farmer={farmerProfile}
            animals={animals}
            animalObservations={animalObservations}
            dungObservations={dungObservations}
            language={language}
            onClose={() => setCurrentTab('dashboard')}
          />
        )}

        {/* 11. Farmer Profile & Privacy */}
        {currentTab === 'farmer-profile' && (
          <FarmerProfileView
            profile={farmerProfile}
            onUpdateProfile={handleUpdateFarmerProfile}
            onLogout={handleLogout}
          />
        )}

        {/* 12. Batch History & QR Ledger */}
        {currentTab === 'batch-history' && (
          <BatchHistoryView
            batches={batches}
            language={language}
            onSelectTest={(test) => {
              setSelectedTestForReport(test);
              setCurrentTab('reports');
            }}
            onStartNewTestWithBatch={(batchId) => {
              setNewTestBatchPrefill(batchId);
              setCurrentTab('new-test');
            }}
          />
        )}

        {/* Secondary: Vision Scan */}
        {currentTab === 'scan-image' && (
          <VisionScanView
            language={language}
            onSendToFullTest={() => setCurrentTab('new-test')}
          />
        )}

        {/* Secondary: Sensor Calibration Hub */}
        {currentTab === 'sensor-test' && (
          <SensorInputView language={language} />
        )}

        {/* IoT Sensor Monitoring (Firebase + ESP32 + Gemini) */}
        {currentTab === 'iot-sensors' && (
          <FirestoreErrorBoundary>
            <IoTSensorMonitoringView existingBatches={batches} />
          </FirestoreErrorBoundary>
        )}

        {/* Secondary: Knowledge Center */}
        {currentTab === 'knowledge' && (
          <KnowledgeCenterView language={language} />
        )}

        {/* Secondary: Cooperative Hub */}
        {currentTab === 'coop' && (
          <CooperativeDashboard
            batches={batches}
            tests={tests}
            language={language}
            onSelectBatch={() => setCurrentTab('batch-history')}
          />
        )}
      </main>

      {/* Footer & Mandatory Scientific Notice */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <p className="font-semibold text-slate-200">
              {t.footerSystemName}
            </p>
            <p className="text-[11px] text-slate-400">
              {t.footerDisclaimer}
            </p>
          </div>

          <div className="flex items-center gap-4 text-[11px] flex-wrap justify-center">
            <span className="text-emerald-400 font-mono">● {t.footerDiagnosticTools}</span>
            <span>•</span>
            <span className="text-slate-300">English • தமிழ் • हिन्दी • ಕನ್ನಡ • తెలుగు • മലയാളം • ਪੰਜਾਬੀ</span>
          </div>
        </div>
      </footer>
    </div>
    </FirestoreErrorBoundary>
  );
}
