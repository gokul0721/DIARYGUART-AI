/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Realistic Sample & Demo Cases for SIH Demonstration
 */

import { 
  QualityAssessment, 
  BatchRecord, 
  DairyAlert, 
  LabReferral,
  FarmerProfile,
  AnimalProfile,
  AnimalObservation,
  DungObservation,
  IntegratedMultimodalAssessment
} from '../types';

export const DEMO_CASE_1_HEALTHY: QualityAssessment = {
  id: 'TEST-DEMO-001-HEALTHY',
  batch_id: 'BATCH-MS-2026-08A',
  timestamp: '2026-09-20T10:30:00Z',
  feed_type: 'Maize Silage',
  image_url: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80',
  image_quality: {
    is_acceptable: true,
    blur_score: 92,
    brightness_score: 82,
    sample_visibility_score: 88,
    camera_angle: 'optimal',
    resolution_ok: true,
    issues: [],
    instructions: ['Sample image meets all optical standards.']
  },
  vision_result: {
    mold_detected: false,
    mold_confidence: 0.05,
    foreign_material_detected: false,
    foreign_materials: [],
    visual_quality: 'high',
    visual_confidence: 0.96,
    color_profile: 'Uniform bright golden-olive green with distinct yellow corn kernels',
    texture_profile: 'Firm, uniform chop length (12-19mm), clean leaves and processed grain',
    particle_characteristics: 'Proper mechanical kernel cracking, negligible dust',
    observations: [
      'No fungal hyphae or spore dust detected.',
      'Optimal color preservation indicating anaerobic silo compaction.',
      'Pleasant clean lactic aroma characteristic of well-fermented corn forage.'
    ],
    model_name: 'YOLOv8-Silage-Edge'
  },
  sensors: {
    pH: 3.9,
    moisture_pct: 65,
    temperature_c: 22,
    relative_humidity_pct: 68,
    storage_duration_days: 45,
    exposure_hours_after_opening: 4,
    source: 'esp32_hardware',
    esp32_device_id: 'ESP32-DAIRY-PROBE-04'
  },
  farm_info: {
    farmer_name: 'Murugan Selvam',
    farm_id: 'FARM-TN-ERODE-102',
    village: 'Perundurai, Erode, Tamil Nadu',
    animal_type: 'Crossbred Cow',
    animal_count: 14,
    milk_yield_liters_per_day: 185,
    feed_history: 'Pioneer Hi-Bred 3396 silage inoculant applied',
    storage_method: 'Silage Pit',
    storage_duration: '45 days fermented',
    batch_id: 'BATCH-MS-2026-08A',
    notes: 'Well-compacted pit with double LDPE sheet protection.'
  },
  quality_score: 92,
  risk_level: 'LOW',
  confidence_score: 94,
  confidence_gate: 'HIGH_CONFIDENCE_SCREENING',
  contributing_factors: [
    'Optimal silage pH (3.9)',
    'Stable ambient temperature (22°C)',
    'Optimal moisture (65%)',
    'No visual mold mycelia'
  ],
  key_observations: [
    'Lactic acid fermentation completed successfully.',
    'No secondary aerobic heating at bunker face.',
    'Particle chop size conforms to ruminant rumen mat formation criteria.'
  ],
  recommendation: {
    en: 'Excellent silage quality. Safe for high-producing dairy cows. Maintain steady 20 cm daily face advancement.',
    ta: 'மிகச் சிறந்த தரமான சோள சைலேஜ். கறவை மாடுகளுக்கு தாராளமாக ஊட்டலாம். தினமும் சமமாக வெட்டி எடுக்கவும்.',
    hi: 'उत्कृष्ट गुणवत्ता का मक्का साइलेज। दुधारू गायों के लिए पूर्णतः सुरक्षित है। नियमित रूप से खिलाएं।',
    kn: 'ಅತ್ಯುತ್ತಮ ಸೈಲೇಜ್ ಗುಣಮಟ್ಟ. ಹೆಚ್ಚು ಹಾಲು ನೀಡುವ ಹಸುಗಳಿಗೆ ಸಂಪೂರ್ಣ ಸುರಕ್ಷಿತ. ನಿಯಮಿತವಾಗಿ ಕತ್ತರಿಸಿ ನೀಡಿ.',
    te: 'అద్భుతమైన సైలేజ్ నాణ్యత. అధిక పాల దిగుబడి ఇచ్చే ఆవులకు సురక్షితం. రోజువారీ మేతగా వాడుకోవచ్చు.',
    ml: 'മികച്ച സൈലേജ് ഗുണനിലവാരം. കറവപ്പശുക്കൾക്ക് നൽകാൻ പൂർണ്ണമായും സുരക്ഷിതം. ദിവസവും ക്രമമായി നൽകുക.',
    pa: 'ਸ਼ਾਨਦਾਰ ਸਾਈਲੇਜ ਗੁਣਵੱਤਾ। ਵੱਧ ਦੁੱਧ ਦੇਣ ਵਾਲੀਆਂ ਗਾਵਾਂ ਲਈ ਪੂਰੀ ਤਰ੍ਹਾਂ ਸੁਰੱਖਿਅਤ ਹੈ। ਰੋਜ਼ਾਨਾ ਨਿਯਮਿਤ ਵਰਤੋਂ ਕਰੋ।'
  },
  feeding_action: {
    en: 'Feed 15–20 kg/head/day in TMR. Ensure fresh water is provided.',
    ta: 'மாடு ஒன்றுக்கு நாளொன்றுக்கு 15-20 கிலோ கொடுக்கலாம். சுத்தமான தண்ணீர் வைக்கவும்.',
    hi: 'प्रति गाय 15-20 किलो दैनिक चारे में दें। स्वच्छ पानी उपलब्ध कराएं।',
    kn: 'ಪ್ರತಿ ಹಸುವಿಗೆ ದಿನಕ್ಕೆ 15-20 ಕೆಜಿ ನೀಡಿ. ಶುದ್ಧ ನೀರನ್ನು ಒದಗಿಸಿ.',
    te: 'ప్రతి ఆవుకు రోజుకు 15-20 కిలోల చొప్పున ఇవ్వండి. స్వచ్ఛమైన నీరు అందించండి.',
    ml: 'ഒരു പശുവിന് പ്രതിദിനം 15-20 കിലോഗ്രാം വീതം നൽകാം. ശുദ്ധജലം ഉറപ്പാക്കുക.',
    pa: 'ਪ੍ਰਤੀ ਗਾਂ ਰੋਜ਼ਾਨਾ 15-20 ਕਿਲੋ ਦਿਓ। ਤਾਜ਼ਾ ਪਾਣੀ ਯਕੀਨੀ ਬਣਾਓ।'
  },
  lab_referral_required: false,
  scientific_disclaimer: 'RAPID PRELIMINARY SCREENING ONLY. DairyGuard AI decision support. Not an accredited lab replacement.'
};

export const DEMO_CASE_2_MEDIUM: QualityAssessment = {
  id: 'TEST-DEMO-002-MEDIUM',
  batch_id: 'BATCH-SS-2026-11B',
  timestamp: '2026-09-20T14:15:00Z',
  feed_type: 'Sorghum Silage',
  image_url: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=600&q=80',
  image_quality: {
    is_acceptable: true,
    blur_score: 84,
    brightness_score: 75,
    sample_visibility_score: 80,
    camera_angle: 'optimal',
    resolution_ok: true,
    issues: [],
    instructions: ['Sample image acceptable for preliminary inference.']
  },
  vision_result: {
    mold_detected: false,
    mold_confidence: 0.18,
    foreign_material_detected: false,
    foreign_materials: [],
    visual_quality: 'medium',
    visual_confidence: 0.86,
    color_profile: 'Dull brownish-green with slight surface darkening near exposed edge',
    texture_profile: 'Slightly limp forage stems, localized moisture accumulation',
    particle_characteristics: 'Slightly irregular chop length (some coarse pieces > 30mm)',
    observations: [
      'Early signs of surface oxidation observed.',
      'No deep mold colonies, but slight yeast crust beginning to form at clamp margin.'
    ],
    model_name: 'MobileNetV3-DairyVision'
  },
  sensors: {
    pH: 4.6,
    moisture_pct: 70,
    temperature_c: 31,
    relative_humidity_pct: 74,
    storage_duration_days: 60,
    exposure_hours_after_opening: 18,
    source: 'manual'
  },
  farm_info: {
    farmer_name: 'Rajesh Kumar',
    farm_id: 'FARM-KA-MANDYA-088',
    village: 'Maddur, Mandya, Karnataka',
    animal_type: 'Mixed Dairy Herd',
    animal_count: 8,
    milk_yield_liters_per_day: 92,
    feed_history: 'Multi-cut Sorghum harvested after late monsoon rains',
    storage_method: 'Bunker Silo',
    storage_duration: '60 days',
    batch_id: 'BATCH-SS-2026-11B',
    notes: 'Bunker was opened 3 days ago; face advancing slowly.'
  },
  quality_score: 68,
  risk_level: 'MEDIUM',
  confidence_score: 82,
  confidence_gate: 'HIGH_CONFIDENCE_SCREENING',
  contributing_factors: [
    'Slightly elevated temperature (31°C vs ambient 24°C)',
    'Sub-optimal pH (4.6)',
    'High moisture (70%) with surface darkening',
    'Extended air exposure (18 hours)'
  ],
  key_observations: [
    'Mild secondary aerobic fermentation detected.',
    'Surface temperature elevation indicates yeast proliferation consuming lactic acid.',
    'Forage nutritional integrity still acceptable if utilized quickly.'
  ],
  recommendation: {
    en: 'Moderate risk of rapid deterioration. Feed out immediately within 12 hours. Do not allow silage to sit in outdoor feed bunks in the afternoon sun.',
    ta: 'மிதமான அபாயம்: காற்றில் உள்ள ஈஸ்ட்டால் லேசான வெப்பம் அதிகரித்துள்ளது. 12 மணி நேரத்திற்குள் தீவனத்தை பயன்படுத்தி விடவும்.',
    hi: 'मध्यम जोखिम: हवा लगने से तापमान 31°C पहुंचा है। साइलेज को तुरंत 12 घंटे में खिला दें, खुरली में न सड़ने दें।',
    kn: 'ಮಧ್ಯಮ ಅಪಾಯ: ಗಾಳಿಯ ಸಂಪರ್ಕದಿಂದ ತಾಪಮಾನ ಹೆಚ್ಚಾಗಿದೆ. 12 ಗಂಟೆಗಳ ಒಳಗೆ ತಕ್ಷಣವೇ ಆಹಾರವಾಗಿ ನೀಡಿ.',
    te: 'మధ్యస్థ ప్రమాదం: గాలి తగలడం వల్ల ఉష్ణోగ్రత పెరిగింది. 12 గంటలలోపు త్వరగా పశువులకు మేపండి.',
    ml: 'മിതമായ അപകടം: വായു സമ്പർക്കം കാരണം ചൂട് കൂടിയിട്ടുണ്ട്. 12 മണിക്കൂറിനുള്ളിൽ തീറ്റയായി നൽകുക.',
    pa: 'ਦਰਮਿਆਨਾ ਜੋਖਮ: ਹਵਾ ਲੱਗਣ ਨਾਲ ਤਾਪਮਾਨ ਵਧਿਆ ਹੈ। 12 ਘੰਟਿਆਂ ਦੇ ਅੰਦਰ-ਅੰਦਰ ਚਾਰਾ ਖੁਆ ਦਿਓ।'
  },
  feeding_action: {
    en: 'Blend with dry paddy straw to balance rumen moisture. Increase daily face advance rate.',
    ta: 'உலர்ந்த வைக்கோலுடன் கலந்து கொடுக்கவும். தினமும் வெட்டும் அளவை அதிகரிக்கவும்.',
    hi: 'सूखे चारे या भूसे के साथ मिलाकर खिलाएं ताकि नमी संतुलित हो सके।',
    kn: 'ತೇವಾಂಶವನ್ನು ಸಮತೋಲನಗೊಳಿಸಲು ಒಣ ಹುಲ್ಲಿನೊಂದಿಗೆ ಬೆರೆಸಿ ನೀಡಿ. ಶೇಖರಣಾ ಮುಂಭಾಗವನ್ನು ವೇಗವಾಗಿ ತೆರವುಗೊಳಿಸಿ.',
    te: 'తేమను సమతుల్యం చేయడానికి ఎండు గడ్డితో కలపండి. రోజువారీ కోత వేగాన్ని పెంచండి.',
    ml: 'ഈർപ്പം സന്തുലിതമാക്കാൻ ഉണക്ക വൈക്കോലുമായി ചേർത്ത് നൽകുക.',
    pa: 'ਨਮੀ ਨੂੰ ਸੰਤੁਲਿਤ ਕਰਨ ਲਈ ਸੁੱਕੀ ਤੂੜੀ ਨਾਲ ਮਿਲਾ ਕੇ ਦਿਓ।'
  },
  lab_referral_required: false,
  scientific_disclaimer: 'RAPID PRELIMINARY SCREENING ONLY. Decision support tool. Re-test batch if temperature exceeds 34°C.'
};

export const DEMO_CASE_3_HIGH_RISK: QualityAssessment = {
  id: 'TEST-DEMO-003-HIGH-RISK',
  batch_id: 'BATCH-MS-2026-03C',
  timestamp: '2026-09-21T08:45:00Z',
  feed_type: 'Maize Silage',
  image_url: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=600&q=80',
  image_quality: {
    is_acceptable: true,
    blur_score: 88,
    brightness_score: 80,
    sample_visibility_score: 90,
    camera_angle: 'optimal',
    resolution_ok: true,
    issues: [],
    instructions: ['Sample image analysis executed.']
  },
  vision_result: {
    mold_detected: true,
    mold_confidence: 0.94,
    mold_type: 'Greyish-white Penicillium hyphae & localized greenish-black Aspergillus patches',
    foreign_material_detected: true,
    foreign_materials: ['Torn plastic bunker seal fragment'],
    visual_quality: 'low',
    visual_confidence: 0.92,
    color_profile: 'Discolored dark brown / charred appearance with extensive white mycelial mats',
    texture_profile: 'Slimy, matted, clumped feed fibers with musty, pungent rotting odor',
    particle_characteristics: 'Severe breakdown of stem structure, mushy degradation',
    observations: [
      'CRITICAL: Extensive fungal sporulation across silage sample.',
      'Thermal damage visible (tobacco-brown Maillard reaction).',
      'Foreign body detected: Plastic bunker sheet shard present in feed sample.'
    ],
    model_name: 'YOLOv8-Silage-Edge'
  },
  sensors: {
    pH: 5.4,
    moisture_pct: 74,
    temperature_c: 38,
    relative_humidity_pct: 82,
    storage_duration_days: 90,
    exposure_hours_after_opening: 36,
    source: 'esp32_hardware',
    esp32_device_id: 'ESP32-DAIRY-PROBE-01'
  },
  farm_info: {
    farmer_name: 'Anand Varma',
    farm_id: 'FARM-MH-KOLHAPUR-045',
    village: 'Shirol, Kolhapur, Maharashtra',
    animal_type: 'Murrah Buffalo',
    animal_count: 22,
    milk_yield_liters_per_day: 210,
    feed_history: 'Purchased silage bale stored under leaking tarpaulin',
    storage_method: 'Silage Bale / Wrap',
    storage_duration: '90 days',
    batch_id: 'BATCH-MS-2026-03C',
    notes: 'Plastic wrap had a tear during transit; rain seeped into bale.'
  },
  quality_score: 34,
  risk_level: 'HIGH',
  confidence_score: 91,
  confidence_gate: 'HIGH_CONFIDENCE_SCREENING',
  contributing_factors: [
    'Visual mold detected (94% confidence Penicillium/Aspergillus)',
    'High internal temperature (38°C indicates severe aerobic heating)',
    'Critical pH breakdown (5.4 indicates lactic acid exhaustion)',
    'Excessive moisture (74%) with clostridial rotting risk',
    'Bunker wrap plastic debris contaminant'
  ],
  key_observations: [
    'Advanced aerobic deterioration and severe fungal infestation.',
    'Extreme risk of mycotoxins (Aflatoxin B1 / Zearalenone) and bacterial pathogens (Listeria).',
    'Severe palatability decline and bovine health hazard.'
  ],
  recommendation: {
    en: 'DO NOT FEED TO ANY DAIRY ANIMALS. Discard visibly moldy and hot silage immediately. Isolate the spoiled sector to prevent fungal spread to adjacent feed.',
    ta: 'எக்காரணம் கொண்டும் மாடுகளுக்கு ஊட்டக் கூடாது! பூஞ்சை பிடித்த பகுதியை முற்றிலும் குப்பையில் எறியுங்கள். மற்ற தீவனத்திற்கு பரவாமல் தடுக்கவும்.',
    hi: 'किसी भी पशु को यह चारा बिल्कुल न खिलाएं! फफूंद लगा साइलेज तुरंत नष्ट करें। इससे मवेशियों में गर्भपात व जहर का खतरा है।',
    kn: 'ಯಾವುದೇ ಹೈನು ರಾಸುಗಳಿಗೆ ಇದನ್ನು ನೀಡಬೇಡಿ! ಬೂಜು ಹಿಡಿದ ಮತ್ತು ಬಿಸಿ ಸೈಲೇಜ್ ಅನ್ನು ತಕ್ಷಣವೇ ತ್ಯಜಿಸಿ. ಶಿಲೀಂಧ್ರ ಹರಡುವುದನ್ನು ತಡೆಯಲು ಪ್ರತ್ಯೇಕಿಸಿ.',
    te: 'ఏ పాడి పశువులకూ ఈ మేతను వేయవద్దు! బూజు పట్టిన మరియు వేడి సైలేజ్‌ను వెంటనే పారవేయండి. ఇతర మేతకు వ్యాపించకుండా వేరు చేయండి.',
    ml: 'ഒരു കാരണവശാലും കന്നുകാലികൾക്ക് നൽകരുത്! പൂപ്പൽ ബാധിച്ച സൈലേജ് ഉടൻ നശിപ്പിക്കുക. മറ്റ് തീറ്റയിലേക്ക് പടരാതിരിക്കാൻ മാറ്റുക.',
    pa: 'ਕਿਸੇ ਵੀ ਦੁਧਾਰੂ ਪਸ਼ੂ ਨੂੰ ਇਹ ਚਾਰਾ ਬਿਲਕੁਲ ਨਾ ਦਿਓ! ਉੱਲੀ ਲੱਗਿਆ ਸਾਈਲੇਜ ਤੁਰੰਤ ਨਸ਼ਟ ਕਰੋ। ਦੂਜੇ ਚਾਰੇ ਨੂੰ ਬਚਾਉਣ ਲਈ ਵੱਖ ਕਰੋ।'
  },
  feeding_action: {
    en: 'Dump contaminated silage in composting pit. Dispatch sample to diagnostic laboratory for mycotoxin verification.',
    ta: 'எச்சரிக்கை: இந்த சைலேஜை உரம் தயாரிக்கும் குழியில் கொட்டவும். ஆய்வகப் பரிசோதனைக்கு உடனே அனுப்பவும்.',
    hi: 'इस चारे को तुरंत फेंकें और पशु चिकित्सा प्रयोगशाला में मायकोटॉक्सिन की जांच करवाएं।',
    kn: 'ಕಲುಷಿತ ಸೈಲೇಜ್ ಅನ್ನು ಗೊಬ್ಬರದ ಹೊಂಡಕ್ಕೆ ಎಸೆಯಿರಿ. ಮೈಕೋಟಾಕ್ಸಿನ್ ಪರೀಕ್ಷೆಗಾಗಿ ಮಾದರಿಯನ್ನು ಪ್ರಯೋಗಾಲಯಕ್ಕೆ ಕಳುಹಿಸಿ.',
    te: 'కలుషితమైన సైలేజ్‌ను కంపోస్ట్ గుంతలో వేయండి. మైకోటాక్సిన్ నిర్ధారణ కోసం ల్యాబ్‌కు నమూనాను పంపండి.',
    ml: 'കേടായ സൈലേജ് കമ്പോസ്റ്റ് കുഴിയിൽ തള്ളുക. മൈക്കോടോക്സിൻ സ്ഥിരീകരണത്തിനായി സാമ്പിൾ ലാബിലേക്ക് അയക്കുക.',
    pa: 'ਦੂਸ਼ਿਤ ਸਾਈਲੇਜ ਨੂੰ ਕੰਪੋਸਟ ਟੋਏ ਵਿੱਚ ਸੁੱਟੋ। ਮਾਈਕੋਟੌਕਸਿਨ ਜਾਂਚ ਲਈ ਲੈਬ ਵਿੱਚ ਨਮੂਨਾ ਭੇਜੋ।'
  },
  lab_referral_required: true,
  lab_referral_reason: 'High-risk fungal contamination detected (Penicillium/Aspergillus suspected). Confirmatory HPLC mycotoxin assay required before herd usage.',
  scientific_disclaimer: 'RAPID PRELIMINARY SCREENING ONLY. Decision support tool. Confirmatory laboratory testing is strongly recommended for high-risk feeds.'
};

export const DEMO_CASE_4_LOW_CONFIDENCE: QualityAssessment = {
  id: 'TEST-DEMO-004-UNCERTAIN',
  batch_id: 'BATCH-GS-2026-05D',
  timestamp: '2026-09-21T09:10:00Z',
  feed_type: 'Grass Silage',
  image_url: 'https://images.unsplash.com/photo-1527842891421-42eec6e703ea?auto=format&fit=crop&w=600&q=80',
  image_quality: {
    is_acceptable: true,
    blur_score: 68,
    brightness_score: 62,
    sample_visibility_score: 65,
    camera_angle: 'steep',
    resolution_ok: true,
    issues: ['Sub-optimal lighting and angle.'],
    instructions: ['Sample image marginally passed minimum threshold. Results carry higher uncertainty.']
  },
  vision_result: {
    mold_detected: false,
    mold_confidence: 0.35,
    foreign_material_detected: false,
    foreign_materials: [],
    visual_quality: 'medium',
    visual_confidence: 0.62,
    color_profile: 'Mottled pale green-yellow with uneven shadows',
    texture_profile: 'Dense fibrous grass stems; ambiguous dark specks',
    particle_characteristics: 'Long irregular grass fibers (25-45mm)',
    observations: [
      'Visual inference uncertain: Uneven lighting creates ambiguous dark specks.',
      'Cannot definitively confirm or rule out early fungal growth from photograph alone.'
    ],
    model_name: 'MobileNetV3-DairyVision'
  },
  sensors: {
    pH: null, // Farmer selected "I don't know"
    moisture_pct: null, // Farmer selected "I don't know"
    temperature_c: 28,
    relative_humidity_pct: null,
    storage_duration_days: 30,
    exposure_hours_after_opening: 6,
    source: 'manual'
  },
  farm_info: {
    farmer_name: 'Lakshmi Devi',
    farm_id: 'FARM-AP-CHITTOOR-019',
    village: 'Punganur, Chittoor, Andhra Pradesh',
    animal_type: 'Indigenous Cow (Desi)',
    animal_count: 5,
    milk_yield_liters_per_day: 38,
    feed_history: 'Bermuda grass & Hybrid Napier silage in plastic drums',
    storage_method: 'Plastic Drum / Bag',
    storage_duration: '30 days',
    batch_id: 'BATCH-GS-2026-05D',
    notes: 'No pH meter available at farm.'
  },
  quality_score: 58,
  risk_level: 'MEDIUM',
  confidence_score: 48,
  confidence_gate: 'UNCERTAIN_LAB_CONFIRMATION',
  contributing_factors: [
    'Missing critical sensors (pH and Moisture are unknown)',
    'Visual analysis confidence is low (62%) due to shadowing',
    'Ambiguous dark spots could not be distinguished between soil debris vs fungal mycelia'
  ],
  key_observations: [
    'ASSESSMENT UNCERTAIN: Critical fermentation indices (pH & moisture) are missing.',
    'Visual inspection alone cannot guarantee safety.',
    'System refuses to declare sample safe without verifying fermentation acidification.'
  ],
  recommendation: {
    en: 'ASSESSMENT UNCERTAIN. The screening cannot reliably classify this feed because pH and moisture are unavailable and visual cues are ambiguous. Laboratory testing or field pH strip test is required before feeding.',
    ta: 'முடிவு நிச்சயமற்றது: pH மற்றும் ஈரப்பதம் தெரியாததால் சரியான முடிவை கணிக்க இயலவில்லை. ஆய்வகத்தில் பரிசோதிப்பது அல்லது pH தாள் மூலம் சரிபார்ப்பது அவசியம்.',
    hi: 'आकलन अनिश्चित है। pH और नमी की जानकारी न होने से सुरक्षा की पुष्टि नहीं हो सकती। लैब में जांच कराना आवश्यक है।',
    kn: 'ಮೌಲ್ಯಮಾಪನ ಅನಿಶ್ಚಿತವಾಗಿದೆ. pH ಮತ್ತು ತೇವಾಂಶ ಲಭ್ಯವಿಲ್ಲದ ಕಾರಣ ಮತ್ತು ದೃಶ್ಯ ಕಲೆಗಳು ಅಸ್ಪಷ್ಟವಾಗಿರುವ ಕಾರಣ, ಆಹಾರ ನೀಡುವ ಮೊದಲು ಲ್ಯಾಬ್ ಪರೀಕ್ಷೆ ಅಗತ್ಯ.',
    te: 'అంచనా అనిశ్చితంగా ఉంది. pH మరియు తేమ వివరాలు లేనందున మరియు ఫోటో అస్పష్టంగా ఉన్నందున, పశువులకు మేపే ముందు ల్యాబ్ పరీక్ష అవసరం.',
    ml: 'വിലയിരുത്തൽ അനിശ്ചിതമാണ്. pH, ഈർപ്പം എന്നിവ ലഭ്യമല്ലാത്തതിനാലും കാഴ്ച അവ്യക്തമായതിനാലും കന്നുകാലികൾക്ക് നൽകുന്നതിന് മുൻപ് ലാബ് പരിശോധന ആവശ്യമാണ്.',
    pa: 'ਮੁਲਾਂਕਣ ਅਨਿਸ਼ਚਿਤ ਹੈ। pH ਅਤੇ ਨਮੀ ਦੀ ਜਾਣਕਾਰੀ ਨਾ ਹੋਣ ਕਰਕੇ ਸੁਰੱਖਿਆ ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋ ਸਕਦੀ। ਪਸ਼ੂਆਂ ਨੂੰ ਚਾਰਨ ਤੋਂ ਪਹਿਲਾਂ ਲੈਬ ਟੈਸਟ ਜ਼ਰੂਰੀ ਹੈ।'
  },
  feeding_action: {
    en: 'Hold feeding for high-producing cows. Obtain a field pH strip (validating pH < 4.4) or dispatch sample to local dairy cooperative lab.',
    ta: 'முக்கிய மாடுகளுக்கு கொடுக்க வேண்டாம். கூட்டுறவு சங்கத்தில் கொடுத்து pH சரிபார்க்கவும்.',
    hi: 'अभी गायों को न दें। पहले pH स्ट्रिप से जांच करें या डेयरी कोऑपरेटिव लैब में दिखाएं।',
    kn: 'ಹೆಚ್ಚು ಹಾಲು ನೀಡುವ ಹಸುಗಳಿಗೆ ನೀಡುವುದನ್ನು ತಡೆಹಿಡಿಯಿರಿ. ಫೀಲ್ಡ್ pH ಪಟ್ಟಿಯೊಂದಿಗೆ ಪರೀಕ್ಷಿಸಿ ಅಥವಾ ಸ್ಥಳೀಯ ಡೈರಿ ಲ್ಯಾಬ್‌ಗೆ ಕಳುಹಿಸಿ.',
    te: 'అధిక పాలిచ్చే ఆవులకు మేపడం ఆపండి. ఫీల్డ్ pH స్ట్రిప్‌తో తనిಖీ చేయండి లేదా స్థానిక పాల సహకార ల్యాబ్‌కు పంపండి.',
    ml: 'കറവപ്പശുക്കൾക്ക് നൽകുന്നത് മാറ്റിവെക്കുക. ഫീൽഡ് pH സ്ട്രിപ്പ് ഉപയോഗിച്ച് പരിശോധിക്കുക അല്ലെങ്കിൽ ലാബിലേക്ക് അയക്കുക.',
    pa: 'ਦੁੱਧ ਦੇਣ ਵਾਲੀਆਂ ਗਾਵਾਂ ਨੂੰ ਹਾਲੇ ਨਾ ਦਿਓ। ਪਹਿਲਾਂ pH ਸਟ੍ਰਿਪ ਨਾਲ ਜਾਂਚ ਕਰੋ ਜਾਂ ਡੇਅਰੀ ਸਹਿਕਾਰੀ ਲੈਬ ਵਿੱਚ ਦਿਖਾਓ।'
  },
  lab_referral_required: true,
  lab_referral_reason: 'Low confidence screening (48%) with missing essential pH/moisture parameters and ambiguous visual spots.',
  scientific_disclaimer: 'RAPID PRELIMINARY SCREENING ONLY. DairyGuard AI strictly refuses to claim safety when confidence is low. Laboratory confirmation recommended.'
};

export const INITIAL_BATCHES: BatchRecord[] = [
  {
    batch_id: 'BATCH-MS-2026-08A',
    feed_type: 'Maize Silage',
    created_date: '2026-08-05',
    storage_start_date: '2026-08-05',
    storage_method: 'Silage Pit',
    village: 'Perundurai, Erode, Tamil Nadu',
    farmer_name: 'Murugan Selvam',
    tests_count: 3,
    latest_quality_score: 92,
    latest_risk_level: 'LOW',
    deterioration_trend: 'STABLE_HEALTHY',
    trend_summary: 'Consistently stable quality over 45 days. Low risk maintained.',
    qr_code_data: 'DAIRYGUARD:BATCH:BATCH-MS-2026-08A:MAIZE_SILAGE',
    alerts_count: 0,
    tests: [DEMO_CASE_1_HEALTHY]
  },
  {
    batch_id: 'BATCH-SS-2026-11B',
    feed_type: 'Sorghum Silage',
    created_date: '2026-07-20',
    storage_start_date: '2026-07-20',
    storage_method: 'Bunker Silo',
    village: 'Maddur, Mandya, Karnataka',
    farmer_name: 'Rajesh Kumar',
    tests_count: 2,
    latest_quality_score: 68,
    latest_risk_level: 'MEDIUM',
    deterioration_trend: 'SLIGHT_DECLINE',
    trend_summary: 'Trend indicates increasing risk: Temperature rose from 24°C to 31°C following bunker opening.',
    qr_code_data: 'DAIRYGUARD:BATCH:BATCH-SS-2026-11B:SORGHUM_SILAGE',
    alerts_count: 1,
    tests: [DEMO_CASE_2_MEDIUM]
  },
  {
    batch_id: 'BATCH-MS-2026-03C',
    feed_type: 'Maize Silage',
    created_date: '2026-06-15',
    storage_start_date: '2026-06-15',
    storage_method: 'Silage Bale / Wrap',
    village: 'Shirol, Kolhapur, Maharashtra',
    farmer_name: 'Anand Varma',
    tests_count: 4,
    latest_quality_score: 34,
    latest_risk_level: 'HIGH',
    deterioration_trend: 'RAPID_DETERIORATION',
    trend_summary: 'Deterioration detected: Quality score dropped from 88 to 72 to 54 to 34 following wrap puncture.',
    qr_code_data: 'DAIRYGUARD:BATCH:BATCH-MS-2026-03C:MAIZE_SILAGE',
    alerts_count: 2,
    tests: [DEMO_CASE_3_HIGH_RISK]
  },
  {
    batch_id: 'BATCH-GS-2026-05D',
    feed_type: 'Grass Silage',
    created_date: '2026-08-20',
    storage_start_date: '2026-08-20',
    storage_method: 'Plastic Drum / Bag',
    village: 'Punganur, Chittoor, Andhra Pradesh',
    farmer_name: 'Lakshmi Devi',
    tests_count: 1,
    latest_quality_score: 58,
    latest_risk_level: 'MEDIUM',
    deterioration_trend: 'INSUFFICIENT_DATA',
    trend_summary: 'Single test with low confidence. Laboratory verification recommended.',
    qr_code_data: 'DAIRYGUARD:BATCH:BATCH-GS-2026-05D:GRASS_SILAGE',
    alerts_count: 1,
    tests: [DEMO_CASE_4_LOW_CONFIDENCE]
  }
];

export const INITIAL_ALERTS: DairyAlert[] = [
  {
    id: 'ALERT-001',
    batch_id: 'BATCH-MS-2026-03C',
    severity: 'CRITICAL',
    title: 'High Risk Fungal Spoilage & Mycotoxin Hazard',
    message: 'Batch BATCH-MS-2026-03C flagged with 94% fungal spore confidence and pH 5.4. Do not feed to lactating herd.',
    timestamp: '2026-09-21T08:50:00Z',
    status: 'active',
    recommended_action: 'Discard moldy crust and dispatch composite sample to diagnostic laboratory.'
  },
  {
    id: 'ALERT-002',
    batch_id: 'BATCH-SS-2026-11B',
    severity: 'WARNING',
    title: 'Potential Deterioration Trend Detected',
    message: 'Batch BATCH-SS-2026-11B shows 7°C temperature rise over 48 hours post opening. Secondary heating in progress.',
    timestamp: '2026-09-20T14:20:00Z',
    status: 'active',
    recommended_action: 'Advance feed face 25cm daily and feed out remaining bunker surface within 12 hours.'
  },
  {
    id: 'ALERT-003',
    batch_id: 'BATCH-GS-2026-05D',
    severity: 'INFO',
    title: 'Laboratory Verification Required (Low Confidence)',
    message: 'Assessment uncertain for Batch BATCH-GS-2026-05D due to missing pH/moisture parameters.',
    timestamp: '2026-09-21T09:15:00Z',
    status: 'active',
    recommended_action: 'Check pH with field strip or dispatch to cooperative verification laboratory.'
  }
];

export const DEFAULT_FARMER_PROFILE: FarmerProfile = {
  farmer_id: 'DG-F-00124',
  farmer_name: 'Gokul Kumar',
  mobile_number: '+91 98421 76543',
  email: 'gokul.dairy@tnmilk.in',
  village: 'Perundurai',
  district: 'Erode',
  state: 'Tamil Nadu',
  preferred_language: 'ta',
  farm_name: 'Sakthi Dairy Farm',
  cattle_count: 18,
  buffalo_count: 6,
  total_livestock: 24,
  dairy_type: 'Crossbred Cow & Murrah Buffalo',
  farm_size_acres: 4.5,
  cooperative: 'Aavin Milk Producers Cooperative Society #402',
  emergency_contact: '+91 94432 10987 (Dr. Senthil, VAS Perundurai)',
  is_demo_account: false
};

export const DEMO_FARMER_PROFILE: FarmerProfile = {
  farmer_id: 'DG-DEMO-001',
  farmer_name: 'DairyGuard Demo Farm',
  mobile_number: '+91 90000 00000',
  email: 'demo@dairyguard.ai',
  village: 'Demo Dairy Cluster',
  district: 'Erode',
  state: 'Tamil Nadu',
  preferred_language: 'en',
  farm_name: 'DairyGuard AI Prototype Dairy Unit',
  cattle_count: 20,
  buffalo_count: 10,
  total_livestock: 30,
  dairy_type: 'Mixed Herd (Sample Data)',
  farm_size_acres: 5.0,
  cooperative: 'DairyGuard AI Evaluation Center',
  emergency_contact: 'Sample Emergency Hotline',
  is_demo_account: true
};

export const INITIAL_ANIMALS: AnimalProfile[] = [
  {
    animal_id: 'COW-001',
    animal_name: 'Lakshmi',
    species: 'Cow',
    breed: 'Jersey Cross (F1)',
    age_years: 4,
    sex: 'Female',
    lactation_stage: '2nd Lactation (Peak)',
    milk_yield_liters_per_day: 14.5,
    last_observation_date: '2026-09-21',
    health_status: 'HEALTHY',
    health_notes: 'Alert demeanor, optimal body condition score (3.25), steady lactation.',
    qr_code_data: 'DAIRYGUARD:ANIMAL:COW-001:LAKSHMI:JERSEY_CROSS',
    image_url: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80',
    milk_history: [
      { date: '2026-09-17', yield_liters: 14.2 },
      { date: '2026-09-18', yield_liters: 14.4 },
      { date: '2026-09-19', yield_liters: 14.6 },
      { date: '2026-09-20', yield_liters: 14.5 },
      { date: '2026-09-21', yield_liters: 14.5 }
    ],
    linked_feed_tests: ['TEST-DEMO-001-HEALTHY'],
    linked_observations: ['ANIMAL-OBS-001'],
    linked_dung_observations: ['DUNG-OBS-001']
  },
  {
    animal_id: 'COW-002',
    animal_name: 'Kaveri',
    species: 'Cow',
    breed: 'Holstein Friesian Cross',
    age_years: 3.5,
    sex: 'Female',
    lactation_stage: '1st Lactation (Mid)',
    milk_yield_liters_per_day: 17.8,
    last_observation_date: '2026-09-20',
    health_status: 'MONITOR',
    health_notes: 'Slightly loose manure recorded. Feeding high-moisture silage; monitor rumen rumination.',
    qr_code_data: 'DAIRYGUARD:ANIMAL:COW-002:KAVERI:HF_CROSS',
    image_url: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80',
    milk_history: [
      { date: '2026-09-17', yield_liters: 18.5 },
      { date: '2026-09-18', yield_liters: 18.2 },
      { date: '2026-09-19', yield_liters: 17.9 },
      { date: '2026-09-20', yield_liters: 17.8 },
      { date: '2026-09-21', yield_liters: 17.8 }
    ],
    linked_feed_tests: ['TEST-DEMO-002-MEDIUM'],
    linked_observations: ['ANIMAL-OBS-002'],
    linked_dung_observations: ['DUNG-OBS-002']
  },
  {
    animal_id: 'BUFFALO-001',
    animal_name: 'Nandi',
    species: 'Buffalo',
    breed: 'Murrah Buffalo',
    age_years: 5,
    sex: 'Female',
    lactation_stage: '3rd Lactation (Steady)',
    milk_yield_liters_per_day: 11.2,
    last_observation_date: '2026-09-19',
    health_status: 'HEALTHY',
    health_notes: 'Good appetite, glossy coat, high milk fat percentage (7.8%).',
    qr_code_data: 'DAIRYGUARD:ANIMAL:BUFFALO-001:NANDI:MURRAH',
    image_url: 'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&w=600&q=80',
    milk_history: [
      { date: '2026-09-17', yield_liters: 11.0 },
      { date: '2026-09-18', yield_liters: 11.2 },
      { date: '2026-09-19', yield_liters: 11.2 },
      { date: '2026-09-20', yield_liters: 11.3 },
      { date: '2026-09-21', yield_liters: 11.2 }
    ],
    linked_feed_tests: ['TEST-DEMO-001-HEALTHY'],
    linked_observations: [],
    linked_dung_observations: []
  },
  {
    animal_id: 'CALF-001',
    animal_name: 'Bala',
    species: 'Calf',
    breed: 'Jersey Cross',
    age_years: 0.5,
    sex: 'Female',
    lactation_stage: 'Weaner Calf',
    milk_yield_liters_per_day: 0,
    last_observation_date: '2026-09-18',
    health_status: 'HEALTHY',
    health_notes: 'Active, healthy weight gain (0.6 kg/day), starter ration ongoing.',
    qr_code_data: 'DAIRYGUARD:ANIMAL:CALF-001:BALA:WEANER',
    image_url: 'https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&w=600&q=80',
    milk_history: [],
    linked_feed_tests: [],
    linked_observations: [],
    linked_dung_observations: []
  }
];

export const INITIAL_ANIMAL_OBSERVATIONS: AnimalObservation[] = [
  {
    id: 'ANIMAL-OBS-001',
    animal_id: 'COW-001',
    animal_name: 'Lakshmi',
    timestamp: '2026-09-20T11:00:00Z',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80',
        view_type: 'side'
      }
    ],
    image_quality: {
      is_acceptable: true,
      blur_score: 92,
      brightness_score: 84,
      sample_visibility_score: 90,
      camera_angle: 'optimal',
      resolution_ok: true,
      issues: [],
      instructions: ['Animal visual frame meets quality standards for screening.']
    },
    visible_features: {
      body_condition_score: 3.25,
      bcs_category: 'optimal',
      posture: 'normal_alert',
      coat_and_skin: 'smooth_glossy',
      eyes_and_muzzle: 'clear_moist',
      swelling_detected: false,
      wounds_detected: false,
      gait_mobility: 'normal'
    },
    preliminary_findings: [
      'Erect ears, alert demeanor, and normal standing posture.',
      'Smooth, shiny hair coat with no focal alopecia or visible lesions.',
      'Clear, bright eyes without visible ocular or nasal discharge.',
      'Body condition score estimated at ~3.25/5.0 (well-proportioned pin and hook bones).'
    ],
    concern_level: 'NORMAL',
    possible_considerations: [
      'Overall visual condition appears aligned with healthy dairy animal in current lactation.'
    ],
    suggested_action: {
      en: 'Visual screening within normal parameters. Continue standard ration balancing, clean drinking water, and dry bedding.',
      ta: 'மாட்டின் உடல்நிலை இயல்பாக உள்ளது. சமச்சீர் தீவனம் மற்றும் சுத்தமான குடிநீர் தொடர்ந்து வழங்கவும்.',
      hi: 'पशु की दृश्य स्थिति सामान्य है। संतुलित आहार, स्वच्छ पानी और नियमित देखभाल जारी रखें।',
      kn: 'ಹಸುವಿನ ಸ್ಥಿತಿ ಸಾಮಾನ್ಯವಾಗಿದೆ. ಸಮತೋಲಿತ ಆಹಾರ ಮತ್ತು ಶುದ್ಧ ನೀರನ್ನು ನೀಡುವುದನ್ನು ಮುಂದುವರಿಸಿ.',
      te: 'పశువు స్థితి సాధారణంగా ఉంది. సమతుల్య ఆహారం మరియు స్వచ్ఛమైన నీటిని అందించడం కొనసాగించండి.',
      ml: 'പശുവിന്റെ ശാരീരിക അവസ്ഥ സാധാരണ നിലയിലാണ്. സമീകൃതാഹാരവും ശുദ്ധജലവും നൽകുന്നത് തുടരുക.',
      pa: 'ਪਸ਼ੂ ਦੀ ਹਾਲਤ ਆਮ ਹੈ। ਸੰਤੁਲਿਤ ਖੁਰਾਕ ਅਤੇ ਸਾਫ਼ ਪਾਣੀ ਦੇਣਾ ਜਾਰੀ ਰੱਖੋ।'
    },
    veterinary_referral_required: false,
    scientific_disclaimer: 'PRELIMINARY DECISION-SUPPORT OBSERVATION ONLY. DairyGuard AI visual screening does not constitute a veterinary diagnosis or pathology confirmation. Always consult a qualified veterinary doctor for treatment or diagnosis.'
  },
  {
    id: 'ANIMAL-OBS-002',
    animal_id: 'COW-002',
    animal_name: 'Kaveri',
    timestamp: '2026-09-20T15:30:00Z',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80',
        view_type: 'side'
      }
    ],
    image_quality: {
      is_acceptable: true,
      blur_score: 86,
      brightness_score: 80,
      sample_visibility_score: 85,
      camera_angle: 'optimal',
      resolution_ok: true,
      issues: [],
      instructions: ['Animal visual frame meets quality standards for screening.']
    },
    visible_features: {
      body_condition_score: 2.85,
      bcs_category: 'optimal',
      posture: 'normal_alert',
      coat_and_skin: 'rough_dull',
      eyes_and_muzzle: 'clear_moist',
      swelling_detected: false,
      wounds_detected: false,
      gait_mobility: 'normal'
    },
    preliminary_findings: [
      'Slightly roughened hair coat along flank; alert demeanour maintained.',
      'Estimated body condition score ~2.85/5.0; mild hollow flank observed.'
    ],
    concern_level: 'MONITOR',
    possible_considerations: [
      'Recent mild loose stool observation may indicate rapid rumen transit or higher ration moisture.'
    ],
    suggested_action: {
      en: 'Monitor manure consistency and rumination. Supplement 1 kg dry chopped straw.',
      ta: 'சாணத்தின் தன்மையை கண்காணிக்கவும். 1 கிலோ உலர் வைக்கோல் சேர்த்து வழங்கவும்.',
      hi: 'गोबर की बनावट पर नजर रखें। 1 किग्रा सूखा भूसा दें।',
      kn: 'ಸಗಣಿ ಗುಣಮಟ್ಟವನ್ನು ಗಮನಿಸಿ. 1 ಕೆಜಿ ಒಣ ಹುಲ್ಲನ್ನು ನೀಡಿ.',
      te: 'పేడ తీరును గమనించండి. 1 కిలో ఎండు గడ్డిని జోడించండి.',
      ml: 'ചാണകത്തിന്റെ അവസ്ഥ ശ്രദ്ധിക്കുക. 1 കിലോ ഉണക്കപ്പുല്ല് നൽകുക.',
      pa: 'ਗੋਹੇ ਦੀ ਹਾਲਤ ਚੈੱਕ ਕਰੋ। 1 ਕਿਲੋ ਸੁੱਕੀ ਤੂੜੀ ਦਿਓ।'
    },
    veterinary_referral_required: false,
    scientific_disclaimer: 'PRELIMINARY DECISION-SUPPORT OBSERVATION ONLY. DairyGuard AI visual screening does not constitute a veterinary diagnosis or pathology confirmation.'
  }
];

export const INITIAL_DUNG_OBSERVATIONS: DungObservation[] = [
  {
    id: 'DUNG-OBS-001',
    animal_id: 'COW-001',
    animal_name: 'Lakshmi',
    batch_id: 'BATCH-MS-2026-08A',
    timestamp: '2026-09-20T11:15:00Z',
    image_url: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80',
    image_quality: {
      is_acceptable: true,
      blur_score: 90,
      brightness_score: 82,
      sample_visibility_score: 92,
      camera_angle: 'optimal',
      resolution_ok: true,
      issues: [],
      instructions: ['Manure sample image is clear and adequate for visual screening.']
    },
    consistency_score: 3,
    consistency_label: 'Score 3 (Optimal Porridge / Custard)',
    color: 'Uniform Olive / Dark Greenish Brown',
    texture: 'Homogeneous, supple consistency with slight concentric rings and gentle central crater.',
    excessive_liquid: false,
    excessive_dryness: false,
    undigested_grain_particles: false,
    mucus_or_sheen: false,
    digestive_implications: [
      'Normal rumen microbial fermentation and balanced volatile fatty acid (VFA) production.',
      'Fiber digestion and passage rate are within ideal ranges for milking dairy cattle.'
    ],
    diet_feed_correlation: 'Aligned with balanced TMR / silage moisture (65%) from Batch BATCH-MS-2026-08A.',
    suggested_action: {
      en: 'Manure score is optimal (Score 3). Maintain current ration proportions and clean feed bunk management.',
      ta: 'சாணத்தின் தரம் மிகச் சிறப்பாக உள்ளது (Score 3). தற்போதைய தீவன முறையைத் தொடரவும்.',
      hi: 'गोबर का स्कोर आदर्श (Score 3) है। वर्तमान आहार जारी रखें।',
      kn: 'ಸಗಣಿಯ ಸ್ಕೋರ್ ಅತ್ಯುತ್ತಮವಾಗಿದೆ (Score 3). ಪ್ರಸ್ತುತ ಆಹಾರ ಪದ್ಧತಿಯನ್ನು ಮುಂದುವರಿಸಿ.',
      te: 'పేడ స్కోరు అద్భుతంగా ఉంది (Score 3). ప్రస్తుత మేత విధానాన్ని కొనసాగించండి.',
      ml: 'ചാണകത്തിന്റെ അവസ്ഥ ഉത്തമമാണ് (Score 3). നിലവിലെ തീറ്റരീതി തുടരുക.',
      pa: 'ਗੋਹੇ ਦਾ ਸਕੋਰ ਬਿਲਕੁਲ ਸਹੀ (Score 3) ਹੈ। ਮੌਜੂਦਾ ਖੁਰਾਕ ਜਾਰੀ ਰੱਖੋ।'
    },
    veterinary_referral_required: false,
    scientific_disclaimer: 'PRELIMINARY VISUAL OBSERVATION ONLY. Fecal consistency screening is an indirect nutritional indicator.'
  },
  {
    id: 'DUNG-OBS-002',
    animal_id: 'COW-002',
    animal_name: 'Kaveri',
    batch_id: 'BATCH-SS-2026-11B',
    timestamp: '2026-09-20T16:00:00Z',
    image_url: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80',
    image_quality: {
      is_acceptable: true,
      blur_score: 84,
      brightness_score: 79,
      sample_visibility_score: 85,
      camera_angle: 'optimal',
      resolution_ok: true,
      issues: [],
      instructions: ['Manure sample image is clear and adequate for visual screening.']
    },
    consistency_score: 2,
    consistency_label: 'Score 2 (Loose / Pasty Consistency)',
    color: 'Light Olive Green to Yellowish',
    texture: 'Loose pad spreading rapidly (<1 inch thick), lacks central mound or rings.',
    excessive_liquid: true,
    excessive_dryness: false,
    undigested_grain_particles: true,
    mucus_or_sheen: false,
    digestive_implications: [
      'Accelerated rumen and intestinal passage rate.',
      'Possible Subacute Ruminal Acidosis (SARA) precursor or excess moisture/soluble protein.'
    ],
    diet_feed_correlation: 'Correlates with wet silage (72% moisture) from Batch BATCH-SS-2026-11B.',
    suggested_action: {
      en: 'Increase dry effective fiber (chopped hay/straw 1–2 kg) and inspect silage dry matter percentage. Avoid sudden concentrate surges.',
      ta: 'சாணம் நீர்த்துப்போய் உள்ளது. உலர் தீவனம் (வைக்கோல் 1-2 கிலோ) சேர்த்து வழங்கவும். சைலேஜ் ஈரப்பதத்தை சரிபார்க்கவும்.',
      hi: 'गोबर पतला है। सूखे चारे (भूसा 1-2 किग्रा) की मात्रा बढ़ाएं और साइलेज की नमी जांचें।',
      kn: 'ಸಗಣಿ ಸಡಿಲವಾಗಿದೆ. ಒಣ ಹುಲ್ಲನ್ನು (1-2 ಕೆಜಿ) ಸೇರಿಸಿ ಮತ್ತು ಸೈಲೇಜ್ ತೇವಾಂಶವನ್ನು ಪರೀಕ್ಷಿಸಿ.',
      te: 'పేడ పల్చగా ఉంది. ఎండు గడ్డి (1-2 కిలోలు) జోడించండి మరియు సైలేజ్ తేమను తనిఖీ చేయండి.',
      ml: 'ചാണകം അയഞ്ഞ നിലയിലാണ്. ഉണക്കപ്പുല്ല് (1-2 കിലോ) ഭക്ഷണത്തിൽ ചേർക്കുക.',
      pa: 'ਗੋਹਾ ਪਤਲਾ ਹੈ। ਸੁੱਕਾ ਚਾਰਾ (ਤੂੜੀ 1-2 ਕਿਲੋ) ਵਧਾਓ ਅਤੇ ਸਾਈਲੇਜ ਦੀ ਨਮੀ ਚੈੱਕ ਕਰੋ।'
    },
    veterinary_referral_required: false,
    scientific_disclaimer: 'PRELIMINARY VISUAL OBSERVATION ONLY. Fecal consistency screening is an indirect nutritional indicator.'
  }
];

export const INITIAL_LAB_REFERRALS: LabReferral[] = [
  {
    referral_id: 'LAB-REF-2026-001',
    test_id: 'TEST-DEMO-003-HIGH-RISK',
    batch_id: 'BATCH-MS-2026-03C',
    farmer_name: 'Anand Varma',
    village: 'Shirol, Kolhapur, Maharashtra',
    reason: 'Severe mold infestation (Penicillium/Aspergillus suspected). Confirmatory HPLC mycotoxin quantification needed.',
    urgency: 'HIGH',
    target_tests: ['HPLC Aflatoxin B1 & M1 carryover panel', 'Zearalenone assay', 'Total VFA Profile (Lactic/Acetic/Butyric)'],
    status: 'PENDING_SAMPLE_COLLECTION',
    created_at: '2026-09-21T08:55:00Z'
  },
  {
    referral_id: 'LAB-REF-2026-002',
    test_id: 'TEST-DEMO-004-UNCERTAIN',
    batch_id: 'BATCH-GS-2026-05D',
    farmer_name: 'Lakshmi Devi',
    village: 'Punganur, Chittoor, Andhra Pradesh',
    reason: 'Screening uncertain due to missing pH and moisture data and ambiguous visual shadowing.',
    urgency: 'MEDIUM',
    target_tests: ['Standard AOAC Moisture & Dry Matter', 'Calibrated Lab Benchtop pH Meter'],
    status: 'DISPATCHED_TO_LAB',
    created_at: '2026-09-21T09:20:00Z'
  }
];


