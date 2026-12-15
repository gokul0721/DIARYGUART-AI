/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Agricultural Knowledge Base & RAG Engine
 */

import { KnowledgeArticle } from '../types';

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'kb-ph-fermentation',
    category: 'pH',
    title: 'Silage pH as a Prime Indicator of Fermentation Quality',
    summary: 'Optimal maize silage pH ranges between 3.8 and 4.2. High pH indicates clostridial fermentation and spoilage risk.',
    content: `In high-quality silage preservation, lactic acid bacteria convert water-soluble carbohydrates into lactic acid rapidly under anaerobic conditions. This drives the pH down below 4.2 within the first 3 to 7 days.
    
1. Good Maize Silage: pH 3.8 – 4.2. Clean acidic scent, excellent preservation, minimal dry matter loss.
2. Moderate Quality / Transitional: pH 4.3 – 4.7. Slower fermentation, possible secondary fermentation.
3. Spoilage / Clostridial Danger: pH > 4.8. Clostridium bacteria thrive, producing butyric acid and protein breakdown into ammonia. Risk of toxic amines and poor feed intake.`,
    farmer_tips: [
      'Always measure pH from deep inside the silage clamp, not just the exposed surface crust.',
      'If pH is above 4.8, do not feed to pregnant cows or high-yielding milking animals.',
      'Check silo sealing: oxygen ingress is the most common reason for elevated pH.'
    ],
    scientific_benchmarks: {
      'Ideal Maize Silage pH': '3.8 – 4.2',
      'Ideal Sorghum Silage pH': '4.0 – 4.4',
      'Ideal Grass Silage pH': '4.2 – 4.6',
      'Danger Level': '> 4.8'
    },
    language_translations: {
      ta: {
        title: 'சைலேஜ் pH மற்றும் நொதித்தல் தரம்',
        summary: 'சோள சைலேஜில் pH அளவு 3.8 முதல் 4.2 வரை இருப்பது மிகச் சிறந்தது. 4.8 க்கு மேல் இருந்தால் அது கெட்டுப்போகும் அபாயம் உள்ளது.',
        farmer_tips: [
          'சைலேஜ் கட்டியின் உட்பகுதியிலிருந்து மாதிரி எடுத்து pH பார்க்கவும்.',
          'pH 4.8 க்கு மேல் இருந்தால் சினை மாடுகளுக்கும் கறவை மாடுகளுக்கும் கொடுக்க வேண்டாம்.',
          'காற்று உள்ளே செல்லாதவாறு படுதா நன்கு மூடப்பட்டிருப்பதை உறுதி செய்யுங்கள்.'
        ]
      },
      hi: {
        title: 'साइलेज का pH और किण्वन गुणवत्ता',
        summary: 'मक्का साइलेज का आदर्श pH 3.8 से 4.2 के बीच होना चाहिए। 4.8 से अधिक pH खराब होने का संकेत है।',
        farmer_tips: [
          'साइलेज के अंदरूनी हिस्से से नमूना लेकर pH की जांच करें।',
          'यदि pH 4.8 से अधिक है तो दुधारू या गाभिन गायों को यह साइलेज न खिलाएं।',
          'सुनिश्चित करें कि साइलेज गड्ढे में हवा बिल्कुल न जाए।'
        ]
      }
    }
  },
  {
    id: 'kb-temperature-heating',
    category: 'Temperature',
    title: 'Aerobic Deterioration & Silage Face Heating',
    summary: 'Internal silage temperature should not exceed ambient temperature by more than 5°C to 8°C. Temperatures above 32°C indicate active aerobic spoilage.',
    content: `When a silo is opened for daily feeding, atmospheric oxygen infiltrates the face. Dormant yeasts and acetic acid bacteria awaken and metabolize residual sugars and fermentation acids, generating heat.
    
- Normal well-consolidated silage: Internal temperature 20°C – 28°C (near ambient).
- Warning stage: 30°C – 35°C indicates rapid yeast proliferation.
- Dangerous aerobic breakdown: > 38°C indicates mold growth, protein denaturation (Maillard reaction), and significant energy loss.`,
    farmer_tips: [
      'Maintain a clean, straight feed face using a sharp knife or silage grab.',
      'Advance feed face at least 15–20 cm daily in winter, and 25–30 cm daily in tropical/summer conditions.',
      'Discard warm, steaming silage crust; do not mix it into the Total Mixed Ration (TMR).'
    ],
    scientific_benchmarks: {
      'Stable Internal Temp': 'Ambient + 0 to 5°C',
      'Aerobic Spoilage Threshold': '> 32°C',
      'Severe Protein Damage': '> 42°C'
    },
    language_translations: {
      ta: {
        title: 'சைலேஜ் சூடாதல் மற்றும் காற்று புகுதல்',
        summary: 'சைலேஜின் உட்புற வெப்பநிலை 30°C க்கு மேல் அதிகரித்தால் பூஞ்சை மற்றும் ஈஸ்ட் உருவாகிறது என்று பொருள்.',
        farmer_tips: [
          'தினமும் சமமாக வெட்டி எடுக்கவும், மேல்பகுதி சரிந்து விழாமல் பார்த்துக் கொள்ளவும்.',
          'வெப்பமாக இருக்கும் மேல்புறக் கழிவுகளை மாடுகளுக்குப் போடாமல் அப்புறப்படுத்தவும்.',
          'கோடைக் காலத்தில் தினமும் 20 முதல் 30 செ.மீ வரை வெட்டி பயன்படுத்த வேண்டும்.'
        ]
      },
      hi: {
        title: 'साइलेज का गर्म होना और हवा का असर',
        summary: 'साइलेज का तापमान 30°C से अधिक होना उसमें फफूंद और खराब बैक्टीरिया के पनपने का संकेत है।',
        farmer_tips: [
          'साइलेज को हमेशा सीधा काटकर निकालें ताकि हवा अंदर न पहुंचे।',
          'गर्म और भाप फेंकते साइलेज को दुधारू पशुओं के चारे में बिल्कुल न मिलाएं।',
          'गर्मियों में साइलेज की सामने की परत को तेजी से उपयोग करें।'
        ]
      }
    }
  },
  {
    id: 'kb-moisture-guidelines',
    category: 'Moisture',
    title: 'Moisture Window for Optimal Compaction & Fermentation',
    summary: 'Optimal moisture for maize silage is 62%–68% (32%–38% Dry Matter). Dry silage resists packing; excessively wet silage produces leachate and butyric acid.',
    content: `Moisture determines how tightly forage can be compacted to eliminate oxygen pockets.
    
- Below 60% Moisture (>40% DM): Too dry. Impossible to compact thoroughly; trapped air pockets trigger Aspergillus and Penicillium molds.
- 62% – 68% Moisture (Optimal): Maximum lactic fermentation efficiency, optimal silage aroma and palatability.
- Above 72% Moisture (<28% DM): Excessive moisture encourages clostridial growth, produces foul-smelling butyric acid, and drains valuable nutrients as silage effluent.`,
    farmer_tips: [
      'Perform the simple "squeeze test": Squeeze a handful of chopped forage tightly for 20 seconds. If free moisture drips through fingers, it is >75% (too wet). If ball holds shape without dripping, it is ~65% (ideal). If ball springs open immediately, it is <60% (too dry).',
      'For plastic bag or drum silage, ensure moisture is strictly below 68% to avoid bag rupture from gas pressure.'
    ],
    scientific_benchmarks: {
      'Optimal Moisture Range': '62% – 68%',
      'Dry Matter (DM) Target': '32% – 38%',
      'Under-dry Danger': '< 60% moisture (Mold risk)',
      'Over-wet Danger': '> 72% moisture (Clostridial risk)'
    },
    language_translations: {
      ta: {
        title: 'சைலேஜ் ஈரப்பதம் மற்றும் அழுத்தும் முறை',
        summary: 'சோள சைலேஜுக்கு 62% முதல் 68% வரை ஈரப்பதம் மிகச் சிறந்தது. அதிக ஈரம் இருந்தால் அழுகிவிடும், குறைந்த ஈரம் இருந்தால் பூஞ்சை பிடிக்கும்.',
        farmer_tips: [
          'கைப்பிடி அளவு எடுத்து இறுக்கிப் பிடியுங்கள்: தண்ணீர் சொட்டினால் அதிக ஈரம்; உருண்டையாக நின்றால் சரியான பதம்.',
          'ஈரப்பதம் குறைவாக இருந்தால் காற்று புகுந்து வெள்ளை பூஞ்சை உருவாகும்.'
        ]
      },
      hi: {
        title: 'साइलेज में नमी का सही प्रतिशत',
        summary: 'मक्का साइलेज में 62% से 68% नमी सबसे उपयुक्त है। ज्यादा नमी से सड़न और कम नमी से फफूंद लगती है।',
        farmer_tips: [
          'मुट्ठी में दबाकर देखें: अगर पानी टपकता है तो नमी ज्यादा है; अगर ठोस गोला बन जाए तो नमी बिल्कुल सही है।',
          'अगर साइलेज बहुत सूखा है तो हवा के कारण उसमें सफेद फफूंद लग सकती है।'
        ]
      }
    }
  },
  {
    id: 'kb-mold-mycotoxins',
    category: 'Mold',
    title: 'Visual Mold Types and Mycotoxin Risks for Cattle',
    summary: 'White, blue-green, and red/pink molds indicate different fungal colonies. Some produce dangerous aflatoxins and vomitoxins.',
    content: `Mold colonies destroy forage energy, reduce dry matter intake by up to 25%, and can produce mycotoxins that harm bovine liver function and reproductive health.
    
- White Mold (Geotrichum, Mucor, Rhizopus): Common on dry exposed faces. Moderate risk, reduces palatability.
- Blue / Green Mold (Penicillium roqueforti): Often tolerates acidic environments. Produces roquefortine C and PR toxin.
- Red / Pink Mold (Fusarium spp.): Produces Zearalenone (causes reproductive failure, swollen vulva, abortions) and Deoxynivalenol / DON (causes feed refusal and ruminal inflammation).
- Olive-green / Yellowish-green powder (Aspergillus flavus): Serious concern for Aflatoxin B1, which carries over into milk as Aflatoxin M1.`,
    farmer_tips: [
      'NEVER blend visibly moldy crust into the daily ration. Throw it completely away.',
      'If milk yield suddenly drops by 10–20% without fever, inspect silage face for hidden mold lenses.',
      'Send suspicious samples to an accredited analytical laboratory for HPLC mycotoxin screening.'
    ],
    scientific_benchmarks: {
      'FSSAI Milk Aflatoxin M1 Limit': '0.5 ppb (micrograms/kg)',
      'Feed Aflatoxin B1 Safe Limit': '< 20 ppb for dairy cows',
      'DON Safe Threshold': '< 1.0 ppm'
    },
    language_translations: {
      ta: {
        title: 'பூஞ்சை வகைகள் மற்றும் நச்சுத்தன்மை ஆபத்துகள்',
        summary: 'வெள்ளை, பச்சை அல்லது இளஞ்சிவப்பு நிறப் பூஞ்சைகள் நச்சுக்களை உருவாக்குகின்றன. இது பாலில் நச்சு கலக்க வழிவகுக்கும்.',
        farmer_tips: [
          'பூஞ்சை பிடித்த சைலேஜ் பகுதியை முழுமையாக அப்புறப்படுத்துங்கள்; மாடுகளுக்கு ஊட்டக் கூடாது.',
          'திடீரென பால் அளவு குறைந்தால் அல்லது மடிநோய் அதிகரித்தால் தீவனப் பூஞ்சையை பரிசோதிக்கவும்.',
          'அதிக சந்தேகம் இருந்தால் உடனடியாக மாதிரி எடுத்து ஆய்வகத்திற்கு அனுப்பவும்.'
        ]
      },
      hi: {
        title: 'फफूंद के प्रकार और मायकोटॉक्सिन का खतरा',
        summary: 'सफेद, हरी या गुलाबी फफूंद चारे में जहर पैदा कर सकती है जो दूध के जरिए मनुष्यों तक भी पहुंच सकता है।',
        farmer_tips: [
          'फफूंद लगे हिस्से को पूरी तरह से फेंक दें, उसे अच्छे चारे के साथ कभी न मिलाएं।',
          'यदि अचानक दूध उत्पादन गिर जाए या गर्भपात की समस्या हो, तो साइलेज की जांच तुरंत कराएं।',
          'गंभीर मामलों में प्रमाणित लैब से एफ्लाटॉक्सिन की जांच करवाएं।'
        ]
      }
    }
  },
  {
    id: 'kb-lab-referral-guidelines',
    category: 'Laboratory testing',
    title: 'When to Dispatch Samples for Confirmatory Laboratory Testing',
    summary: 'DairyGuard AI provides rapid preliminary screening. Confirmatory lab tests are mandatory for mycotoxin HPLC quantification and critical herd health disputes.',
    content: `A rapid screening tool serves as a sentinel system to alert farmers early. However, chemical wet chemistry and high-performance chromatography in accredited diagnostic labs remain the benchmark for legal compliance, toxin quantification, and veterinary toxicology.
    
Triggers for Lab Referral:
1. DairyGuard confidence assessment flags "Uncertain" due to conflicting sensor & visual signals.
2. Silage temperature > 35°C accompanied by visible fungal hyphae.
3. Unexplained milk aflatoxin M1 rejection at cooperative collection center.
4. Suspected botulism or listeria in high-moisture baled silage.`,
    farmer_tips: [
      'Collect composite samples from 5 different points of the bunker face, excluding the top 15 cm spoiled crust.',
      'Pack sample into an airtight plastic bag, squeeze out air, and keep chilled on ice packs during transit.',
      'Dispatch within 24 hours to prevent post-sampling secondary fermentation.'
    ],
    scientific_benchmarks: {
      'Lab Turnaround Time': '24 – 72 hours',
      'Core Lab Tests': 'AOAC Moisture, pH meter, HPLC Mycotoxin Panel, VFA Profile'
    },
    language_translations: {
      ta: {
        title: 'ஆய்வகப் பரிசோதனைக்கான வழிகாட்டுதல்கள்',
        summary: 'டெய்ரிகார்ட் ஏஐ என்பது உடனடி ஆரம்பகட்ட சோதனைக் கருவி மட்டுமே. சந்தேகம் வலுக்கும்போது அரசு அல்லது அங்கீகரிக்கப்பட்ட ஆய்வகத்தில் பரிசோதிப்பது அவசியம்.',
        farmer_tips: [
          'பல்வேறு 5 இடங்களிலிருந்து கொஞ்சம் கொஞ்சமாக எடுத்து கலக்கவும்.',
          'காற்று புகாத பிளாஸ்டிக் பையில் காற்று நீக்கி அடைத்து, குளிர்ந்த நிலையில் ஆய்வகத்திற்கு கொண்டு செல்லவும்.',
          '24 மணி நேரத்திற்குள் ஆய்வகத்தில் ஒப்படைக்க வேண்டும்.'
        ]
      },
      hi: {
        title: 'प्रयोगशाला परीक्षण के नियम',
        summary: 'डेयरीगार्ड एआई प्रारंभिक जांच प्रणाली है। अधिक जोखिम होने पर पशु चिकित्सा लैब में पूर्ण जांच अवश्य कराएं।',
        farmer_tips: [
          'साइलेज के 5 अलग-अलग बिंदुओं से नमूने लेकर मिलाएं।',
          'हवा निकालकर प्लास्टिक बैग में सील करें और आइस पैक के साथ लैब भेजें।',
          'नमूना निकालने के 24 घंटे के अंदर लैब में जमा करवाएं।'
        ]
      }
    }
  }
];

export function searchKnowledgeBase(query: string, category?: string): KnowledgeArticle[] {
  const normalizedQuery = query.toLowerCase().trim();
  return KNOWLEDGE_ARTICLES.filter(article => {
    const matchesCategory = !category || article.category.toLowerCase() === category.toLowerCase();
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      article.title.toLowerCase().includes(normalizedQuery) ||
      article.summary.toLowerCase().includes(normalizedQuery) ||
      article.content.toLowerCase().includes(normalizedQuery) ||
      article.category.toLowerCase().includes(normalizedQuery) ||
      article.farmer_tips.some(t => t.toLowerCase().includes(normalizedQuery))
    );
  });
}
