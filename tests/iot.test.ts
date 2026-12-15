/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI — Automated Verification Suite for 10 Required IoT Sensor Cases
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { IoTServerRegistry } from '../server/iotPersistence';

function makeTempStatePath(name: string): { dir: string; filePath: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `dairyguard-iot-${name}-`));
  return { dir, filePath: path.join(dir, 'iot-state.json') };
}

function cleanupTempDir(dir: string): void {
  fs.rmSync(dir, { recursive: true, force: true });
}

test('Case 1: Valid sensor reading accepted with metadata, ownership, and timestamp', () => {
  const { dir, filePath } = makeTempStatePath('case1');
  try {
    const registry = new IoTServerRegistry(filePath);
    const dev = registry.registerDevice({
      ownerUid: 'farmer-A',
      deviceId: 'ESP32-001',
      label: 'Bunker Probe 1',
      deviceSecret: 'super-secret-device-001'
    });
    assert.equal(dev.ok, true);

    const batch = registry.registerBatch({
      ownerUid: 'farmer-A',
      batchId: 'DG-001',
      deviceId: 'ESP32-001',
      feedType: 'Maize Silage'
    });
    assert.equal(batch.ok, true);

    const ts = '2026-06-15T10:00:00.000Z';
    const ingest = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 28.5,
        moistureRaw: 1850,
        timestamp: ts
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });

    assert.equal(ingest.ok, true);
    if (ingest.ok) {
      assert.equal(ingest.reading.deviceId, 'ESP32-001');
      assert.equal(ingest.reading.batchId, 'DG-001');
      assert.equal(ingest.reading.ownerUid, 'farmer-A');
      assert.equal(ingest.reading.temperatureC, 28.5);
      assert.equal(ingest.reading.moistureRaw, 1850);
      assert.equal(ingest.reading.timestamp, ts);
      assert.ok(ingest.reading.receivedAt);
      assert.equal(ingest.reading.source, 'esp32_authenticated');
    }

    // Also verify raw secret is never written to state file
    const diskJson = fs.readFileSync(filePath, 'utf-8');
    assert.equal(diskJson.includes('super-secret-device-001'), false);
  } finally {
    cleanupTempDir(dir);
  }
});

test('Case 2: Invalid temperature rejected with 400', () => {
  const { dir, filePath } = makeTempStatePath('case2');
  try {
    const registry = new IoTServerRegistry(filePath);
    registry.registerDevice({
      ownerUid: 'farmer-A',
      deviceId: 'ESP32-001',
      deviceSecret: 'super-secret-device-001'
    });
    registry.registerBatch({
      ownerUid: 'farmer-A',
      batchId: 'DG-001',
      deviceId: 'ESP32-001'
    });

    const tooHot = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 150,
        moistureRaw: 1850,
        timestamp: '2026-06-15T10:05:00.000Z'
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });
    assert.equal(tooHot.ok, false);
    if (!tooHot.ok) assert.equal(tooHot.status, 400);

    const tooCold = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: -40,
        moistureRaw: 1850,
        timestamp: '2026-06-15T10:06:00.000Z'
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });
    assert.equal(tooCold.ok, false);
    if (!tooCold.ok) assert.equal(tooCold.status, 400);
  } finally {
    cleanupTempDir(dir);
  }
});

test('Case 3: Invalid moisture ADC reading rejected with 400', () => {
  const { dir, filePath } = makeTempStatePath('case3');
  try {
    const registry = new IoTServerRegistry(filePath);
    registry.registerDevice({
      ownerUid: 'farmer-A',
      deviceId: 'ESP32-001',
      deviceSecret: 'super-secret-device-001'
    });
    registry.registerBatch({
      ownerUid: 'farmer-A',
      batchId: 'DG-001',
      deviceId: 'ESP32-001'
    });

    const negativeAdc = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 28.5,
        moistureRaw: -10,
        timestamp: '2026-06-15T10:10:00.000Z'
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });
    assert.equal(negativeAdc.ok, false);
    if (!negativeAdc.ok) assert.equal(negativeAdc.status, 400);

    const overflowAdc = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 28.5,
        moistureRaw: 15000,
        timestamp: '2026-06-15T10:11:00.000Z'
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });
    assert.equal(overflowAdc.ok, false);
    if (!overflowAdc.ok) assert.equal(overflowAdc.status, 400);
  } finally {
    cleanupTempDir(dir);
  }
});

test('Case 4: Invalid or missing device credential rejected with 401 (no cross-device fallback)', () => {
  const { dir, filePath } = makeTempStatePath('case4');
  try {
    const registry = new IoTServerRegistry(filePath);
    registry.registerDevice({
      ownerUid: 'farmer-A',
      deviceId: 'ESP32-001',
      deviceSecret: 'secret-for-device-001'
    });
    registry.registerDevice({
      ownerUid: 'farmer-B',
      deviceId: 'ESP32-002',
      deviceSecret: 'secret-for-device-002'
    });
    registry.registerBatch({
      ownerUid: 'farmer-A',
      batchId: 'DG-001',
      deviceId: 'ESP32-001'
    });

    // Wrong credential
    const wrongCred = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 27.1,
        moistureRaw: 1800,
        timestamp: '2026-06-15T10:15:00.000Z'
      },
      deviceSecretCandidate: 'wrong-secret-value'
    });
    assert.equal(wrongCred.ok, false);
    if (!wrongCred.ok) assert.equal(wrongCred.status, 401);

    // Another farmer's device credential rejected
    const otherDeviceCred = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 27.1,
        moistureRaw: 1800,
        timestamp: '2026-06-15T10:16:00.000Z'
      },
      deviceSecretCandidate: 'secret-for-device-002'
    });
    assert.equal(otherDeviceCred.ok, false);
    if (!otherDeviceCred.ok) assert.equal(otherDeviceCred.status, 401);

    // Missing credential
    const missingCred = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 27.1,
        moistureRaw: 1800,
        timestamp: '2026-06-15T10:17:00.000Z'
      },
      deviceSecretCandidate: ''
    });
    assert.equal(missingCred.ok, false);
    if (!missingCred.ok) assert.equal(missingCred.status, 401);
  } finally {
    cleanupTempDir(dir);
  }
});

test('Case 5: Unknown device rejected with 404', () => {
  const { dir, filePath } = makeTempStatePath('case5');
  try {
    const registry = new IoTServerRegistry(filePath);
    const unknown = registry.ingestReading({
      body: {
        deviceId: 'ESP32-UNKNOWN',
        batchId: 'DG-001',
        temperatureC: 26.0,
        moistureRaw: 1700,
        timestamp: '2026-06-15T10:20:00.000Z'
      },
      deviceSecretCandidate: 'any-secret-here-1234'
    });
    assert.equal(unknown.ok, false);
    if (!unknown.ok) assert.equal(unknown.status, 404);
  } finally {
    cleanupTempDir(dir);
  }
});

test('Case 6: Unregistered batch rejected with 404 (and duplicate timestamp rejected with 409)', () => {
  const { dir, filePath } = makeTempStatePath('case6');
  try {
    const registry = new IoTServerRegistry(filePath);
    registry.registerDevice({
      ownerUid: 'farmer-A',
      deviceId: 'ESP32-001',
      deviceSecret: 'super-secret-device-001'
    });
    registry.registerBatch({
      ownerUid: 'farmer-A',
      batchId: 'DG-001',
      deviceId: 'ESP32-001'
    });

    const unregBatch = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'UNREG-999',
        temperatureC: 28.0,
        moistureRaw: 1900,
        timestamp: '2026-06-15T10:25:00.000Z'
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });
    assert.equal(unregBatch.ok, false);
    if (!unregBatch.ok) assert.equal(unregBatch.status, 404);

    // Also verify duplicate prevention
    const first = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 28.0,
        moistureRaw: 1900,
        timestamp: '2026-06-15T10:26:00.000Z'
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });
    assert.equal(first.ok, true);

    const dup = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 28.0,
        moistureRaw: 1900,
        timestamp: '2026-06-15T10:26:00.000Z'
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });
    assert.equal(dup.ok, false);
    if (!dup.ok) assert.equal(dup.status, 409);
  } finally {
    cleanupTempDir(dir);
  }
});

test('Case 7: Uncalibrated moisture probe preserves raw ADC and returns moisturePercentage: null', () => {
  const { dir, filePath } = makeTempStatePath('case7');
  try {
    const registry = new IoTServerRegistry(filePath);
    registry.registerDevice({
      ownerUid: 'farmer-A',
      deviceId: 'ESP32-001',
      deviceSecret: 'super-secret-device-001'
    });
    registry.registerBatch({
      ownerUid: 'farmer-A',
      batchId: 'DG-001',
      deviceId: 'ESP32-001'
    });

    const ingest = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 27.4,
        moistureRaw: 2150,
        timestamp: '2026-06-15T10:30:00.000Z'
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });

    assert.equal(ingest.ok, true);
    if (ingest.ok) {
      assert.equal(ingest.reading.calibrationStatus, 'uncalibrated');
      assert.equal(ingest.reading.moisturePercentage, null);
      assert.equal(ingest.reading.moistureRaw, 2150);
    }
  } finally {
    cleanupTempDir(dir);
  }
});

test('Case 8: Calibrated moisture probe computes moisturePercentage accurately from dryRaw/wetRaw', () => {
  const { dir, filePath } = makeTempStatePath('case8');
  try {
    const registry = new IoTServerRegistry(filePath);
    registry.registerDevice({
      ownerUid: 'farmer-A',
      deviceId: 'ESP32-001',
      deviceSecret: 'super-secret-device-001'
    });
    registry.registerBatch({
      ownerUid: 'farmer-A',
      batchId: 'DG-001',
      deviceId: 'ESP32-001'
    });

    const cal = registry.saveCalibration({
      ownerUid: 'farmer-A',
      deviceId: 'ESP32-001',
      dryRaw: 3000,
      wetRaw: 1000
    });
    assert.equal(cal.ok, true);
    if (cal.ok) {
      assert.equal(cal.calibration.calibratedByUid, 'farmer-A');
      assert.ok(cal.calibration.calibratedAt);
    }

    // (1850 - 3000) / (1000 - 3000) = -1150 / -2000 = 0.575 -> 57.5%
    const ingest = registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 28.5,
        moistureRaw: 1850,
        timestamp: '2026-06-15T10:35:00.000Z'
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });

    assert.equal(ingest.ok, true);
    if (ingest.ok) {
      assert.equal(ingest.reading.calibrationStatus, 'calibrated');
      assert.equal(ingest.reading.moisturePercentage, 57.5);
      assert.equal(ingest.reading.moistureRaw, 1850);
    }
  } finally {
    cleanupTempDir(dir);
  }
});

test('Case 9: Server restart preserves devices, credentials, calibration, and historical batch readings', () => {
  const { dir, filePath } = makeTempStatePath('case9');
  try {
    // Session 1 before restart
    const registryBefore = new IoTServerRegistry(filePath);
    registryBefore.registerDevice({
      ownerUid: 'farmer-A',
      deviceId: 'ESP32-001',
      deviceSecret: 'super-secret-device-001'
    });
    registryBefore.registerBatch({
      ownerUid: 'farmer-A',
      batchId: 'DG-001',
      deviceId: 'ESP32-001'
    });
    registryBefore.saveCalibration({
      ownerUid: 'farmer-A',
      deviceId: 'ESP32-001',
      dryRaw: 3000,
      wetRaw: 1000
    });
    const firstReading = registryBefore.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 29.1,
        moistureRaw: 1850,
        timestamp: '2026-06-15T10:40:00.000Z'
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });
    assert.equal(firstReading.ok, true);

    // Simulated full server restart: instantiate fresh IoTServerRegistry from same disk file
    const registryAfter = new IoTServerRegistry(filePath);
    const history = registryAfter.getBatchReadingsForOwner('farmer-A', 'DG-001');
    assert.equal(history.ok, true);
    if (history.ok) {
      assert.equal(history.readings.length, 1);
      assert.equal(history.latestReading?.temperatureC, 29.1);
      assert.equal(history.latestReading?.moisturePercentage, 57.5);
      assert.equal(history.latestReading?.calibrationStatus, 'calibrated');
    }

    // Verify scrypt credential and calibration survived restart
    const postRestartIngest = registryAfter.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 29.4,
        moistureRaw: 1900,
        timestamp: '2026-06-15T10:45:00.000Z'
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });
    assert.equal(postRestartIngest.ok, true);
    if (postRestartIngest.ok) {
      assert.equal(postRestartIngest.reading.calibrationStatus, 'calibrated');
      assert.equal(postRestartIngest.reading.moisturePercentage, 55);
    }

    const updatedHistory = registryAfter.getBatchReadingsForOwner('farmer-A', 'DG-001');
    assert.equal(updatedHistory.ok, true);
    if (updatedHistory.ok) {
      assert.equal(updatedHistory.readings.length, 2);
      assert.equal(updatedHistory.latestReading?.temperatureC, 29.4);
    }
  } finally {
    cleanupTempDir(dir);
  }
});

test('Case 10: Unauthorized farmer accessing or mutating another farmer device or batch rejected with 403', () => {
  const { dir, filePath } = makeTempStatePath('case10');
  try {
    const registry = new IoTServerRegistry(filePath);
    registry.registerDevice({
      ownerUid: 'farmer-A',
      deviceId: 'ESP32-001',
      deviceSecret: 'super-secret-device-001'
    });
    registry.registerBatch({
      ownerUid: 'farmer-A',
      batchId: 'DG-001',
      deviceId: 'ESP32-001'
    });
    registry.ingestReading({
      body: {
        deviceId: 'ESP32-001',
        batchId: 'DG-001',
        temperatureC: 28.5,
        moistureRaw: 1850,
        timestamp: '2026-06-15T10:50:00.000Z'
      },
      deviceSecretCandidate: 'super-secret-device-001'
    });

    // Farmer B tries to read Farmer A's batch history -> 403
    const readAttempt = registry.getBatchReadingsForOwner('farmer-B', 'DG-001');
    assert.equal(readAttempt.ok, false);
    if (!readAttempt.ok) assert.equal(readAttempt.status, 403);

    // Farmer B sees zero pending readings from Farmer A
    assert.equal(registry.getPendingReadingsForOwner('farmer-B').length, 0);

    // Farmer B tries to hijack/overwrite Farmer A's device -> 403
    const hijackAttempt = registry.registerDevice({
      ownerUid: 'farmer-B',
      deviceId: 'ESP32-001',
      deviceSecret: 'hijacker-secret-1234'
    });
    assert.equal(hijackAttempt.ok, false);
    if (!hijackAttempt.ok) assert.equal(hijackAttempt.status, 403);

    // Farmer B tries to calibrate Farmer A's device -> 403
    const calibrateAttempt = registry.saveCalibration({
      ownerUid: 'farmer-B',
      deviceId: 'ESP32-001',
      dryRaw: 3000,
      wetRaw: 1000
    });
    assert.equal(calibrateAttempt.ok, false);
    if (!calibrateAttempt.ok) assert.equal(calibrateAttempt.status, 403);

    // Farmer B tries to register a batch onto Farmer A's device -> 403
    const batchBindAttempt = registry.registerBatch({
      ownerUid: 'farmer-B',
      batchId: 'DG-B-01',
      deviceId: 'ESP32-001'
    });
    assert.equal(batchBindAttempt.ok, false);
    if (!batchBindAttempt.ok) assert.equal(batchBindAttempt.status, 403);
  } finally {
    cleanupTempDir(dir);
  }
});
