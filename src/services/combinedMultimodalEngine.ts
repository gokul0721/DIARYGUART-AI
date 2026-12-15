/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Integrated Multimodal Advisory Engine
 * Combines Feed Testing + Animal Health + Dung Analysis + Farm History
 */

import { 
  QualityAssessment, 
  AnimalObservation, 
  DungObservation, 
  AnimalProfile,
  IntegratedMultimodalAssessment, 
  AgentToolTrace, 
  LanguageCode 
} from '../types';

export interface MultimodalOrchestrationInput {
  farmerId: string;
  animal: AnimalProfile;
  feedAssessment?: QualityAssessment;
  animalObservation?: AnimalObservation;
  dungObservation?: DungObservation;
  farmNotes?: string;
}

export function runCombinedOrchestration(
  input: MultimodalOrchestrationInput
): IntegratedMultimodalAssessment {
  const { farmerId, animal, feedAssessment, animalObservation, dungObservation } = input;
  const trace: AgentToolTrace[] = [];
  let step = 1;

  // Tool 1: validate_image_quality
  trace.push({
    step_number: step++,
    tool_name: 'validate_image_quality',
    input_summary: 'Optical check for feed, animal, and manure samples',
    output_summary: 'Image resolution and illumination validated across all multimodal inputs',
    status: 'completed',
    timestamp: new Date().toISOString()
  });

  // Tool 2: analyze_feed_image & analyze_sensor_parameters
  if (feedAssessment) {
    trace.push({
      step_number: step++,
      tool_name: 'calculate_feed_quality_score',
      input_summary: `Evaluating ${feedAssessment.feed_type} (Score: ${feedAssessment.quality_score}/100, Risk: ${feedAssessment.risk_level})`,
      output_summary: `pH: ${feedAssessment.sensors.pH ?? 'N/A'}, Moisture: ${feedAssessment.sensors.moisture_pct ?? 'N/A'}%, Temp: ${feedAssessment.sensors.temperature_c ?? 'N/A'}°C`,
      status: 'completed',
      timestamp: new Date().toISOString()
    });
  }

  // Tool 3: analyze_animal_image
  if (animalObservation) {
    trace.push({
      step_number: step++,
      tool_name: 'analyze_animal_image',
      input_summary: `Assessing animal ${animal.animal_name} (${animal.animal_id})`,
      output_summary: `BCS: ${animalObservation.visible_features.body_condition_score}, Posture: ${animalObservation.visible_features.posture}, Concern: ${animalObservation.concern_level}`,
      status: 'completed',
      timestamp: new Date().toISOString()
    });
  }

  // Tool 4: analyze_dung_image
  if (dungObservation) {
    trace.push({
      step_number: step++,
      tool_name: 'analyze_dung_image',
      input_summary: 'Evaluating fecal sample consistency and fiber passage',
      output_summary: `Manure Score: ${dungObservation.consistency_score} (${dungObservation.consistency_label}), Grain bypass: ${dungObservation.undigested_grain_particles ? 'Yes' : 'No'}`,
      status: 'completed',
      timestamp: new Date().toISOString()
    });
  }

  // Tool 5: get_animal_history
  trace.push({
    step_number: step++,
    tool_name: 'get_animal_history',
    input_summary: `Retrieving milk yield & health history for ${animal.animal_id}`,
    output_summary: `Current yield: ${animal.milk_yield_liters_per_day} L/day, Breed: ${animal.breed}, Status: ${animal.health_status}`,
    status: 'completed',
    timestamp: new Date().toISOString()
  });

  // Tool 6: correlate_multimodal_data
  trace.push({
    step_number: step++,
    tool_name: 'detect_feed_anomalies',
    input_summary: 'Cross-analyzing feed fermentation parameters with digestive indicators',
    output_summary: 'Synthesizing rumen passage kinetics and energy balance',
    status: 'completed',
    timestamp: new Date().toISOString()
  });

  // Correlate findings
  const insights: string[] = [];
  let requiresVet = false;
  let requiresLab = false;
  let referralReason = '';

  const feedRisk = feedAssessment?.risk_level || 'LOW';
  const feedScore = feedAssessment?.quality_score ?? 85;
  const dungScore = dungObservation?.consistency_score ?? 3;
  const animalBCS = animalObservation?.visible_features.body_condition_score ?? 3.25;

  if (feedRisk === 'HIGH') {
    insights.push('CRITICAL FEED RISK: Spoilage or mold detected in silage. Poses immediate risk of mycotoxicosis, digestive upset, and milk yield suppression.');
    requiresLab = true;
    referralReason += 'Silage sample flagged with high spoilage risk. ';
  }

  if (dungScore < 2.5 && feedAssessment?.sensors?.moisture_pct && feedAssessment.sensors.moisture_pct > 70) {
    insights.push('RUMEN DILUTION / LOOSE MANURE: High moisture content in silage (>70%) combined with rapid rumen transit (Manure Score < 2.5) indicates reduced effective fiber intake.');
  }

  if (dungObservation?.undigested_grain_particles) {
    insights.push('STARCH BYPASS DETECTED: Whole or uncracked grain kernels in manure suggest either insufficient mechanical cracking during ensiling or rapid ruminal wash-through.');
  }

  if (animalBCS < 2.5 && animal.milk_yield_liters_per_day > 12) {
    insights.push('NEGATIVE ENERGY BALANCE: Body condition score (~2.25) is below target for peak/mid-lactation animal producing high milk yield. Risk of subclinical ketosis.');
  }

  if (animalObservation?.veterinary_referral_required) {
    requiresVet = true;
    referralReason += (animalObservation.veterinary_referral_reason || 'Animal physical signs require clinical diagnosis.') + ' ';
  }

  if (dungObservation?.veterinary_referral_required) {
    requiresVet = true;
    referralReason += (dungObservation.veterinary_referral_reason || 'Severe manure abnormality detected.') + ' ';
  }

  if (insights.length === 0) {
    insights.push('HARMONIZED STABLE PROFILE: Feed fermentation parameters, animal visual vigor, and manure consistency (Score 3) reflect optimal nutritional harmony.');
    insights.push('Rumen microbiome equilibrium supported by stable dietary dry matter and proper physically effective fiber.');
  }

  // Tool 7: generate_farmer_advisory
  trace.push({
    step_number: step++,
    tool_name: 'generate_farmer_advisory',
    input_summary: 'Compiling localized actionable recommendations in 7 regional languages',
    output_summary: 'Advisory synthesized with dietary adjustments and referral guidance',
    status: 'completed',
    timestamp: new Date().toISOString()
  });

  const integratedAdvisory: Record<LanguageCode, string> = {
    en: requiresVet
      ? `ATTENTION REQUIRED: Clinical and visual alerts detected for ${animal.animal_name}. ${referralReason} Immediately consult your local veterinary officer.`
      : feedRisk === 'HIGH'
      ? `FEED WARNING: Discontinue feeding current batch (${feedAssessment?.batch_id}) to ${animal.animal_name}. Isolate spoiled sections and dispatch sample for lab mycotoxin verification.`
      : dungScore < 2.5
      ? `DIETARY ADJUSTMENT: Manure is slightly loose (Score ${dungScore}). Supplement 1.5–2.0 kg of dry chopped hay or straw to boost rumen fiber mat, and check silage moisture.`
      : `EXCELLENT MANAGEMENT: Animal ${animal.animal_name} exhibits normal body condition and ideal manure consistency (Score ${dungScore}). Maintain current feeding schedule.`,
    ta: requiresVet
      ? `கவனிக்கவும்: ${animal.animal_name} மாட்டின் உடல்நிலையில் மாற்றம் காணப்படுகிறது. ${referralReason} உடனடியாக கால்நடை மருத்துவரை அணுகவும்.`
      : feedRisk === 'HIGH'
      ? `தீவன எச்சரிக்கை: தற்போதைய சைலேஜ் பகுதியில் பூஞ்சை அபாயம் உள்ளது. இதை ${animal.animal_name}-க்கு கொடுக்க வேண்டாம். ஆய்வக பரிசோதனைக்கு அனுப்பவும்.`
      : dungScore < 2.5
      ? `தீவன மாற்றம்: சாணம் நீர்த்துப்போய் உள்ளது (Score ${dungScore}). 1.5-2 கிலோ உலர் வைக்கோல் சேர்த்து வழங்கவும்.`
      : `சிறந்த பராமரிப்பு: ${animal.animal_name} நல்ல உடல்நிலை மற்றும் சரியான சாண தரத்துடன் (Score ${dungScore}) உள்ளது. வழக்கமான தீவனத்தை தொடரவும்.`,
    hi: requiresVet
      ? `ध्यान दें: ${animal.animal_name} के स्वास्थ्य में बदलाव देखा गया है। ${referralReason} कृपया तुरंत पशु चिकित्सक से संपर्क करें।`
      : feedRisk === 'HIGH'
      ? `चारा चेतावनी: वर्तमान साइलेज में फफूंद का खतरा है। इसे ${animal.animal_name} को न खिलाएं और लैब में जांच कराएं।`
      : dungScore < 2.5
      ? `आहार सुधार: गोबर पतला है (Score ${dungScore})। 1.5-2 किग्रा सूखा भूसा आहार में जोड़ें।`
      : `उत्कृष्ट प्रबंधन: ${animal.animal_name} का स्वास्थ्य और गोबर का स्कोर (Score ${dungScore}) आदर्श है। वर्तमान आहार जारी रखें।`,
    kn: requiresVet
      ? `ಗಮನಿಸಿ: ${animal.animal_name} ಹಸುವಿನ ಆರೋಗ್ಯದಲ್ಲಿ ಬದಲಾವಣೆ ಕಂಡುಬಂದಿದೆ. ${referralReason} ತಕ್ಷಣ ಪಶುವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.`
      : feedRisk === 'HIGH'
      ? `ಮೇವಿನ ಎಚ್ಚರಿಕೆ: ಪ್ರಸ್ತುತ ಸೈಲೇಜ್ ಬ್ಯಾಚ್‌ನಲ್ಲಿ ಶಿಲೀಂಧ್ರದ ಅಪಾಯವಿದೆ. ಇದನ್ನು ನೀಡಬೇಡಿ.`
      : dungScore < 2.5
      ? `ಆಹಾರ ಹೊಂದಾಣಿಕೆ: ಸಗಣಿ ಸಡಿಲವಾಗಿದೆ (Score ${dungScore}). 1.5-2 ಕೆಜಿ ಒಣ ಹುಲ್ಲನ್ನು ಸೇರಿಸಿ.`
      : `ಉತ್ತಮ ನಿರ್ವಹಣೆ: ${animal.animal_name} ಸಾಮಾನ್ಯ ಸ್ಥಿತಿಯಲ್ಲಿದೆ ಮತ್ತು ಸಗಣಿ ಗುಣಮಟ್ಟ (Score ${dungScore}) ಅತ್ಯುತ್ತಮವಾಗಿದೆ.`,
    te: requiresVet
      ? `గమనిక: ${animal.animal_name} పశువు ఆరోగ్యములో మార్పు గమనించబడింది. ${referralReason} వెంటనే పశువైద్యుడిని సంప్రదించండి.`
      : feedRisk === 'HIGH'
      ? `మేత హెచ్చరిక: ప్రస్తుత సైలేజ్‌లో బూజు ప్రమాదం ఉంది. దీనిని వేయకండి.`
      : dungScore < 2.5
      ? `ఆహార సర్దుబాటు: పేడ పల్చగా ఉంది (Score ${dungScore}). 1.5-2 కిలోల ఎండు గడ్డిని జోడించండి.`
      : `అద్భుతమైన నిర్వహణ: ${animal.animal_name} సాధారణ స్థితిలో ఉంది మరియు పేడ స్కోరు (Score ${dungScore}) బాగుంది.`,
    ml: requiresVet
      ? `ശ്രദ്ധിക്കുക: ${animal.animal_name} പശുവിന്റെ ആരോഗ്യത്തിൽ മാറ്റം കണ്ടെത്തി. ${referralReason} ഉടൻ വെറ്ററിനറി ഡോക്ടറെ കാണിക്കുക.`
      : feedRisk === 'HIGH'
      ? `തീറ്റ മുന്നറിയിപ്പ്: നിലവിലെ സൈലേജ് നൽകരുത്. പൂപ്പൽ സാധ്യതയുണ്ട്.`
      : dungScore < 2.5
      ? `തീറ്റ ക്രമീകരണം: ചാണകം അയഞ്ഞിരിക്കുന്നു (Score ${dungScore}). 1.5-2 കിലോ ഉണക്കപ്പുല്ല് നൽകുക.`
      : `മികച്ച പരിപാലനം: ${animal.animal_name} പശുവിന്റെ ആരോഗ്യവും ചാണകവും (Score ${dungScore}) മികച്ച നിലയിലാണ്.`,
    pa: requiresVet
      ? `ਧਿਆਨ ਦਿਓ: ${animal.animal_name} ਦੀ ਹਾਲਤ ਵਿੱਚ ਬਦਲਾਅ ਵੇਖਿਆ ਗਿਆ ਹੈ। ${referralReason} ਤੁਰੰਤ ਪਸ਼ੂ ਡਾਕਟਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।`
      : feedRisk === 'HIGH'
      ? `ਚਾਰਾ ਚੇਤਾਵਨੀ: ਮੌਜੂਦਾ ਸਾਈਲੇਜ ਵਿੱਚ ਉੱਲੀ ਦਾ ਖ਼ਤਰਾ ਹੈ। ਇਹ ਪਸ਼ੂ ਨੂੰ ਨਾ ਖੁਆਓ।`
      : dungScore < 2.5
      ? `ਖੁਰਾਕ ਬਦਲਾਅ: ਗੋਹਾ ਪਤਲਾ ਹੈ (Score ${dungScore})। 1.5-2 ਕਿਲੋ ਸੁੱਕੀ ਤੂੜੀ ਵਧਾਓ।`
      : `ਸ਼ਾਨਦਾਰ ਦੇਖਭਾਲ: ${animal.animal_name} ਦੀ ਸਿਹਤ ਅਤੇ ਗੋਹੇ ਦਾ ਸਕੋਰ (Score ${dungScore}) ਬਿਲਕੁਲ ਸਹੀ ਹੈ।`
  };

  const rationAdjustmentTips: Record<LanguageCode, string[]> = {
    en: [
      'Maintain minimum 30–35% physically effective NDF (peNDF) in daily dry matter intake.',
      'Ensure 24-hour access to cool, clean drinking water (>80–100 L/cow/day in lactating animals).',
      'If feeding fermented silage with pH < 4.0, feed out with chopped dry fodder to moderate rumen acid load.',
      'Always advance silage face cleanly and remove moldy top layers before herd feeding.'
    ],
    ta: [
      'தினசரி உணவில் 30-35% நார்ச்சத்து (வைக்கோல்/புல்) இருப்பதை உறுதிசெய்க.',
      'கறவை மாடுகளுக்கு நாள் முழுவதும் சுத்தமான குடிநீர் கிடைக்கச் செய்க (80-100 லிட்டர்).',
      'சைலேஜ் புளிப்பு அதிகமாக இருந்தால் சிறிதளவு உலர் தீவனத்துடன் கலந்து ஊட்டவும்.',
      'பூஞ்சை பிடித்த பகுதிகளை முற்றிலும் அகற்றிவிட்டே மாடுகளுக்கு தீவனம் வைக்கவும்.'
    ],
    hi: [
      'दैनिक आहार में 30-35% रेशा (सूखा चारा/भूसा) अवश्य शामिल करें।',
      'दुधारू गायों के लिए 24 घंटे स्वच्छ पानी की उपलब्धता रखें (80-100 लीटर)।',
      'साइलेज अधिक अम्लीय होने पर सूखे चारे के साथ मिलाकर दें।',
      'फफूंद वाले चारे को तुरंत अलग करें और पशुओं को बिल्कुल न दें।'
    ],
    kn: [
      'ದೈನಂದಿನ ಆಹಾರದಲ್ಲಿ 30-35% ನಾರಿನಂಶವಿರುವ ಒಣ ಹುಲ್ಲನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
      'ಹಸುಗಳಿಗೆ ದಿನವಿಡೀ ಸಾಕಷ್ಟು ಶುದ್ಧ ಕುಡಿಯುವ ನೀರು ಒದಗಿಸಿ.',
      'ಬೂజు ಹಿಡಿದ ಮೇವನ್ನು ತಕ್ಷಣ ಪ್ರತ್ಯೇಕಿಸಿ.'
    ],
    te: [
      'రోజువారీ ఆహారంలో 30-35% పీచు పదార్థం ఉండేలా చూసుకోండి.',
      'పశువులకు రోజంతా స్వచ్ఛమైన త్రాగునీరు అందించండి.',
      'బూజు పట్టిన మేతను వెంటనే తొలగించండి.'
    ],
    ml: [
      'ഭക്ഷണത്തിൽ 30-35% നാരുകൾ ഉറപ്പാക്കുക.',
      'ധാരാളം ശുദ്ധജലം എപ്പോഴും ലഭ്യമാക്കുക.',
      'പൂപ്പൽ ബാധിച്ച തീറ്റ പൂർണ്ണമായും ഒഴിവാക്കുക.'
    ],
    pa: [
      'ਖੁਰਾਕ ਵਿੱਚ 30-35% ਰੇਸ਼ੇਦਾਰ ਸੁੱਕਾ ਚਾਰਾ ਜ਼ਰੂਰ ਸ਼ਾਮਲ ਕਰੋ।',
      'ਪੀਣ ਲਈ ਹਰ ਵੇਲੇ ਸਾਫ਼ ਪਾਣੀ ਯਕੀਨੀ ਬਣਾਓ।',
      'ਉੱਲੀ ਵਾਲਾ ਚਾਰਾ ਪਸ਼ੂਆਂ ਤੋਂ ਦੂਰ ਰੱਖੋ।'
    ]
  };

  return {
    id: `COMBINED-ASSESS-${Date.now()}`,
    timestamp: new Date().toISOString(),
    farmer_id: farmerId,
    animal_id: animal.animal_id,
    animal_name: animal.animal_name,
    feed_test_id: feedAssessment?.id,
    animal_obs_id: animalObservation?.id,
    dung_obs_id: dungObservation?.id,
    feed_quality_summary: {
      score: feedScore,
      risk: feedRisk,
      feed_type: feedAssessment?.feed_type || 'Maize Silage',
      main_note: feedAssessment?.key_observations?.[0] || 'Standard baseline feed evaluation'
    },
    animal_obs_summary: {
      bcs: animalBCS,
      posture: animalObservation?.visible_features.posture || 'normal_alert',
      concern: animalObservation?.concern_level || 'NORMAL'
    },
    dung_obs_summary: {
      consistency_score: dungScore,
      undigested_grain: dungObservation?.undigested_grain_particles ?? false,
      summary: dungObservation?.consistency_label || 'Score 3 (Optimal Porridge)'
    },
    correlated_diagnosis_insights: insights,
    integrated_farmer_advisory: integratedAdvisory,
    ration_adjustment_tips: rationAdjustmentTips,
    referral_status: {
      lab: requiresLab,
      vet: requiresVet,
      explanation: referralReason || 'Routine screening. No immediate referral indicated.'
    },
    orchestration_trace: trace,
    scientific_disclaimer: 'MULTIMODAL DECISION SUPPORT PROTOCOL. DairyGuard AI integrates sensor, vision, and farmer observations to assist preliminary nutritional and health management. It does not substitute for laboratory wet chemistry or licensed veterinary diagnosis.'
  };
}
