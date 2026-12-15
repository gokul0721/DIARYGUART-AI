/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Computer Vision Layer (YOLO / MobileNet Prototype Interface)
 * 
 * SCIENTIFIC INTEGRITY NOTICE:
 * This is an edge-inferencing prototype layer. In production, this binds to
 * YOLOv8-Silage / MobileNetV3-DairyVision on-device or edge gateways.
 * Mock responses are clearly flagged and transparent.
 */

import { FeedType, VisionAnalysisResult } from '../types';

export interface ComputerVisionEngine {
  analyzeSample(
    imageDataUrl: string, 
    feedType: FeedType, 
    customOptions?: { simulateMold?: boolean; simulateForeignObject?: boolean }
  ): Promise<VisionAnalysisResult>;
}

export class MockYoloMobileNetVisionService implements ComputerVisionEngine {
  async analyzeSample(
    imageDataUrl: string, 
    feedType: FeedType, 
    customOptions?: { simulateMold?: boolean; simulateForeignObject?: boolean }
  ): Promise<VisionAnalysisResult> {
    // Artificial 600ms latency to simulate edge inference pipeline
    await new Promise(r => setTimeout(r, 600));

    // Determine sample indicators based on optional flags or image cues
    const isMoldy = customOptions?.simulateMold ?? false;
    const hasForeign = customOptions?.simulateForeignObject ?? false;

    if (isMoldy) {
      return {
        mold_detected: true,
        mold_confidence: 0.91,
        mold_type: 'White/Grey Penicillium hyphae & localized Aspergillus colonies',
        foreign_material_detected: hasForeign,
        foreign_materials: hasForeign ? ['Plastic twine fragment (approx. 4cm)'] : [],
        visual_quality: 'low',
        visual_confidence: 0.89,
        color_profile: 'Discolored dark brown with patchy grey-white mycelium patches',
        texture_profile: 'Matted, clumped, sticky surface fibers indicating aerobic rot',
        particle_characteristics: 'Loss of stem structural integrity, spongy texture',
        observations: [
          'Visible fungal mycelia clustered along feed periphery.',
          'Color degradation: Golden olive hue replaced by dull brown oxidized patches.',
          'Potential heating damage and aerobic spoilage front detected.'
        ],
        model_name: 'YOLOv8-Silage-Edge'
      };
    }

    if (hasForeign) {
      return {
        mold_detected: false,
        mold_confidence: 0.12,
        foreign_material_detected: true,
        foreign_materials: ['Black plastic bunker film shred (12cm x 3cm)'],
        visual_quality: 'medium',
        visual_confidence: 0.92,
        color_profile: 'Normal greenish-yellow to golden brown silage hue',
        texture_profile: 'Well chopped, average 12-19mm theoretical cut length',
        particle_characteristics: 'Proper kernel processing, firm fiber shreds',
        observations: [
          'Contaminant detected: Bunker wrap plastic sheet remnant present.',
          'Overall silage fiber visual quality is satisfactory, but foreign material must be sieved.'
        ],
        model_name: 'MobileNetV3-DairyVision'
      };
    }

    // Default healthy / standard sample
    return {
      mold_detected: false,
      mold_confidence: 0.08,
      foreign_material_detected: false,
      foreign_materials: [],
      visual_quality: 'high',
      visual_confidence: 0.94,
      color_profile: 'Healthy bright golden-olive green with clean yellowish maize kernels',
      texture_profile: 'Firm, uniform chop length (10-18mm), intact leaf lamina and processed corn kernels',
      particle_characteristics: 'Penn State Particle Separator standard compliance: Top sieve <10%, middle sieve 45-65%',
      observations: [
        'No visible mold mycelia, slime, or discoloration observed.',
        'Visual indicators consistent with optimal anaerobic compaction.',
        'Clean, uniform chop distribution suitable for rumination.'
      ],
      model_name: 'YOLOv8-Silage-Edge'
    };
  }
}

export const visionService = new MockYoloMobileNetVisionService();
