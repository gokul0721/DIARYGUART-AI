/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - TypeScript Domain Models & Interfaces
 */

export type FeedType = 
  | 'Maize Silage' 
  | 'Sorghum Silage' 
  | 'Grass Silage' 
  | 'Hay' 
  | 'Other Feed';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type LanguageCode = 'en' | 'ta' | 'hi' | 'kn' | 'te' | 'ml' | 'pa';

export interface ImageQualityCheck {
  is_acceptable: boolean;
  blur_score: number; // 0-100 (higher is sharper)
  brightness_score: number; // 0-255 or 0-100
  sample_visibility_score: number; // 0-100
  camera_angle: 'optimal' | 'steep' | 'too_distant' | 'partial';
  resolution_ok: boolean;
  issues: string[];
  instructions: string[];
}

export interface VisionAnalysisResult {
  mold_detected: boolean;
  mold_confidence: number;
  mold_type?: string;
  foreign_material_detected: boolean;
  foreign_materials: string[];
  visual_quality: 'high' | 'medium' | 'low';
  visual_confidence: number;
  color_profile: string; // e.g. "Golden green / Olive green" vs "Dark brown / Blackened"
  texture_profile: string; // e.g. "Uniformly chopped, firm stems" vs "Slime / Clumping"
  particle_characteristics: string;
  observations: string[];
  model_name: 'YOLOv8-Silage-Edge' | 'MobileNetV3-DairyVision' | 'Gemini-Multimodal-Inspection';
}

export interface SensorData {
  pH: number | null;
  moisture_pct: number | null;
  temperature_c: number | null;
  relative_humidity_pct: number | null;
  storage_duration_days: number | null;
  exposure_hours_after_opening: number | null;
  source: 'manual' | 'esp32_hardware' | 'simulated_iot';
  esp32_device_id?: string;
}

export interface FarmInformation {
  farmer_name: string;
  farm_id: string;
  village: string;
  animal_type: 'Crossbred Cow' | 'Indigenous Cow (Desi)' | 'Murrah Buffalo' | 'Mixed Dairy Herd' | 'Goats/Sheep';
  animal_count: number;
  milk_yield_liters_per_day: number;
  feed_history: string;
  storage_method: 'Bunker Silo' | 'Silage Pit' | 'Silage Bale / Wrap' | 'Tower Silo' | 'Plastic Drum / Bag';
  storage_duration: string;
  batch_id: string;
  notes?: string;
}

export interface NIRData {
  available: boolean;
  crude_protein_pct: number | null;
  moisture_pct: number | null;
  acid_detergent_fiber_adf_pct: number | null;
  neutral_detergent_fiber_ndf_pct: number | null;
  total_digestible_nutrients_tdn_pct: number | null;
  mycotoxin_index_ppb: number | null;
  calibration_notice: string;
}

export interface QualityAssessment {
  id: string;
  batch_id: string;
  timestamp: string;
  feed_type: FeedType;
  image_url?: string;
  image_quality: ImageQualityCheck;
  vision_result: VisionAnalysisResult;
  sensors: SensorData;
  farm_info: FarmInformation;
  nir?: NIRData;
  quality_score: number; // 0-100
  risk_level: RiskLevel;
  confidence_score: number; // 0-100%
  confidence_gate: 'HIGH_CONFIDENCE_SCREENING' | 'MEDIUM_CONFIDENCE_ADDITIONAL_INFO' | 'UNCERTAIN_LAB_CONFIRMATION';
  contributing_factors: string[];
  key_observations: string[];
  recommendation: Record<LanguageCode, string>;
  feeding_action: Record<LanguageCode, string>;
  lab_referral_required: boolean;
  lab_referral_reason?: string;
  scientific_disclaimer: string;
  agent_orchestration_trace?: AgentToolTrace[];
  offline_queued?: boolean;
}

export interface AgentToolTrace {
  step_number: number;
  tool_name: string;
  input_summary: string;
  output_summary: string;
  status: 'invoked' | 'completed' | 'skipped';
  timestamp: string;
}

export interface BatchRecord {
  batch_id: string;
  feed_type: FeedType;
  created_date: string;
  storage_start_date: string;
  storage_method: string;
  village: string;
  farmer_name: string;
  tests_count: number;
  latest_quality_score: number;
  latest_risk_level: RiskLevel;
  deterioration_trend: 'STABLE_HEALTHY' | 'SLIGHT_DECLINE' | 'RAPID_DETERIORATION' | 'INSUFFICIENT_DATA';
  trend_summary: string;
  qr_code_data: string;
  qr_svg?: string;
  alerts_count: number;
  tests: QualityAssessment[];
}

export type AlertCategory = 
  | 'Immediate Danger' 
  | 'Action Recommended' 
  | 'Monitor Closely' 
  | 'Professional Consultation Recommended';

export interface DairyAlert {
  id: string;
  batch_id?: string;
  animal_id?: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  category?: AlertCategory;
  title: string;
  message: string;
  timestamp: string;
  status: 'active' | 'acknowledged' | 'resolved';
  recommended_action: string;
}

export interface LabReferral {
  referral_id: string;
  test_id: string;
  batch_id: string;
  farmer_name: string;
  village: string;
  reason: string;
  urgency: 'HIGH' | 'MEDIUM' | 'STANDARD';
  target_tests: string[]; // e.g. ["Aflatoxin B1 / Mycotoxin HPLC", "VFA Profile (Lactic/Acetic/Butyric)", "DM & NIR Calibration"]
  status: 'PENDING_SAMPLE_COLLECTION' | 'DISPATCHED_TO_LAB' | 'ANALYSIS_IN_PROGRESS' | 'COMPLETED';
  created_at: string;
}

export interface FarmerProfile {
  farmer_id: string;
  farmer_name: string;
  mobile_number: string;
  email?: string;
  village: string;
  district: string;
  state: string;
  preferred_language: LanguageCode;
  farm_name: string;
  cattle_count: number;
  buffalo_count: number;
  total_livestock: number;
  dairy_type: string;
  farm_size_acres?: number;
  cooperative: string;
  emergency_contact?: string;
  is_demo_account?: boolean;
}

export interface MilkProductionRecord {
  date: string;
  yield_liters: number;
}

export interface AnimalProfile {
  animal_id: string;
  animal_name: string;
  species: 'Cow' | 'Buffalo' | 'Calf' | 'Other';
  breed: string;
  age_years: number;
  sex: 'Female' | 'Male';
  lactation_stage: string;
  milk_yield_liters_per_day: number;
  last_observation_date: string;
  health_status: 'HEALTHY' | 'MONITOR' | 'ATTENTION_NEEDED';
  health_notes: string;
  qr_code_data: string;
  image_url?: string;
  milk_history: MilkProductionRecord[];
  linked_feed_tests: string[];
  linked_observations: string[];
  linked_dung_observations: string[];
}

export type AnimalConcernLevel = 
  | 'NORMAL' 
  | 'MONITOR' 
  | 'ATTENTION_RECOMMENDED' 
  | 'VETERINARY_CONSULTATION_RECOMMENDED'
  | 'normal'
  | 'medium'
  | 'high';

export interface AnimalObservation {
  id: string;
  animal_id: string;
  animal_name: string;
  timestamp: string;
  images: {
    url: string;
    view_type: 'front' | 'side' | 'close_up' | 'general';
  }[];
  image_quality: ImageQualityCheck;
  visible_features: {
    body_condition_score: number; // 1.0 - 5.0 (3.0 - 3.5 optimal)
    bcs_category: 'thin' | 'optimal' | 'overconditioned';
    posture: 'normal_alert' | 'dull_depressed' | 'arched_back' | 'reluctant_to_stand';
    coat_and_skin: 'smooth_glossy' | 'rough_dull' | 'hair_loss' | 'lumps_detected' | 'visible_wounds';
    eyes_and_muzzle: 'clear_moist' | 'sunken' | 'ocular_discharge' | 'nasal_discharge';
    swelling_detected: boolean;
    swelling_location?: string;
    wounds_detected: boolean;
    wounds_description?: string;
    gait_mobility: 'normal' | 'slight_limp' | 'recumbent';
  };
  preliminary_findings: string[];
  concern_level: AnimalConcernLevel;
  possible_considerations: string[];
  suggested_action: Record<LanguageCode, string>;
  veterinary_referral_required: boolean;
  veterinary_referral_reason?: string;
  scientific_disclaimer: string;
}

export interface DungObservation {
  id: string;
  animal_id?: string;
  animal_name?: string;
  batch_id?: string;
  timestamp: string;
  image_url: string;
  image_quality: ImageQualityCheck;
  consistency_score: number; // 1 (liquid) to 5 (stiff balls)
  consistency_label: string; // e.g. "Score 3 (Optimal Porridge)", "Score 2 (Loose / Pasty)"
  color: string; // "Deep Olive Green", "Yellowish / Undigested", "Dark Grey / Blackish"
  texture: string;
  excessive_liquid: boolean;
  excessive_dryness: boolean;
  undigested_grain_particles: boolean;
  mucus_or_sheen: boolean;
  digestive_implications: string[];
  diet_feed_correlation: string;
  suggested_action: Record<LanguageCode, string>;
  veterinary_referral_required: boolean;
  veterinary_referral_reason?: string;
  scientific_disclaimer: string;
}

export interface IntegratedMultimodalAssessment {
  id: string;
  timestamp: string;
  farmer_id: string;
  animal_id: string;
  animal_name: string;
  feed_test_id?: string;
  animal_obs_id?: string;
  dung_obs_id?: string;
  feed_quality_summary: {
    score: number;
    risk: RiskLevel;
    feed_type: string;
    main_note: string;
  };
  animal_obs_summary: {
    bcs: number;
    posture: string;
    concern: AnimalConcernLevel;
  };
  dung_obs_summary: {
    consistency_score: number;
    undigested_grain: boolean;
    summary: string;
  };
  correlated_diagnosis_insights: string[];
  integrated_farmer_advisory: Record<LanguageCode, string>;
  ration_adjustment_tips: Record<LanguageCode, string[]>;
  referral_status: {
    lab: boolean;
    vet: boolean;
    explanation: string;
  };
  orchestration_trace: AgentToolTrace[];
  scientific_disclaimer: string;
}

export interface KnowledgeArticle {
  id: string;
  category: 
    | 'Feed types' 
    | 'Silage quality' 
    | 'Fermentation' 
    | 'Storage' 
    | 'Moisture' 
    | 'pH' 
    | 'Temperature' 
    | 'Mold' 
    | 'Feed handling' 
    | 'Spoilage indicators' 
    | 'Laboratory testing' 
    | 'Animal feeding precautions';
  title: string;
  summary: string;
  content: string;
  farmer_tips: string[];
  scientific_benchmarks?: Record<string, string>;
  language_translations?: Partial<Record<LanguageCode, { title: string; summary: string; farmer_tips: string[] }>>;
}

export type IoTDeviceConnectionState = 'hardware_connected' | 'demo_simulation' | 'hardware_disconnected';

export interface IoTCalibrationConfig {
  dryRaw: number;
  wetRaw: number;
  minPct?: number;
  maxPct?: number;
  calibratedAt: string;
  calibratedByUid: string;
}

export interface IoTDeviceRecord {
  deviceId: string;
  ownerUid: string;
  label: string;
  connectionState: 'hardware_connected' | 'hardware_disconnected';
  lastBatchId?: string | null;
  lastReadingAt?: string | null;
  calibration?: IoTCalibrationConfig | null;
  calibrationStatus?: 'calibrated' | 'uncalibrated';
  credentialConfigured?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface IoTSensorBatch {
  batchId: string;
  ownerUid: string;
  deviceId: string;
  feedType: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface IoTSensorReading {
  readingId: string;
  ownerUid?: string;
  deviceId: string;
  batchId: string;
  temperatureC: number;
  moistureRaw: number;
  moisturePercentage: number | null;
  timestamp: string;
  receivedAt?: string;
  calibrationStatus: 'calibrated' | 'uncalibrated';
  source: 'esp32_authenticated' | 'demo_simulation';
  createdAt?: unknown;
}

export interface IoTSensorAlert {
  id: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  code: 'HIGH_TEMP' | 'HEATING_WARNING' | 'MOISTURE_HIGH' | 'MOISTURE_LOW' | 'UNCALIBRATED' | 'DEVICE_OFFLINE';
  value?: string;
  timestamp: string;
}
