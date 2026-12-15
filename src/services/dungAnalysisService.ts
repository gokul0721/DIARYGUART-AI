/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Dung / Manure Visual Screening Service
 */

import { DungObservation, ImageQualityCheck, LanguageCode } from '../types';

export interface DungAnalysisInput {
  animal_id?: string;
  animal_name?: string;
  batch_id?: string;
  image_url: string;
  notes?: string;
  options?: {
    simulateType?: 'score_3_optimal' | 'score_2_loose' | 'score_1_watery' | 'score_4_firm' | 'undigested_grains';
  };
}

export function validateDungImage(imageMeta?: {
  blur?: number;
  brightness?: number;
}): ImageQualityCheck {
  const blurScore = imageMeta?.blur ?? 85;
  const brightnessScore = imageMeta?.brightness ?? 80;

  const issues: string[] = [];
  const instructions: string[] = [];

  if (blurScore < 50) {
    issues.push('Image is blurred. Surface texture details cannot be resolved.');
    instructions.push('Retake with steady camera directly above or angled at manure pad.');
  }

  if (brightnessScore < 40) {
    issues.push('Lighting is too dark to differentiate manure color shades.');
    instructions.push('Capture under daylight or well-lit stall lighting.');
  }

  const isAcceptable = issues.length === 0;
  if (isAcceptable) {
    instructions.push('Manure sample image is clear and adequate for visual screening.');
  }

  return {
    is_acceptable: isAcceptable,
    blur_score: blurScore,
    brightness_score: brightnessScore,
    sample_visibility_score: isAcceptable ? 90 : 55,
    camera_angle: 'optimal',
    resolution_ok: true,
    issues,
    instructions
  };
}

export function analyzeDungImageService(input: DungAnalysisInput): DungObservation {
  const quality = validateDungImage();
  const simType = input.options?.simulateType || 'score_3_optimal';

  let score = 3;
  let label = 'Score 3 (Optimal Porridge / Custard)';
  let color = 'Uniform Olive / Dark Greenish Brown';
  let texture = 'Homogeneous, supple consistency with slight concentric rings and gentle central crater.';
  let excessiveLiquid = false;
  let excessiveDryness = false;
  let undigestedGrains = false;
  let mucusOrSheen = false;
  const digestiveImplications: string[] = [];
  let feedCorrelation = 'Reflects balanced dietary starch, adequate physically effective fiber (peNDF), and healthy rumen transit time (~36-40 hrs).';
  let vetReferral = false;
  let vetReason: string | undefined = undefined;

  if (simType === 'score_3_optimal') {
    score = 3;
    label = 'Score 3 (Optimal Porridge / Custard)';
    color = 'Uniform Olive / Dark Greenish Brown';
    texture = 'Homogeneous, supple consistency with slight concentric rings and gentle central crater.';
    digestiveImplications.push('Normal rumen microbial fermentation and balanced volatile fatty acid (VFA) production.');
    digestiveImplications.push('Fiber digestion and passage rate are within ideal ranges for milking dairy cattle.');
    feedCorrelation = 'Aligned with balanced TMR / silage moisture (60–65%) and appropriate forage-to-concentrate ratio.';
  } else if (simType === 'score_2_loose') {
    score = 2;
    label = 'Score 2 (Loose / Pasty Consistency)';
    color = 'Light Olive Green to Yellowish';
    texture = 'Loose pad spreading rapidly (<1 inch thick), lacks central mound or rings.';
    excessiveLiquid = true;
    digestiveImplications.push('Accelerated rumen and intestinal passage rate.');
    digestiveImplications.push('Possible Subacute Ruminal Acidosis (SARA) precursor or excess moisture/soluble protein.');
    feedCorrelation = 'May correlate with wet silage (>70% moisture) or sudden increase in lush green fodder / concentrates.';
  } else if (simType === 'score_1_watery') {
    score = 1;
    label = 'Score 1 (Watery / Diarrheic)';
    color = 'Pale Yellowish-Grey or Dark Foul-Smelling';
    texture = 'Liquid arcs or splatters with negligible solid structure; gas bubbles or foam visible.';
    excessiveLiquid = true;
    mucusOrSheen = true;
    digestiveImplications.push('Acute gastrointestinal upset, severe ruminal acidosis, or enteritis.');
    digestiveImplications.push('High electrolyte and fluid loss risk if persistent across herd.');
    feedCorrelation = 'High alert: Could be triggered by spoiled/moldy silage, mycotoxin ingestion, or acute grain overload.';
    vetReferral = true;
    vetReason = 'Score 1 liquid diarrhea detected. Immediate veterinary intervention recommended to rule out infectious pathogens or severe acidosis.';
  } else if (simType === 'score_4_firm') {
    score = 4;
    label = 'Score 4 (Thick / Firm Dome)';
    color = 'Dark Brownish Grey';
    texture = 'Stiff, thick dome standing > 2 inches high with pronounced concentric ridges.';
    excessiveDryness = true;
    digestiveImplications.push('Slowed gastrointestinal transit rate.');
    digestiveImplications.push('High coarse fiber or lower moisture intake (common in dry cows or mature grass rations).');
    feedCorrelation = 'Correlates with dry forage, high neutral detergent fiber (NDF), or restricted water availability.';
  } else if (simType === 'undigested_grains') {
    score = 2.5;
    label = 'Score 2.5 (Loose with Visible Undigested Grains)';
    color = 'Speckled Yellowish Olive';
    texture = 'Numerous uncracked or partially digested corn/grain kernels and fiber strands > 0.5 inch.';
    undigestedGrains = true;
    digestiveImplications.push('Significant rumen bypass of fermentable starch without complete enzymatic breakdown.');
    digestiveImplications.push('Impaired rumination or improper mechanical processing of silage kernels.');
    feedCorrelation = 'Silage grain processing score (KPS) may be inadequate, or rumen retention time is too short.';
  }

  const suggestedAction: Record<LanguageCode, string> = {
    en: vetReferral
      ? `Urgent veterinary consultation recommended: ${vetReason || 'Isolate animal and provide fresh electrolyte water.'} Check recent feed batch for mold.`
      : score === 3
      ? 'Manure score is optimal. Maintain current ration proportions and clean feed bunk management.'
      : score < 3
      ? 'Increase dry effective fiber (chopped hay/straw 1–2 kg) and inspect silage dry matter percentage. Avoid sudden concentrate surges.'
      : 'Ensure unlimited clean drinking water access and consider increasing fermented silage moisture or reducing overly mature coarse straw.',
    ta: vetReferral
      ? `அவசர கால்நடை மருத்துவ ஆலோசனை தேவை: ${vetReason || 'மாட்டை தனியாகப் பிரித்து எலக்ட்ரோலைட் நீர் வழங்கவும்.'}`
      : score === 3
      ? 'சாணத்தின் தரம் மிகச் சிறப்பாக உள்ளது (Score 3). தற்போதைய தீவன முறையைத் தொடரவும்.'
      : score < 3
      ? 'சாணம் நீர்த்துப்போய் உள்ளது. உலர் தீவனம் (வைக்கோல் 1-2 கிலோ) சேர்த்து வழங்கவும். சைலேஜ் ஈரப்பதத்தை சரிபார்க்கவும்.'
      : 'சாணம் மிகவும் கெட்டியாக உள்ளது. போதுமான சுத்தமான குடிநீர் கிடைப்பதை உறுதிசெய்யவும்.',
    hi: vetReferral
      ? `पशु चिकित्सक से तत्काल परामर्श लें: ${vetReason || 'पशु को अलग करें और इलेक्ट्रोलाइट पानी दें।'}`
      : score === 3
      ? 'गोबर का स्कोर आदर्श (Score 3) है। वर्तमान आहार जारी रखें।'
      : score < 3
      ? 'गोबर पतला है। सूखे चारे (भूसा 1-2 किग्रा) की मात्रा बढ़ाएं और साइलेज की नमी जांचें।'
      : 'गोबर बहुत कड़ा है। भरपूर स्वच्छ पीने का पानी उपलब्ध कराएं।',
    kn: vetReferral
      ? `ತಕ್ಷಣ ಪಶುವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ: ${vetReason || 'ಹಸುವನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ ಎಲೆಕ್ಟ್ರೋಲೈಟ್ ನೀರನ್ನು ನೀಡಿ.'}`
      : score === 3
      ? 'ಸಗಣಿಯ ಸ್ಕೋರ್ ಅತ್ಯುತ್ತಮವಾಗಿದೆ (Score 3). ಪ್ರಸ್ತುತ ಆಹಾರ ಪದ್ಧತಿಯನ್ನು ಮುಂದುವರಿಸಿ.'
      : score < 3
      ? 'ಸಗಣಿ ಸಡಿಲವಾಗಿದೆ. ಒಣ ಹುಲ್ಲನ್ನು (1-2 ಕೆಜಿ) ಸೇರಿಸಿ ಮತ್ತು ಸೈಲೇಜ್ ತೇವಾಂಶವನ್ನು ಪರೀಕ್ಷಿಸಿ.'
      : 'ಸಗಣಿ ಗಟ್ಟಿಯಾಗಿದೆ. ಸಾಕಷ್ಟು ಶುದ್ಧ ಕುಡಿಯುವ ನೀರು ಲಭ್ಯವಿರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
    te: vetReferral
      ? `వెంటనే పశువైద్యుడిని సంప్రదించండి: ${vetReason || 'పశువును వేరు చేసి ఎలక్ట్రోలైట్ నీటిని అందించండి.'}`
      : score === 3
      ? 'పేడ స్కోరు అద్భుతంగా ఉంది (Score 3). ప్రస్తుత మేత విధానాన్ని కొనసాగించండి.'
      : score < 3
      ? 'పేడ పల్చగా ఉంది. ఎండు గడ్డి (1-2 కిలోలు) జోడించండి మరియు సైలేజ్ తేమను తనిఖీ చేయండి.'
      : 'పేడ గట్టిగా ఉంది. తగినంత స్వచ్ఛమైన త్రాగునీరు అందించండి.',
    ml: vetReferral
      ? `ഉടൻ വെറ്ററിനറി ഡോക്ടറെ കാണിക്കുക: ${vetReason || 'പശുവിനെ മാറ്റിനിർത്തി ഇലക്ട്രോലൈറ്റ് വെള്ളം നൽകുക.'}`
      : score === 3
      ? 'ചാണകത്തിന്റെ അവസ്ഥ ഉത്തമമാണ് (Score 3). നിലവിലെ തീറ്റരീതി തുടരുക.'
      : score < 3
      ? 'ചാണകം അയഞ്ഞ നിലയിലാണ്. ഉണക്കപ്പുല്ല് (1-2 കിലോ) ഭക്ഷണത്തിൽ ചേർക്കുക.'
      : 'ചാണകം കട്ടിയുള്ളതാണ്. ആവശ്യത്തിന് ശുദ്ധജലം ലഭിക്കുന്നുണ്ടെന്ന് ഉറപ്പാക്കുക.',
    pa: vetReferral
      ? `ਤੁਰੰਤ ਪਸ਼ੂ ਡਾਕਟਰ ਦੀ ਸਲਾਹ ਲਵੋ: ${vetReason || 'ਪਸ਼ੂ ਨੂੰ ਵੱਖ ਕਰੋ ਅਤੇ ਓਆਰਐਸ ਪਾਣੀ ਦਿਓ।'}`
      : score === 3
      ? 'ਗੋਹੇ ਦਾ ਸਕੋਰ ਬਿਲਕੁਲ ਸਹੀ (Score 3) ਹੈ। ਮੌਜੂਦਾ ਖੁਰਾਕ ਜਾਰੀ ਰੱਖੋ।'
      : score < 3
      ? 'ਗੋਹਾ ਪਤਲਾ ਹੈ। ਸੁੱਕਾ ਚਾਰਾ (ਤੂੜੀ 1-2 ਕਿਲੋ) ਵਧਾਓ ਅਤੇ ਸਾਈਲੇਜ ਦੀ ਨਮੀ ਚੈੱਕ ਕਰੋ।'
      : 'ਗੋਹਾ ਬਹੁਤ ਸਖ਼ਤ ਹੈ। ਪੀਣ ਲਈ ਕਾਫ਼ੀ ਸਾਫ਼ ਪਾਣੀ ਯਕੀਨੀ ਬਣਾਓ।'
  };

  return {
    id: `DUNG-OBS-${Date.now()}`,
    animal_id: input.animal_id,
    animal_name: input.animal_name,
    batch_id: input.batch_id,
    timestamp: new Date().toISOString(),
    image_url: input.image_url,
    image_quality: quality,
    consistency_score: score,
    consistency_label: label,
    color,
    texture,
    excessive_liquid: excessiveLiquid,
    excessive_dryness: excessiveDryness,
    undigested_grain_particles: undigestedGrains,
    mucus_or_sheen: mucusOrSheen,
    digestive_implications: digestiveImplications,
    diet_feed_correlation: feedCorrelation,
    suggested_action: suggestedAction,
    veterinary_referral_required: vetReferral,
    veterinary_referral_reason: vetReason,
    scientific_disclaimer: 'PRELIMINARY VISUAL OBSERVATION ONLY. Fecal consistency screening is an indirect nutritional indicator and not a microbiological or veterinary diagnostic test. Consult a veterinary professional if symptoms persist.'
  };
}
