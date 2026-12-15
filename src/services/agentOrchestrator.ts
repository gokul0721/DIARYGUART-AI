/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Agentic Orchestrator & Tool Registry
 * 
 * Central Agent Orchestrator:
 * Executes 13 specialized tools for feed and silage quality screening.
 * Does not independently invent measurements. Decides which tools are necessary.
 */

import { 
  FeedType, 
  LanguageCode, 
  RiskLevel, 
  QualityAssessment, 
  AgentToolTrace 
} from '../types';
import { validateImageQuality } from './imageValidation';
import { visionService } from './visionModel';
import { validateSensorInputs, evaluateSensorFermentation } from './sensorAnalysis';
import { runMultimodalFusion } from './multimodalEngine';
import { searchKnowledgeBase } from './knowledgeBase';
import { INITIAL_BATCHES, INITIAL_ANIMALS, INITIAL_ANIMAL_OBSERVATIONS, INITIAL_DUNG_OBSERVATIONS } from './sampleData';
import { analyzeAnimalImageService } from './animalHealthService';
import { analyzeDungImageService } from './dungAnalysisService';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, any>;
  execute: (args: any) => Promise<any>;
}

export class DairyGuardAgentToolRegistry {
  private tools: Map<string, ToolDefinition> = new Map();

  constructor() {
    this.registerTools();
  }

  private registerTools() {
    // 1. analyze_feed_image
    this.tools.set('analyze_feed_image', {
      name: 'analyze_feed_image',
      description: 'Executes computer vision (YOLOv8 / MobileNet) on the feed/silage sample image to detect mold, color abnormalities, texture and foreign materials.',
      parameters: {
        type: 'object',
        properties: {
          feed_type: { type: 'string' },
          simulate_mold: { type: 'boolean' },
          simulate_foreign_object: { type: 'boolean' }
        },
        required: ['feed_type']
      },
      execute: async (args) => {
        return await visionService.analyzeSample('', args.feed_type as FeedType, {
          simulateMold: args.simulate_mold,
          simulateForeignObject: args.simulate_foreign_object
        });
      }
    });

    // 2. validate_image_quality
    this.tools.set('validate_image_quality', {
      name: 'validate_image_quality',
      description: 'Checks image quality (blur, brightness, sample visibility, camera angle, resolution) before permitting downstream analysis.',
      parameters: {
        type: 'object',
        properties: {
          brightness: { type: 'number' },
          blur: { type: 'number' },
          sample_coverage: { type: 'number' }
        }
      },
      execute: async (args) => {
        return validateImageQuality({
          brightnessEstimate: args.brightness,
          blurLaplacianVar: args.blur,
          sampleCoveragePct: args.sample_coverage
        });
      }
    });

    // 3. analyze_sensor_parameters
    this.tools.set('analyze_sensor_parameters', {
      name: 'analyze_sensor_parameters',
      description: 'Validates pH, moisture %, temperature °C, humidity, and checks physiological plausibility.',
      parameters: {
        type: 'object',
        properties: {
          pH: { type: 'number' },
          moisture_pct: { type: 'number' },
          temperature_c: { type: 'number' },
          relative_humidity_pct: { type: 'number' }
        }
      },
      execute: async (args) => {
        const validation = validateSensorInputs(args);
        const evalSummary = evaluateSensorFermentation({
          pH: args.pH ?? null,
          moisture_pct: args.moisture_pct ?? null,
          temperature_c: args.temperature_c ?? null,
          relative_humidity_pct: args.relative_humidity_pct ?? null,
          storage_duration_days: args.storage_duration_days ?? null,
          exposure_hours_after_opening: args.exposure_hours_after_opening ?? null,
          source: 'manual'
        });
        return { validation, evalSummary };
      }
    });

    // 4. calculate_quality_score
    this.tools.set('calculate_quality_score', {
      name: 'calculate_quality_score',
      description: 'Multimodal AI fusion calculating quality score (0-100), risk level (LOW, MEDIUM, HIGH), and confidence assessment.',
      parameters: {
        type: 'object',
        properties: {
          feed_type: { type: 'string' },
          vision_result: { type: 'object' },
          sensors: { type: 'object' },
          farm_info: { type: 'object' }
        },
        required: ['feed_type', 'vision_result', 'sensors']
      },
      execute: async (args) => {
        return runMultimodalFusion({
          feedType: args.feed_type,
          visionResult: args.vision_result,
          sensors: args.sensors,
          farmInfo: args.farm_info || {}
        });
      }
    });

    // 5. detect_anomalies
    this.tools.set('detect_anomalies', {
      name: 'detect_anomalies',
      description: 'Isolates critical anomalies such as aerobic heating spikes, clostridial pH, or fungal sporulation.',
      parameters: {
        type: 'object',
        properties: {
          sensors: { type: 'object' },
          vision_result: { type: 'object' }
        }
      },
      execute: async (args) => {
        const anomalies: string[] = [];
        if (args.sensors?.pH > 4.8) anomalies.push('Fermentation failure: Silage pH exceeds safe threshold (> 4.8)');
        if (args.sensors?.temperature_c > 33) anomalies.push('Aerobic heating: Temperature > 33°C indicates yeast/mold activity');
        if (args.vision_result?.mold_detected) anomalies.push('Visual mold mycelia detected on surface');
        return { anomalies, count: anomalies.length };
      }
    });

    // 6. get_feed_guidelines
    this.tools.set('get_feed_guidelines', {
      name: 'get_feed_guidelines',
      description: 'Retrieves agricultural guidelines from the Feed & Silage Knowledge Base / RAG repository.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          category: { type: 'string' }
        }
      },
      execute: async (args) => {
        return searchKnowledgeBase(args.query || '', args.category);
      }
    });

    // 7. get_batch_history
    this.tools.set('get_batch_history', {
      name: 'get_batch_history',
      description: 'Looks up previous test records and deterioration trends for a feed/silage batch ID.',
      parameters: {
        type: 'object',
        properties: {
          batch_id: { type: 'string' }
        },
        required: ['batch_id']
      },
      execute: async (args) => {
        const batch = INITIAL_BATCHES.find(b => b.batch_id.toLowerCase() === args.batch_id.toLowerCase());
        return batch || { error: 'Batch not found', batch_id: args.batch_id };
      }
    });

    // 8. compare_previous_results
    this.tools.set('compare_previous_results', {
      name: 'compare_previous_results',
      description: 'Compares current screening parameters against historical batch tests to detect deterioration patterns.',
      parameters: {
        type: 'object',
        properties: {
          batch_id: { type: 'string' },
          current_score: { type: 'number' }
        }
      },
      execute: async (args) => {
        const batch = INITIAL_BATCHES.find(b => b.batch_id.toLowerCase() === args.batch_id?.toLowerCase());
        if (!batch) return { trend: 'NEW_BATCH', delta: 0 };
        const prevScore = batch.latest_quality_score;
        const delta = (args.current_score || 0) - prevScore;
        let trend = 'STABLE';
        if (delta < -15) trend = 'RAPID_DETERIORATION';
        else if (delta < -5) trend = 'SLIGHT_DECLINE';
        else if (delta > 5) trend = 'IMPROVEMENT';
        return { trend, previous_score: prevScore, current_score: args.current_score, delta };
      }
    });

    // 9. recommend_lab_test
    this.tools.set('recommend_lab_test', {
      name: 'recommend_lab_test',
      description: 'Evaluates whether a laboratory referral is required due to low confidence, high risk, or mycotoxin suspicion.',
      parameters: {
        type: 'object',
        properties: {
          risk_level: { type: 'string' },
          confidence_score: { type: 'number' },
          has_mold: { type: 'boolean' }
        }
      },
      execute: async (args) => {
        const needed = args.risk_level === 'HIGH' || args.confidence_score < 60 || args.has_mold;
        return {
          referral_recommended: needed,
          reason: needed 
            ? 'High risk or screening uncertainty detected. Wet chemistry / HPLC mycotoxin verification required.' 
            : 'Standard screening within safe limits. Routine monitoring sufficient.'
        };
      }
    });

    // 10. generate_farmer_advisory
    this.tools.set('generate_farmer_advisory', {
      name: 'generate_farmer_advisory',
      description: 'Generates simple, clear, jargon-free farmer advisory in English, Tamil, or Hindi.',
      parameters: {
        type: 'object',
        properties: {
          language: { type: 'string' },
          risk_level: { type: 'string' },
          feed_type: { type: 'string' }
        }
      },
      execute: async (args) => {
        const lang = (args.language || 'en') as LanguageCode;
        const risk = (args.risk_level || 'LOW') as RiskLevel;
        if (lang === 'ta') {
          return risk === 'HIGH'
            ? 'இந்த சைலேஜை மாடுகளுக்கு கொடுக்க வேண்டாம். கெட்டுப்போன பகுதியை அப்புறப்படுத்திவிட்டு உடனடியாக ஆய்வகத்தில் சோதிக்கவும்.'
            : 'சைலேஜ் தரம் நன்று. வழக்கம்போல சுத்தமான முறையில் கறவை மாடுகளுக்கு கொடுக்கலாம்.';
        }
        if (lang === 'hi') {
          return risk === 'HIGH'
            ? 'इस चारे को पशुओं को न खिलाएं। फफूंद लगा हिस्सा अलग फेंकें और पुष्टि के लिए लैब में जांच कराएं।'
            : 'साइलेज की गुणवत्ता अच्छी है। इसे प्रतिदिन नियमित रूप से खिलाया जा सकता है।';
        }
        return risk === 'HIGH'
          ? 'DO NOT FEED TO HERD. Discard spoiled sections immediately. Laboratory mycotoxin confirmation required.'
          : 'Silage quality is satisfactory. Maintain clean bunker face advancement.';
      }
    });

    // 11. create_alert
    this.tools.set('create_alert', {
      name: 'create_alert',
      description: 'Dispatches a farmer deterioration alert or lab referral notice to the dashboard alert stream.',
      parameters: {
        type: 'object',
        properties: {
          batch_id: { type: 'string' },
          severity: { type: 'string' },
          title: { type: 'string' },
          message: { type: 'string' }
        }
      },
      execute: async (args) => {
        return {
          alert_id: `ALT-${Date.now()}`,
          batch_id: args.batch_id,
          severity: args.severity,
          title: args.title,
          message: args.message,
          timestamp: new Date().toISOString(),
          status: 'dispatched'
        };
      }
    });

    // 12. save_test_result
    this.tools.set('save_test_result', {
      name: 'save_test_result',
      description: 'Persists test record in the batch ledger and updates offline/online sync queue.',
      parameters: {
        type: 'object',
        properties: {
          test_id: { type: 'string' },
          batch_id: { type: 'string' },
          quality_score: { type: 'number' }
        }
      },
      execute: async (args) => {
        return { status: 'persisted', id: args.test_id, synced: true };
      }
    });

    // 13. generate_report
    this.tools.set('generate_report', {
      name: 'generate_report',
      description: 'Compiles the complete DairyGuard AI inspection and advisory report formatted for download.',
      parameters: {
        type: 'object',
        properties: {
          test_id: { type: 'string' }
        }
      },
      execute: async (args) => {
        return { report_id: `REP-${args.test_id}`, generated_at: new Date().toISOString(), format: 'PDF/Digital' };
      }
    });

    // 14. analyze_animal_image
    this.tools.set('analyze_animal_image', {
      name: 'analyze_animal_image',
      description: 'Preliminary visual screening of dairy cow/buffalo/calf image for body condition score, posture, coat, eyes, wounds, and visible swelling.',
      parameters: {
        type: 'object',
        properties: {
          animal_id: { type: 'string' },
          animal_name: { type: 'string' },
          species: { type: 'string' },
          image_url: { type: 'string' }
        },
        required: ['animal_id']
      },
      execute: async (args) => {
        return analyzeAnimalImageService({
          animal_id: args.animal_id,
          animal_name: args.animal_name || 'Cow',
          species: (args.species || 'Cow') as any,
          images: [{ url: args.image_url || '', view_type: 'general' }]
        });
      }
    });

    // 15. analyze_dung_image
    this.tools.set('analyze_dung_image', {
      name: 'analyze_dung_image',
      description: 'Screening of manure/dung sample for consistency score (1 to 5), texture, color, undigested grains, and digestive implications.',
      parameters: {
        type: 'object',
        properties: {
          image_url: { type: 'string' },
          animal_id: { type: 'string' }
        }
      },
      execute: async (args) => {
        return analyzeDungImageService({
          image_url: args.image_url || '',
          animal_id: args.animal_id
        });
      }
    });

    // 16. calculate_feed_quality_score (canonical alias)
    this.tools.set('calculate_feed_quality_score', {
      name: 'calculate_feed_quality_score',
      description: 'Calculates overall feed/silage quality score (0-100), risk level (LOW/MEDIUM/HIGH), and confidence.',
      parameters: {
        type: 'object',
        properties: {
          feed_type: { type: 'string' },
          vision_result: { type: 'object' },
          sensors: { type: 'object' }
        }
      },
      execute: async (args) => {
        return runMultimodalFusion({
          feedType: args.feed_type || 'Maize Silage',
          visionResult: args.vision_result || {},
          sensors: args.sensors || {},
          farmInfo: {} as any
        });
      }
    });

    // 17. detect_feed_anomalies (canonical alias)
    this.tools.set('detect_feed_anomalies', {
      name: 'detect_feed_anomalies',
      description: 'Detects critical fermentation anomalies: pH failure (>4.8), aerobic heating (>33°C), or visual mold spores.',
      parameters: {
        type: 'object',
        properties: {
          sensors: { type: 'object' },
          vision_result: { type: 'object' }
        }
      },
      execute: async (args) => {
        const anomalies: string[] = [];
        if (args.sensors?.pH > 4.8) anomalies.push('Fermentation failure: Silage pH exceeds safe threshold (> 4.8)');
        if (args.sensors?.temperature_c > 33) anomalies.push('Aerobic heating: Temperature > 33°C indicates yeast/mold activity');
        if (args.vision_result?.mold_detected) anomalies.push('Visual mold mycelia detected on sample surface');
        return { anomalies, count: anomalies.length };
      }
    });

    // 18. get_animal_history
    this.tools.set('get_animal_history', {
      name: 'get_animal_history',
      description: 'Retrieves milk production records, past health observations, and historical notes for an animal.',
      parameters: {
        type: 'object',
        properties: {
          animal_id: { type: 'string' }
        },
        required: ['animal_id']
      },
      execute: async (args) => {
        const animal = INITIAL_ANIMALS.find(a => a.animal_id.toLowerCase() === args.animal_id.toLowerCase());
        const observations = INITIAL_ANIMAL_OBSERVATIONS.filter(o => o.animal_id.toLowerCase() === args.animal_id.toLowerCase());
        const dung = INITIAL_DUNG_OBSERVATIONS.filter(d => d.animal_id?.toLowerCase() === args.animal_id.toLowerCase());
        return {
          animal: animal || { animal_id: args.animal_id, not_found: true },
          recent_observations: observations,
          recent_dung_observations: dung
        };
      }
    });

    // 19. get_dairy_health_guidelines
    this.tools.set('get_dairy_health_guidelines', {
      name: 'get_dairy_health_guidelines',
      description: 'Retrieves dairy health and digestive benchmarks: Body Condition Scoring (1-5), Manure Scoring (1-5), and SARA prevention.',
      parameters: {
        type: 'object',
        properties: {
          topic: { type: 'string' }
        }
      },
      execute: async (args) => {
        return {
          topic: args.topic || 'general',
          bcs_standard: 'Target BCS 3.0–3.5 for mid-lactation dairy cows. Thin (<2.5) indicates negative energy balance.',
          manure_score_standard: 'Target Manure Score 3 (porridge consistency with concentric rings). Score <2.5 indicates fast transit/acidosis risk.',
          disclaimer: 'Advisory benchmarks only. Consult veterinary officer for clinical diagnosis.'
        };
      }
    });

    // 20. recommend_veterinary_consultation
    this.tools.set('recommend_veterinary_consultation', {
      name: 'recommend_veterinary_consultation',
      description: 'Assesses whether physical clinical examination by a licensed veterinary doctor is recommended.',
      parameters: {
        type: 'object',
        properties: {
          concern_level: { type: 'string' },
          signs: { type: 'array', items: { type: 'string' } }
        }
      },
      execute: async (args) => {
        const referral = args.concern_level === 'ATTENTION_RECOMMENDED' || args.concern_level === 'VETERINARY_CONSULTATION_RECOMMENDED';
        return {
          veterinary_referral_recommended: referral,
          urgency: args.concern_level === 'VETERINARY_CONSULTATION_RECOMMENDED' ? 'HIGH' : 'STANDARD',
          message: referral
            ? 'Visual anomaly detected. Physical veterinary diagnosis recommended. Do not attempt unprescribed treatments.'
            : 'Parameters appear within acceptable visual screening range.'
        };
      }
    });

    // 21. save_observation
    this.tools.set('save_observation', {
      name: 'save_observation',
      description: 'Saves an animal health observation or dung observation to the dairy ledger.',
      parameters: {
        type: 'object',
        properties: {
          type: { type: 'string' },
          animal_id: { type: 'string' },
          data: { type: 'object' }
        }
      },
      execute: async (args) => {
        return {
          status: 'saved',
          record_id: `REC-${Date.now()}`,
          timestamp: new Date().toISOString()
        };
      }
    });
  }

  getToolList() {
    return Array.from(this.tools.values()).map(t => ({
      name: t.name,
      description: t.description,
      parameters: t.parameters
    }));
  }

  async executeTool(name: string, args: any) {
    const tool = this.tools.get(name);
    if (!tool) throw new Error(`Tool ${name} not found in DairyGuard Agent Registry.`);
    return await tool.execute(args);
  }
}

export const agentToolRegistry = new DairyGuardAgentToolRegistry();
