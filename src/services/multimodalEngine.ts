/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Multimodal AI Fusion Engine & Confidence Gate
 * Combines Computer Vision + Sensors + Farm Metadata + Batch History + NIR
 * Architecture ready for XGBoost / Random Forest / Isolation Forest replacement.
 */

import { 
  FeedType, 
  RiskLevel, 
  LanguageCode,
  VisionAnalysisResult, 
  SensorData, 
  FarmInformation, 
  NIRData, 
  BatchRecord, 
  QualityAssessment 
} from '../types';
import { evaluateSensorFermentation } from './sensorAnalysis';

export interface FusionInput {
  feedType: FeedType;
  visionResult: VisionAnalysisResult;
  sensors: SensorData;
  farmInfo: FarmInformation;
  nir?: NIRData;
  batchHistory?: BatchRecord;
}

export function runMultimodalFusion(input: FusionInput): {
  quality_score: number;
  risk_level: RiskLevel;
  confidence_score: number;
  confidence_gate: QualityAssessment['confidence_gate'];
  contributing_factors: string[];
  key_observations: string[];
  recommendation: Record<LanguageCode, string>;
  feeding_action: Record<LanguageCode, string>;
  lab_referral_required: boolean;
  lab_referral_reason?: string;
  scientific_disclaimer: string;
} {
  const { visionResult, sensors, farmInfo, batchHistory, nir } = input;
  const sensorEval = evaluateSensorFermentation(sensors);

  let penaltyPoints = 0;
  const contributingFactors: string[] = [];
  const keyObservations: string[] = [];

  // --- 1. Vision Features (Weight ~35%) ---
  if (visionResult.mold_detected) {
    penaltyPoints += 45;
    contributingFactors.push('Visual mold indication (hyphae/spores detected)');
    keyObservations.push(`Mold detected: ${visionResult.mold_type || 'Visible fungal colonies'}`);
  } else if (visionResult.visual_quality === 'low') {
    penaltyPoints += 25;
    contributingFactors.push('Poor visual color/texture degradation');
  } else if (visionResult.visual_quality === 'medium') {
    penaltyPoints += 10;
  }

  if (visionResult.foreign_material_detected) {
    penaltyPoints += 15;
    contributingFactors.push('Physical foreign material / bunker wrap remnant');
    keyObservations.push(`Foreign material: ${visionResult.foreign_materials.join(', ')}`);
  }

  keyObservations.push(...visionResult.observations);

  // --- 2. Sensor Features (Weight ~40%) ---
  if (sensors.pH !== null) {
    if (sensors.pH < 4.3) {
      keyObservations.push(`Optimal silage pH (${sensors.pH}): indicates robust lactic acid preservation.`);
    } else if (sensors.pH <= 4.7) {
      penaltyPoints += 15;
      contributingFactors.push(`Slightly elevated pH (${sensors.pH})`);
      keyObservations.push(`Sub-optimal pH (${sensors.pH}): potential clostridial or secondary fermentation.`);
    } else {
      penaltyPoints += 35;
      contributingFactors.push(`High pH (${sensors.pH} > 4.7) indicates failed acidification`);
      keyObservations.push(`Dangerous pH level (${sensors.pH}): severe risk of protein degradation.`);
    }
  }

  if (sensors.temperature_c !== null) {
    if (sensors.temperature_c > 35) {
      penaltyPoints += 25;
      contributingFactors.push(`Elevated temperature (${sensors.temperature_c}°C) indicates active heating`);
      keyObservations.push(`Silage face heating (${sensors.temperature_c}°C): Aerobic deterioration underway.`);
    } else if (sensors.temperature_c > 29) {
      penaltyPoints += 10;
      contributingFactors.push(`Mild heating (${sensors.temperature_c}°C)`);
    } else {
      keyObservations.push(`Normal stable internal temperature (${sensors.temperature_c}°C).`);
    }
  }

  if (sensors.moisture_pct !== null) {
    if (sensors.moisture_pct > 72) {
      penaltyPoints += 15;
      contributingFactors.push(`Excessive moisture (${sensors.moisture_pct}%)`);
      keyObservations.push(`Moisture elevated (${sensors.moisture_pct}%): Increases risk of butyric acid seepage.`);
    } else if (sensors.moisture_pct < 56) {
      penaltyPoints += 15;
      contributingFactors.push(`Inadequate moisture (${sensors.moisture_pct}%) impedes anaerobic compaction`);
      keyObservations.push(`Dry forage (${sensors.moisture_pct}%): Air pockets invite yeast colonies.`);
    } else {
      keyObservations.push(`Moisture in target compaction band (${sensors.moisture_pct}%).`);
    }
  }

  if (sensors.exposure_hours_after_opening !== null && sensors.exposure_hours_after_opening > 24) {
    penaltyPoints += 10;
    contributingFactors.push(`Prolonged air exposure (${sensors.exposure_hours_after_opening} hours)`);
  }

  // --- 3. Batch History & Trend Detection (Weight ~15%) ---
  if (batchHistory && batchHistory.tests.length > 0) {
    const prevTests = batchHistory.tests;
    const lastScore = prevTests[prevTests.length - 1].quality_score;
    if (lastScore < 60) {
      penaltyPoints += 10;
      contributingFactors.push('Historical batch deterioration recorded in previous screening');
    }
  }

  // --- 4. Optional NIR Data (Weight ~10% if available) ---
  if (nir && nir.available) {
    if (nir.mycotoxin_index_ppb && nir.mycotoxin_index_ppb > 20) {
      penaltyPoints += 30;
      contributingFactors.push(`Preliminary NIR indicates potential mycotoxin elevation (~${nir.mycotoxin_index_ppb} ppb)`);
    }
    if (nir.crude_protein_pct && nir.crude_protein_pct < 6.5) {
      contributingFactors.push(`Low crude protein estimate (${nir.crude_protein_pct}%)`);
    }
  }

  // --- Final Quality Score Calculation ---
  let rawScore = Math.max(12, Math.min(96, 95 - penaltyPoints));
  // Round nicely
  const qualityScore = Math.round(rawScore);

  // --- Risk Classification ---
  let riskLevel: RiskLevel = 'LOW';
  if (qualityScore < 50 || visionResult.mold_detected || (sensors.pH && sensors.pH > 4.9)) {
    riskLevel = 'HIGH';
  } else if (qualityScore < 75 || penaltyPoints >= 20) {
    riskLevel = 'MEDIUM';
  }

  // --- Confidence Assessment & Confidence Gate ---
  // Calculates how many multimodal domains contributed
  let domainScore = 0;
  if (visionResult.visual_confidence) domainScore += 35;
  if (sensors.pH !== null) domainScore += 25;
  if (sensors.temperature_c !== null) domainScore += 15;
  if (sensors.moisture_pct !== null) domainScore += 15;
  if (batchHistory && batchHistory.tests.length > 0) domainScore += 10;

  // Check evidence conflict (e.g., visual high quality but high temp and pH)
  const hasConflict = 
    (visionResult.visual_quality === 'high' && sensors.pH && sensors.pH > 5.0) ||
    (!visionResult.mold_detected && sensors.temperature_c && sensors.temperature_c > 38);

  let confidenceScore = Math.min(95, Math.max(35, domainScore));
  if (hasConflict) {
    confidenceScore = Math.max(30, confidenceScore - 25);
    contributingFactors.push('Conflicting multimodal evidence (Visual vs Sensor divergence)');
  }

  let confidenceGate: QualityAssessment['confidence_gate'] = 'HIGH_CONFIDENCE_SCREENING';
  let labReferralRequired = false;
  let labReferralReason: string | undefined = undefined;

  if (confidenceScore < 60 || hasConflict) {
    confidenceGate = 'UNCERTAIN_LAB_CONFIRMATION';
    labReferralRequired = true;
    labReferralReason = 'Assessment uncertain due to conflicting multimodal indicators or missing critical parameters. Laboratory confirmatory testing strongly recommended.';
  } else if (confidenceScore < 75 || (sensors.pH === null && sensors.moisture_pct === null)) {
    confidenceGate = 'MEDIUM_CONFIDENCE_ADDITIONAL_INFO';
    if (riskLevel === 'HIGH') {
      labReferralRequired = true;
      labReferralReason = 'High risk detected without comprehensive pH/temperature verification.';
    }
  } else if (riskLevel === 'HIGH') {
    labReferralRequired = true;
    labReferralReason = 'High risk condition detected: Suspected mold mycelia and/or severe aerobic heating.';
  }

  // --- Multilingual Farmer Advisory & Feeding Actions (All 7 Languages) ---
  let recommendation: Record<LanguageCode, string> = {
    en: 'Feed quality screening indicates satisfactory preservation. Continue standard bunker management and clean face advancement.',
    ta: 'சைலேஜின் தரம் போதுமான அளவில் உள்ளது. வழக்கம்போல சுத்தமான முறையில் வெட்டி மாடுகளுக்கு அளிக்கலாம்.',
    hi: 'साइलेज की गुणवत्ता सामान्य और ठीक है। इसे नियमानुसार दुधारू पशुओं को खिलाया जा सकता है।',
    kn: 'ಸೈಲೇಜ್ ಗುಣಮಟ್ಟದ ತಪಾಸಣೆಯು ತೃಪ್ತಿಕರ ಸಂರಕ್ಷಣೆಯನ್ನು ಸೂಚಿಸುತ್ತದೆ. ಪ್ರಮಾಣಿತ ಬಂಕರ್ ನಿರ್ವಹಣೆಯನ್ನು ಮುಂದುವರಿಸಿ.',
    te: 'సైలేజ్ నాణ్యత స్క్రీనింగ్ సంతృప్తికరమైన సంరక్షణను సూచిస్తుంది. ప్రామాణిక పద్ధతిలో పశువులకు మేపవచ్చు.',
    ml: 'സൈലേജിന്റെ ഗുണനിലവാരം തൃപ്തികരമാണ്. പതിവുപോലെ ശുദ്ധമായ രീതിയിൽ കന്നുകാലികൾക്ക് നൽകാം.',
    pa: 'ਸਾਈਲੇਜ ਦੀ ਗੁਣਵੱਤਾ ਤਸੱਲੀਬਖਸ਼ ਹੈ। ਮਿਆਰੀ ਤਰੀਕੇ ਨਾਲ ਦੁਧਾਰੂ ਪਸ਼ੂਆਂ ਨੂੰ ਚਾਰਿਆ ਜਾ ਸਕਦਾ ਹੈ।'
  };

  let feedingAction: Record<LanguageCode, string> = {
    en: 'Safe for general herd feeding. Monitor face advance daily.',
    ta: 'கறவை மாடுகளுக்கு கொடுக்கலாம். தினமும் காற்று படாமல் பார்த்துக் கொள்ளவும்.',
    hi: 'पशुओं को खिलाने के लिए उपयुक्त है। गड्ढे को खुला न छोड़ें।',
    kn: 'ಸಾಮಾನ್ಯ ಹೈನು ರಾಸುಗಳಿಗೆ ನೀಡಲು ಸುರಕ್ಷಿತ. ಪ್ರತಿದಿನ ಗಾಳಿ ತಗುಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.',
    te: 'సాధారణ పశువులకు మేపడానికి సురక్షితం. ప్రతిరోజూ గాలి తగలకుండా చూసుకోండి.',
    ml: 'സാധാരണ കറവപ്പശുക്കൾക്ക് നൽകാൻ സുരക്ഷിതമാണ്. ദിവസവും വായു കടക്കാതെ സൂക്ഷിക്കുക.',
    pa: 'ਆਮ ਪਸ਼ੂਆਂ ਨੂੰ ਖੁਆਉਣ ਲਈ ਸੁਰੱਖਿਅਤ ਹੈ। ਟੋਏ ਨੂੰ ਜ਼ਿਆਦਾ ਦੇਰ ਖੁੱਲ੍ਹਾ ਨਾ ਛੱਡੋ।'
  };

  if (riskLevel === 'HIGH') {
    recommendation = {
      en: 'DO NOT FEED THIS BATCH TO PREGNANT OR HIGH-YIELDING COWS. Discard visibly moldy and hot crust immediately. Isolate affected clamp section.',
      ta: 'இந்த சைலேஜை சினை மாடுகளுக்கும் அதிக கறவை மாடுகளுக்கும் கொடுக்க வேண்டாம்! பூஞ்சை பிடித்த மற்றும் சூடான பகுதிகளை உடனே அப்புறப்படுத்துங்கள்.',
      hi: 'इस साइलेज को गाभिन या अधिक दूध देने वाली गायों को न खिलाएं! फफूंद लगा व गर्म हिस्सा तुरंत अलग कर फेंक दें।',
      kn: 'ಈ ಸೈಲೇಜ್ ಅನ್ನು ಗರ್ಭಿಣಿ ಅಥವಾ ಹೆಚ್ಚು ಹಾಲು ಕೊಡುವ ಹಸುಗಳಿಗೆ ನೀಡಬೇಡಿ! ಬೂಜು ಹಿಡಿದ ಮತ್ತು ಬಿಸಿಯಾದ ಭಾಗವನ್ನು ತಕ್ಷಣ ತಿರಸ್ಕರಿಸಿ.',
      te: 'ఈ సైలేజ్‌ను చూడి లేదా అధిక పాల దిగుబడి ఇచ్చే ఆవులకు మేపవద్దు! బూజు పట్టిన భాగాన్ని వెంటనే తొలగించండి.',
      ml: 'ഈ സൈലേജ് ഗർഭിണിയായ പശുക്കൾക്കോ കൂടുതൽ പാലുള്ള പശുക്കൾക്കോ നൽകരുത്! പൂപ്പൽ ബാധിച്ച ഭാഗം ഉടൻ നീക്കം ചെയ്യുക.',
      pa: 'ਇਸ ਸਾਈਲੇਜ ਨੂੰ ਗੱਭਣ ਜਾਂ ਵੱਧ ਦੁੱਧ ਦੇਣ ਵਾਲੀਆਂ ਗਾਵਾਂ ਨੂੰ ਨਾ ਖੁਆਓ! ਉੱਲੀ ਲੱਗਿਆ ਹਿੱਸਾ ਤੁਰੰਤ ਹਟਾ ਦਿਓ।'
    };
    feedingAction = {
      en: 'Discard spoiled sections completely. Order laboratory mycotoxin confirmation before further use.',
      ta: 'கெட்டுப்போன பகுதியை முழுவதும் அகற்றவும். ஆய்வகப் பரிசோதனைக்கு மாதிரி அனுப்பவும்.',
      hi: 'खराब चारे को नष्ट करें और पुष्टि के लिए लैब में जांच करवाएं।',
      kn: 'ಹಾಳಾದ ಭಾಗಗಳನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ತ್ಯಜಿಸಿ. ಮುಂದಿನ ಬಳಕೆಗೆ ಮೊದಲು ಲ್ಯಾಬ್ ದೃಢೀಕರಣವನ್ನು ಪಡೆಯಿರಿ.',
      te: 'పాడైన భాగాన్ని పూర్తిగా పారవేయండి. మరింత ఉపయోగం కోసం ల్యాబ్ నిర్ధారణను పొందండి.',
      ml: 'കേടായ ഭാഗം പൂർണ്ണമായും ഒഴിവാക്കുക. ഉപയോഗിക്കുന്നതിന് മുൻപ് ലാബ് പരിശോധന നടത്തുക.',
      pa: 'ਖਰਾਬ ਹਿੱਸੇ ਪੂਰੀ ਤਰ੍ਹਾਂ ਨਸ਼ਟ ਕਰੋ। ਅੱਗੇ ਵਰਤਣ ਤੋਂ ਪਹਿਲਾਂ ਲੈਬ ਟੈਸਟ ਕਰਵਾਓ।'
    };
  } else if (riskLevel === 'MEDIUM') {
    recommendation = {
      en: 'Secondary heating or sub-optimal fermentation detected. Feed out rapidly within 12 hours. Do not allow silage to sit in feeding troughs overnight.',
      ta: 'லேசான சூடு அல்லது ஈரம் காணப்படுகிறது. உடனடியாக 12 மணி நேரத்திற்குள் பயன்படுத்தி விடவும். தீவனத் தொட்டியில் மிச்சம் வைக்க வேண்டாம்.',
      hi: 'हल्की गर्मी या नमी देखी गई है। इसे 12 घंटे के भीतर खिला दें और खुरली में रात भर न छोड़ें।',
      kn: 'ದ್ವಿತೀಯಕ ಬಿಸಿಯಾಗುವುದು ಅಥವಾ ಸಬ್-ಆಪ್ಟಿಮಲ್ ಹುದುಗುವಿಕೆ ಕಂಡುಬಂದಿದೆ. 12 ಗಂಟೆಗಳ ಒಳಗೆ ತ್ವರಿತವಾಗಿ ನೀಡಿ. ರಾತ್ರಿ ತೊಟ್ಟಿಯಲ್ಲಿ ಬಿಡಬೇಡಿ.',
      te: 'తేలికపాటి వేడి లేదా అసమగ్ర కిణ్వ ప్రక్రియ గుర్తించబడింది. 12 గంటలలోపు త్వరగా మేపండి. తొట్టెలో రాత్రిపూట ఉంచవద్దు.',
      ml: 'ചെറിയ ചൂടോ അപൂർണ്ണമായ പുളിപ്പിക്കലോ കാണപ്പെടുന്നു. 12 മണിക്കൂറിനുള്ളിൽ വേഗത്തിൽ നൽകുക. പാത്രത്തിൽ ബാക്കി വെക്കരുത്.',
      pa: 'ਹਲਕੀ ਗਰਮੀ ਜਾਂ ਅਧੂਰਾ ਖਮੀਰੀਕਰਨ ਦੇਖਿਆ ਗਿਆ ਹੈ। 12 ਘੰਟਿਆਂ ਦੇ ਅੰਦਰ ਖੁਆ ਦਿਓ ਅਤੇ ਖੁਰਲੀ ਵਿੱਚ ਰਾਤ ਭਰ ਨਾ ਛੱਡੋ।'
    };
    feedingAction = {
      en: 'Mix with dry roughage/hay. Inspect deeper silage core for heat spread.',
      ta: 'உலர் வைக்கோலுடன் கலந்து கொடுக்கவும். உட்புற வெப்பநிலை மேலும் அதிகரிக்கிறதா என்று கண்காணிக்கவும்.',
      hi: 'सूखे भूसे के साथ मिलाकर दें और गड्ढे की गहराई में तापमान जांचें।',
      kn: 'ಒಣ ಮೇವಿನೊಂದಿಗೆ ಬೆರೆಸಿ ನೀಡಿ. ಆಂತರಿಕ ತಾಪಮಾನ ಹೆಚ್ಚಾಗುತ್ತಿದೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.',
      te: 'ఎండు గడ్డితో కలిపి ఇవ్వండి. లోపలి ఉష్ణోగ్రత పెరుగుతోందా అని గమనించండి.',
      ml: 'ഉണക്കപ്പുല്ലുമായി കലർത്തി നൽകുക. ഉള്ളിലെ താപനില കൂടുന്നുണ്ടോ എന്ന് പരിശോധിക്കുക.',
      pa: 'ਸੁੱਕੇ ਤੂੜੀ/ਹੇਅ ਨਾਲ ਮਿਲਾ ਕੇ ਦਿਓ। ਟੋਏ ਦੇ ਅੰਦਰਲੇ ਤਾਪਮਾਨ ਦੀ ਜਾਂਚ ਕਰੋ।'
    };
  }

  const scientificDisclaimer = 'RAPID PRELIMINARY SCREENING ONLY. DairyGuard AI is an agricultural decision-support tool, not an accredited laboratory replacement. Always consult a licensed veterinarian or state feed laboratory for confirmatory mycotoxin HPLC and nutritional assay.';

  return {
    quality_score: qualityScore,
    risk_level: riskLevel,
    confidence_score: confidenceScore,
    confidence_gate: confidenceGate,
    contributing_factors: contributingFactors,
    key_observations: keyObservations,
    recommendation,
    feeding_action: feedingAction,
    lab_referral_required: labReferralRequired,
    lab_referral_reason: labReferralReason,
    scientific_disclaimer: scientificDisclaimer
  };
}
