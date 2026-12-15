/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Animal Health Preliminary Visual Screening Service
 */

import { AnimalObservation, AnimalConcernLevel, ImageQualityCheck, LanguageCode } from '../types';

export interface AnimalAnalysisInput {
  animal_id: string;
  animal_name: string;
  species: 'Cow' | 'Buffalo' | 'Calf' | 'Other';
  breed?: string;
  age_years?: number;
  lactation_stage?: string;
  milk_yield?: number;
  images: {
    url: string;
    view_type: 'front' | 'side' | 'close_up' | 'general';
  }[];
  notes?: string;
  options?: {
    simulateIssue?: 'none' | 'dull_coat' | 'thin_bcs' | 'ocular_discharge' | 'swelling';
  };
}

export function validateAnimalImage(imageMeta?: {
  blur?: number;
  brightness?: number;
  distance?: 'close' | 'optimal' | 'too_far';
  framing?: 'good' | 'cutoff';
}): ImageQualityCheck {
  const blurScore = imageMeta?.blur ?? 88;
  const brightnessScore = imageMeta?.brightness ?? 82;
  const distance = imageMeta?.distance ?? 'optimal';
  const framing = imageMeta?.framing ?? 'good';

  const issues: string[] = [];
  const instructions: string[] = [];

  if (blurScore < 50) {
    issues.push('High motion blur or camera shake detected.');
    instructions.push('Hold the device firmly or take photo while animal is still.');
  }

  if (brightnessScore < 40) {
    issues.push('Insufficient lighting in barn or shed.');
    instructions.push('Ensure daylight or barn lighting illuminates the animal.');
  } else if (brightnessScore > 95) {
    issues.push('Excessive glare / overexposure.');
    instructions.push('Avoid direct camera flash or midday sun glare into lens.');
  }

  if (distance === 'too_far') {
    issues.push('Animal is too distant from lens for structural inspection.');
    instructions.push('Safely move closer (2–3 meters) for full side or face view.');
  }

  if (framing === 'cutoff') {
    issues.push('Critical anatomical regions partially cut off from frame.');
    instructions.push('Frame full torso, flank, and facial profile.');
  }

  const isAcceptable = issues.length === 0;
  if (isAcceptable) {
    instructions.push('Animal visual frame meets quality standards for screening.');
  }

  return {
    is_acceptable: isAcceptable,
    blur_score: blurScore,
    brightness_score: brightnessScore,
    sample_visibility_score: distance === 'optimal' && framing === 'good' ? 90 : 60,
    camera_angle: distance === 'optimal' ? 'optimal' : 'partial',
    resolution_ok: true,
    issues,
    instructions
  };
}

export function analyzeAnimalImageService(input: AnimalAnalysisInput): AnimalObservation {
  const quality = validateAnimalImage();
  const issue = input.options?.simulateIssue || 'none';

  let bcs = 3.25;
  let bcsCategory: 'thin' | 'optimal' | 'overconditioned' = 'optimal';
  let posture: 'normal_alert' | 'dull_depressed' | 'arched_back' | 'reluctant_to_stand' = 'normal_alert';
  let coat: 'smooth_glossy' | 'rough_dull' | 'hair_loss' | 'lumps_detected' | 'visible_wounds' = 'smooth_glossy';
  let eyes: 'clear_moist' | 'sunken' | 'ocular_discharge' | 'nasal_discharge' = 'clear_moist';
  let swelling = false;
  let swellingLocation: string | undefined = undefined;
  let wounds = false;
  let woundsDesc: string | undefined = undefined;
  let gait: 'normal' | 'slight_limp' | 'recumbent' = 'normal';
  let concernLevel: AnimalConcernLevel = 'NORMAL';
  const preliminaryFindings: string[] = [];
  const possibleConsiderations: string[] = [];
  let vetReferral = false;
  let vetReason: string | undefined = undefined;

  if (issue === 'none') {
    preliminaryFindings.push('Erect ears, alert demeanor, and normal standing posture.');
    preliminaryFindings.push('Smooth, shiny hair coat with no focal alopecia or visible lesions.');
    preliminaryFindings.push('Clear, bright eyes without visible ocular or nasal discharge.');
    preliminaryFindings.push('Body condition score estimated at ~3.25/5.0 (well-proportioned pin and hook bones).');
    possibleConsiderations.push('Overall visual condition appears aligned with healthy dairy animal in current lactation.');
    concernLevel = 'NORMAL';
  } else if (issue === 'thin_bcs') {
    bcs = 2.25;
    bcsCategory = 'thin';
    preliminaryFindings.push('Prominent spinous processes, hook and pin bones visibly demarcated (BCS ~2.25).');
    preliminaryFindings.push('Ribcage ridges visible under coat; slight hollow flank appearance.');
    possibleConsiderations.push('Negative energy balance during early-to-peak lactation or inadequate dry matter intake.');
    possibleConsiderations.push('Sub-optimal silage energy density or insufficient concentrate supplementation.');
    concernLevel = 'ATTENTION_RECOMMENDED';
    vetReferral = true;
    vetReason = 'Low body condition score (BCS 2.25) during active milking. Veterinary nutritional review advised.';
  } else if (issue === 'dull_coat') {
    coat = 'rough_dull';
    bcs = 2.75;
    preliminaryFindings.push('Roughened, coarse hair coat lacking natural gloss and natural oiling.');
    preliminaryFindings.push('Mild focal flaking along dorsal ridge; alert demeanor maintained.');
    possibleConsiderations.push('Potential subclinical mineral/vitamin trace deficiency (zinc, copper, vitamin A).');
    possibleConsiderations.push('Recent mild stress, parasite burden, or low dietary fatty acid intake.');
    concernLevel = 'MONITOR';
  } else if (issue === 'ocular_discharge') {
    eyes = 'ocular_discharge';
    posture = 'dull_depressed';
    preliminaryFindings.push('Visible watery/mucoid discharge from inner canthus of left eye.');
    preliminaryFindings.push('Mild blepharospasm (partial eye squinting); slightly depressed ear carriage.');
    possibleConsiderations.push('Early infectious bovine keratoconjunctivitis (pinkeye) or environmental dust/fly irritation.');
    concernLevel = 'ATTENTION_RECOMMENDED';
    vetReferral = true;
    vetReason = 'Ocular discharge detected. Veterinary clinical examination recommended to rule out infectious keratoconjunctivitis.';
  } else if (issue === 'swelling') {
    swelling = true;
    swellingLocation = 'Left lower hock / fetlock joint area';
    gait = 'slight_limp';
    preliminaryFindings.push('Focal soft-tissue enlargement/swelling observed in lower limb joint margin.');
    preliminaryFindings.push('Favoring contralateral limb during weight-bearing stance.');
    possibleConsiderations.push('Traumatic injury, abrasive barn floor friction, or joint inflammation (arthritis/cellulitis).');
    concernLevel = 'VETERINARY_CONSULTATION_RECOMMENDED';
    vetReferral = true;
    vetReason = 'Localized limb swelling with asymmetric stance. Qualified veterinarian must physically palpate and examine.';
  }

  const suggestedAction: Record<LanguageCode, string> = {
    en: vetReferral
      ? `Attention indicated: ${vetReason || 'Consult a qualified local veterinarian for physical clinical assessment.'} Monitor milk yield daily.`
      : 'Visual screening within normal parameters. Continue standard ration balancing, clean drinking water, and dry bedding.',
    ta: vetReferral
      ? `கால்நடை மருத்துவர் ஆலோசனை பரிந்துரைக்கப்படுகிறது: ${vetReason || 'உடனடியாக உள்ளூர் கால்நடை மருத்துவரை அணுகி பரிசோதிக்கவும்.'}`
      : 'மாட்டின் உடல்நிலை இயல்பாக உள்ளது. சமச்சீர் தீவனம் மற்றும் சுத்தமான குடிநீர் தொடர்ந்து வழங்கவும்.',
    hi: vetReferral
      ? `पशु चिकित्सक परामर्श आवश्यक: ${vetReason || 'कृपया स्थानीय पशु चिकित्सक से संपर्क करें और जांच कराएं।'}`
      : 'पशु की दृश्य स्थिति सामान्य है। संतुलित आहार, स्वच्छ पानी और नियमित देखभाल जारी रखें।',
    kn: vetReferral
      ? `ಪಶುವೈದ್ಯರ ಸಮಾಲೋಚನೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ: ${vetReason || 'ದಯವಿಟ್ಟು ಸ್ಥಳೀಯ ಪಶುವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ ತಪಾಸಣೆ ಮಾಡಿಸಿ.'}`
      : 'ಹಸುವಿನ ಸ್ಥಿತಿ ಸಾಮಾನ್ಯವಾಗಿದೆ. ಸಮತೋಲಿತ ಆಹಾರ ಮತ್ತು ಶುದ್ಧ ನೀರನ್ನು ನೀಡುವುದನ್ನು ಮುಂದುವರಿಸಿ.',
    te: vetReferral
      ? `పశువైద్యుని సంప్రదింపు సిఫార్సు చేయబడింది: ${vetReason || 'దయచేసి స్థానిక పశువైద్యుడిని సంప్రదించండి.'}`
      : 'పశువు స్థితి సాధారణంగా ఉంది. సమతుల్య ఆహారం మరియు స్వచ్ఛమైన నీటిని అందించడం కొనసాగించండి.',
    ml: vetReferral
      ? `വെറ്ററിനറി ഡോക്ടറുടെ പരിശോധന ശുപാർശ ചെയ്യുന്നു: ${vetReason || 'ദയവായി വെറ്ററിനറി ഡോക്ടറെ കണ്ട് പരിശോധിക്കുക.'}`
      : 'പശുവിന്റെ ശാരീരിക അവസ്ഥ സാധാരണ നിലയിലാണ്. സമീകൃതാഹാരവും ശുദ്ധജലവും നൽകുന്നത് തുടരുക.',
    pa: vetReferral
      ? `ਪਸ਼ੂ ਡਾਕਟਰ ਦੀ ਸਲਾਹ ਜ਼ਰੂਰੀ: ${vetReason || 'ਕਿਰਪਾ ਕਰਕੇ ਨੇੜਲੇ ਪਸ਼ੂ ਡਾਕਟਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।'}`
      : 'ਪਸ਼ੂ ਦੀ ਹਾਲਤ ਆਮ ਹੈ। ਸੰਤੁਲਿਤ ਖੁਰਾਕ ਅਤੇ ਸਾਫ਼ ਪਾਣੀ ਦੇਣਾ ਜਾਰੀ ਰੱਖੋ।'
  };

  return {
    id: `ANIMAL-OBS-${Date.now()}`,
    animal_id: input.animal_id,
    animal_name: input.animal_name,
    timestamp: new Date().toISOString(),
    images: input.images,
    image_quality: quality,
    visible_features: {
      body_condition_score: bcs,
      bcs_category: bcsCategory,
      posture,
      coat_and_skin: coat,
      eyes_and_muzzle: eyes,
      swelling_detected: swelling,
      swelling_location: swellingLocation,
      wounds_detected: wounds,
      wounds_description: woundsDesc,
      gait_mobility: gait
    },
    preliminary_findings: preliminaryFindings,
    concern_level: concernLevel,
    possible_considerations: possibleConsiderations,
    suggested_action: suggestedAction,
    veterinary_referral_required: vetReferral,
    veterinary_referral_reason: vetReason,
    scientific_disclaimer: 'PRELIMINARY DECISION-SUPPORT OBSERVATION ONLY. DairyGuard AI visual screening does not constitute a veterinary diagnosis or pathology confirmation. Always consult a qualified veterinary doctor for treatment or diagnosis.'
  };
}
