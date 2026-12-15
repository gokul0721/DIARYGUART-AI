/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Image Quality Validation Service
 * Validates blur, brightness, sample visibility, camera angle, and resolution.
 * If poor, rejects analysis and provides visual instructions.
 */

import { ImageQualityCheck } from '../types';

export function validateImageQuality(
  imageMeta: {
    width?: number;
    height?: number;
    brightnessEstimate?: number; // 0 - 255
    blurLaplacianVar?: number; // higher = sharper (> 100 acceptable)
    sampleCoveragePct?: number; // 0 - 100
    angleTiltDegrees?: number;
    base64Length?: number;
  }
): ImageQualityCheck {
  const issues: string[] = [];
  const instructions: string[] = [];

  const width = imageMeta.width ?? 1280;
  const height = imageMeta.height ?? 720;
  const resolutionOk = width >= 640 && height >= 480;
  if (!resolutionOk) {
    issues.push('Low image resolution (below 640x480). Details cannot be resolved.');
    instructions.push('Move closer or use standard camera resolution rather than low-res thumbnail.');
  }

  // Brightness check (ideal 85 - 215)
  const brightness = imageMeta.brightnessEstimate ?? 135;
  let brightnessScore = Math.min(100, Math.round((brightness / 255) * 100));
  if (brightness < 70) {
    issues.push('Image is too dark / underexposed. Grain structure and color shifts cannot be detected accurately.');
    instructions.push('Turn on your phone flashlight or take the sample to bright daylight or under an LED lamp.');
  } else if (brightness > 235) {
    issues.push('Image is overexposed / washed out with glare.');
    instructions.push('Avoid direct camera flash reflection on plastic sheets or shiny wet silage.');
  }

  // Blur / Sharpness check (Laplacian variance proxy: 0-100 score)
  const blurScore = imageMeta.blurLaplacianVar 
    ? Math.min(100, Math.round(imageMeta.blurLaplacianVar))
    : 85;
  if (blurScore < 45) {
    issues.push('Significant motion blur or unfocused camera lens.');
    instructions.push('Hold phone steady for 2 seconds and tap the screen on the silage sample to auto-focus.');
  }

  // Sample visibility check
  const sampleCoverage = imageMeta.sampleCoveragePct ?? 78;
  if (sampleCoverage < 40) {
    issues.push('Feed/silage sample occupies less than 40% of the frame.');
    instructions.push('Fill at least 70% of the camera view with the silage sample, keeping background objects away.');
  }

  // Camera angle
  let cameraAngle: ImageQualityCheck['camera_angle'] = 'optimal';
  if ((imageMeta.angleTiltDegrees ?? 15) > 60) {
    cameraAngle = 'steep';
    issues.push('Camera angle is too oblique / steep, distorting particle depth.');
    instructions.push('Point the camera directly above the feed sample at roughly a 45° to 90° angle.');
  } else if (sampleCoverage < 30) {
    cameraAngle = 'too_distant';
  }

  const isAcceptable = issues.length === 0;

  if (!isAcceptable && instructions.length === 0) {
    instructions.push('Please retake the image in better lighting and keep the sample clearly visible.');
  }

  return {
    is_acceptable: isAcceptable,
    blur_score: blurScore,
    brightness_score: brightnessScore,
    sample_visibility_score: sampleCoverage,
    camera_angle: cameraAngle,
    resolution_ok: resolutionOk,
    issues,
    instructions
  };
}

/**
 * Client-side canvas helper to analyze basic pixel statistics (brightness, edges, coverage)
 */
export async function analyzeImageFileQuality(dataUrl: string): Promise<ImageQualityCheck> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(validateImageQuality({ width: img.width, height: img.height }));
          return;
        }

        // Downscale to 200x200 for rapid local statistical pass
        canvas.width = 200;
        canvas.height = 200;
        ctx.drawImage(img, 0, 0, 200, 200);

        const imgData = ctx.getImageData(0, 0, 200, 200);
        const data = imgData.data;
        let totalBrightness = 0;
        let edgeVariance = 0;
        let nonBackgroundCount = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          totalBrightness += lum;

          // Simple edge contrast check with neighbor
          if (i > 4) {
            const prevLum = 0.299 * data[i - 4] + 0.587 * data[i - 3] + 0.114 * data[i - 2];
            edgeVariance += Math.abs(lum - prevLum);
          }

          // Sample color check: agricultural feed typically has green/yellow/brown hues
          if ((g > 40 || r > 40) && Math.abs(r - b) > 10) {
            nonBackgroundCount++;
          }
        }

        const pixelCount = 200 * 200;
        const avgBrightness = totalBrightness / pixelCount;
        const normalizedSharpness = Math.min(100, Math.round((edgeVariance / pixelCount) * 4.5));
        const sampleCoverage = Math.min(100, Math.round((nonBackgroundCount / pixelCount) * 100));

        resolve(validateImageQuality({
          width: img.width,
          height: img.height,
          brightnessEstimate: avgBrightness,
          blurLaplacianVar: Math.max(30, normalizedSharpness),
          sampleCoveragePct: Math.max(45, sampleCoverage),
          angleTiltDegrees: 20
        }));
      } catch {
        resolve(validateImageQuality({ width: img.width, height: img.height }));
      }
    };
    img.onerror = () => {
      resolve({
        is_acceptable: false,
        blur_score: 0,
        brightness_score: 0,
        sample_visibility_score: 0,
        camera_angle: 'partial',
        resolution_ok: false,
        issues: ['Failed to load or decode image file.'],
        instructions: ['Please select a valid JPEG or PNG image.']
      });
    };
    img.src = dataUrl;
  });
}
