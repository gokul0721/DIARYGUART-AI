/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Sensor Input & Hardware Analysis Service
 * Validates physical bounds, handles missing data gracefully ("I don't know"),
 * and interfaces with future ESP32 sensor hardware.
 */

import { FeedType, SensorData } from '../types';

export interface SensorValidationIssue {
  field: keyof SensorData;
  enteredValue: number | null;
  message: string;
  severity: 'error' | 'warning';
}

export interface SensorAnalysisSummary {
  fermentation_index: 'OPTIMAL' | 'MODERATE' | 'POOR' | 'CRITICAL_SPOILAGE' | 'INSUFFICIENT_SENSORS';
  anomalies_detected: string[];
  missing_critical_parameters: string[];
  reliability_weight: number; // 0 to 1.0 based on how many sensors were provided
  flieg_score_estimate: number;
  summary: string;
  acidification_status: string;
  aerobic_stability: string;
  clostridial_risk: string;
}

export function validateSensorInputs(sensors: Partial<SensorData>, feedType: FeedType = 'Maize Silage'): {
  isValid: boolean;
  errors: SensorValidationIssue[];
  warnings: SensorValidationIssue[];
} {
  const errors: SensorValidationIssue[] = [];
  const warnings: SensorValidationIssue[] = [];

  // Validate pH
  if (sensors.pH !== null && sensors.pH !== undefined) {
    if (sensors.pH < 2.5 || sensors.pH > 9.0) {
      errors.push({
        field: 'pH',
        enteredValue: sensors.pH,
        message: `pH ${sensors.pH} is physiologically impossible for fermented forage (valid range: 3.0 – 8.5). Please recheck the pH meter or strip.`,
        severity: 'error'
      });
    } else if (sensors.pH > 5.0) {
      warnings.push({
        field: 'pH',
        enteredValue: sensors.pH,
        message: `High pH (${sensors.pH}): indicates failed lactic fermentation or clostridial breakdown.`,
        severity: 'warning'
      });
    }
  }

  // Validate Moisture %
  if (sensors.moisture_pct !== null && sensors.moisture_pct !== undefined) {
    if (sensors.moisture_pct < 15 || sensors.moisture_pct > 88) {
      errors.push({
        field: 'moisture_pct',
        enteredValue: sensors.moisture_pct,
        message: `Moisture of ${sensors.moisture_pct}% is out of feasible forage range (25% – 85%). Please recalibrate moisture balance.`,
        severity: 'error'
      });
    } else if (sensors.moisture_pct > 72) {
      warnings.push({
        field: 'moisture_pct',
        enteredValue: sensors.moisture_pct,
        message: `Elevated moisture (${sensors.moisture_pct}%): Risk of leachate runoff and clostridial foul odor.`,
        severity: 'warning'
      });
    } else if (sensors.moisture_pct < 58 && feedType.includes('Silage')) {
      warnings.push({
        field: 'moisture_pct',
        enteredValue: sensors.moisture_pct,
        message: `Low moisture (${sensors.moisture_pct}%): Dry silage traps air pockets, leading to heating and mold.`,
        severity: 'warning'
      });
    }
  }

  // Validate Temperature °C
  if (sensors.temperature_c !== null && sensors.temperature_c !== undefined) {
    if (sensors.temperature_c < 0 || sensors.temperature_c > 75) {
      errors.push({
        field: 'temperature_c',
        enteredValue: sensors.temperature_c,
        message: `Temperature of ${sensors.temperature_c}°C is suspicious (typical range: 10°C – 60°C). Check probe insertion.`,
        severity: 'error'
      });
    } else if (sensors.temperature_c > 35) {
      warnings.push({
        field: 'temperature_c',
        enteredValue: sensors.temperature_c,
        message: `Elevated temperature (${sensors.temperature_c}°C): Aerobic heating detected! Yeasts or molds are metabolizing carbohydrates.`,
        severity: 'warning'
      });
    }
  }

  // Validate Relative Humidity
  if (sensors.relative_humidity_pct !== null && sensors.relative_humidity_pct !== undefined) {
    if (sensors.relative_humidity_pct < 0 || sensors.relative_humidity_pct > 100) {
      errors.push({
        field: 'relative_humidity_pct',
        enteredValue: sensors.relative_humidity_pct,
        message: 'Relative humidity must be between 0% and 100%.',
        severity: 'error'
      });
    }
  }

  // Validate Exposure hours after opening
  if (sensors.exposure_hours_after_opening !== null && sensors.exposure_hours_after_opening !== undefined) {
    if (sensors.exposure_hours_after_opening < 0) {
      errors.push({
        field: 'exposure_hours_after_opening',
        enteredValue: sensors.exposure_hours_after_opening,
        message: 'Exposure duration cannot be negative.',
        severity: 'error'
      });
    } else if (sensors.exposure_hours_after_opening > 48) {
      warnings.push({
        field: 'exposure_hours_after_opening',
        enteredValue: sensors.exposure_hours_after_opening,
        message: `Exposed to air for ${sensors.exposure_hours_after_opening} hours. Secondary aerobic spoilage is very likely.`,
        severity: 'warning'
      });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

export function evaluateSensorFermentation(sensors: SensorData, feedType: FeedType = 'Maize Silage'): SensorAnalysisSummary {
  const anomalies: string[] = [];
  const missing: string[] = [];

  let providedCount = 0;
  if (sensors.pH !== null) providedCount++; else missing.push('pH value');
  if (sensors.moisture_pct !== null) providedCount++; else missing.push('Moisture %');
  if (sensors.temperature_c !== null) providedCount++; else missing.push('Internal Temperature °C');
  if (sensors.relative_humidity_pct !== null) providedCount++;

  const reliabilityWeight = Math.min(1.0, Math.max(0.3, providedCount / 4));

  if (sensors.pH !== null && sensors.pH > 4.6) {
    anomalies.push(`pH elevated at ${sensors.pH} (ideal 3.8 - 4.2)`);
  }
  if (sensors.temperature_c !== null && sensors.temperature_c > 33) {
    anomalies.push(`Internal temperature warm at ${sensors.temperature_c}°C`);
  }
  if (sensors.moisture_pct !== null && (sensors.moisture_pct > 72 || sensors.moisture_pct < 58)) {
    anomalies.push(`Moisture out of ideal band at ${sensors.moisture_pct}%`);
  }
  if (sensors.exposure_hours_after_opening !== null && sensors.exposure_hours_after_opening > 24) {
    anomalies.push(`Extended air exposure (${sensors.exposure_hours_after_opening}h post-opening)`);
  }

  let fermentationIndex: SensorAnalysisSummary['fermentation_index'] = 'OPTIMAL';
  let fliegScore = 88;
  let acidification = 'Rapid Lactic Acidification (pH ≤ 4.2)';
  let stability = 'Aerobically stable; low yeast respiration';
  let clostridial = 'Inhibited (low moisture and low pH)';
  let summary = 'Optimal lactic acid fermentation. High dry-matter recovery and minimal spoilage risk.';

  if (providedCount === 0) {
    fermentationIndex = 'INSUFFICIENT_SENSORS';
    fliegScore = 50;
    summary = 'No sensor telemetry provided. Biological fermentation status inferred solely from visual markers.';
    acidification = 'Unmeasured';
    stability = 'Unverified';
    clostridial = 'Unverified';
  } else if (anomalies.length >= 2 || (sensors.pH && sensors.pH > 5.2)) {
    fermentationIndex = 'CRITICAL_SPOILAGE';
    fliegScore = 28;
    acidification = 'Failed Acidification (pH > 5.0)';
    stability = 'Severely unstable; active mold and yeast heat production';
    clostridial = 'High clostridial risk; potential butyric acid production';
    summary = 'Poor fermentation profile. Significant carbohydrate loss, aerobic deterioration, and secondary pathogen risk.';
  } else if (anomalies.length === 1) {
    fermentationIndex = 'MODERATE';
    fliegScore = 64;
    acidification = 'Suboptimal Acidification';
    stability = 'Moderate aerobic vulnerability; feed out within 12 hours';
    clostridial = 'Low to moderate risk';
    summary = 'Acceptable preliminary fermentation, but early deterioration markers present.';
  }

  return {
    fermentation_index: fermentationIndex,
    anomalies_detected: anomalies,
    missing_critical_parameters: missing,
    reliability_weight: reliabilityWeight,
    flieg_score_estimate: fliegScore,
    summary,
    acidification_status: acidification,
    aerobic_stability: stability,
    clostridial_risk: clostridial
  };
}
