/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - IoT Sensor Firestore Service, Calibration & Alert Evaluation
 */

import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Unsubscribe
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  IoTCalibrationConfig,
  IoTDeviceConnectionState,
  IoTDeviceRecord,
  IoTSensorAlert,
  IoTSensorBatch,
  IoTSensorReading
} from '../types';

const ID_REGEX = /^[a-zA-Z0-9_-]{2,64}$/;
const READING_ID_REGEX = /^[a-zA-Z0-9_-]{2,128}$/;

export function isValidIoTId(id: string): boolean {
  return ID_REGEX.test(id);
}

/**
 * Computes calibrated moisture percentage ONLY when valid calibration exists.
 * Never fabricates a percentage for uncalibrated sensors.
 */
export function computeCalibratedMoisture(
  moistureRaw: number,
  calibration?: IoTCalibrationConfig | null
): { moisturePercentage: number | null; calibrationStatus: 'calibrated' | 'uncalibrated' } {
  if (
    !calibration ||
    typeof calibration.dryRaw !== 'number' ||
    typeof calibration.wetRaw !== 'number' ||
    calibration.dryRaw === calibration.wetRaw
  ) {
    return { moisturePercentage: null, calibrationStatus: 'uncalibrated' };
  }

  const minPct = typeof calibration.minPct === 'number' ? calibration.minPct : 0;
  const maxPct = typeof calibration.maxPct === 'number' ? calibration.maxPct : 100;

  const ratio = (moistureRaw - calibration.dryRaw) / (calibration.wetRaw - calibration.dryRaw);
  const rawPct = minPct + ratio * (maxPct - minPct);
  const clamped = Math.max(0, Math.min(100, Number(rawPct.toFixed(1))));

  return {
    moisturePercentage: clamped,
    calibrationStatus: 'calibrated'
  };
}

/**
 * Evaluates sensor readings for safety & spoilage alerts without fabricating readings.
 */
export function evaluateIoTSensorAlerts(
  latestReading: IoTSensorReading | null,
  connectionState: IoTDeviceConnectionState
): IoTSensorAlert[] {
  const alerts: IoTSensorAlert[] = [];
  const nowIso = latestReading?.timestamp || new Date().toISOString();

  if (connectionState === 'hardware_disconnected' && !latestReading) {
    alerts.push({
      id: 'iot-offline',
      severity: 'INFO',
      code: 'DEVICE_OFFLINE',
      timestamp: nowIso
    });
    return alerts;
  }

  if (!latestReading) return alerts;

  if (latestReading.temperatureC > 33) {
    alerts.push({
      id: `temp-crit-${latestReading.readingId}`,
      severity: 'CRITICAL',
      code: 'HIGH_TEMP',
      value: `${latestReading.temperatureC.toFixed(1)} °C`,
      timestamp: latestReading.timestamp
    });
  } else if (latestReading.temperatureC > 28) {
    alerts.push({
      id: `temp-warn-${latestReading.readingId}`,
      severity: 'WARNING',
      code: 'HEATING_WARNING',
      value: `${latestReading.temperatureC.toFixed(1)} °C`,
      timestamp: latestReading.timestamp
    });
  }

  if (latestReading.calibrationStatus === 'calibrated' && latestReading.moisturePercentage !== null) {
    if (latestReading.moisturePercentage > 72) {
      alerts.push({
        id: `moist-high-${latestReading.readingId}`,
        severity: 'WARNING',
        code: 'MOISTURE_HIGH',
        value: `${latestReading.moisturePercentage.toFixed(1)}%`,
        timestamp: latestReading.timestamp
      });
    } else if (latestReading.moisturePercentage < 55) {
      alerts.push({
        id: `moist-low-${latestReading.readingId}`,
        severity: 'WARNING',
        code: 'MOISTURE_LOW',
        value: `${latestReading.moisturePercentage.toFixed(1)}%`,
        timestamp: latestReading.timestamp
      });
    }
  } else {
    alerts.push({
      id: `uncal-${latestReading.readingId}`,
      severity: 'INFO',
      code: 'UNCALIBRATED',
      value: `${latestReading.moistureRaw}`,
      timestamp: latestReading.timestamp
    });
  }

  return alerts;
}

/**
 * Determines whether a device's last authenticated hardware timestamp is recent (< 5 minutes).
 * Never returns 'hardware_connected' unless an authenticated reading exists.
 */
export function deriveHardwareConnectionState(
  device: IoTDeviceRecord | null,
  latestRealReading: IoTSensorReading | null
): 'hardware_connected' | 'hardware_disconnected' {
  const ts = latestRealReading?.timestamp || device?.lastReadingAt;
  if (!ts) return 'hardware_disconnected';
  const parsed = Date.parse(ts);
  if (Number.isNaN(parsed)) return 'hardware_disconnected';
  const ageMs = Date.now() - parsed;
  // Consider connected if authenticated reading arrived within the last 15 minutes
  return ageMs <= 15 * 60 * 1000 && ageMs >= -60 * 1000
    ? 'hardware_connected'
    : 'hardware_disconnected';
}

export async function ensureDeviceInFirestore(
  ownerUid: string,
  deviceId: string,
  label: string
): Promise<void> {
  if (!isValidIoTId(deviceId)) throw new Error('Invalid deviceId format');
  const safeLabel = label.trim().slice(0, 120) || deviceId;
  const path = `devices/${deviceId}`;
  const ref = doc(db, 'devices', deviceId);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        deviceId,
        ownerUid,
        label: safeLabel,
        connectionState: 'hardware_disconnected',
        lastBatchId: null,
        lastReadingAt: null,
        calibration: null,
        calibrationStatus: 'uncalibrated',
        credentialConfigured: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function markDeviceCredentialInFirestore(
  ownerUid: string,
  deviceId: string,
  label: string,
  configured: boolean
): Promise<void> {
  await ensureDeviceInFirestore(ownerUid, deviceId, label);
  const path = `devices/${deviceId}`;
  try {
    await updateDoc(doc(db, 'devices', deviceId), {
      credentialConfigured: configured,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function ensureBatchInFirestore(
  ownerUid: string,
  batchId: string,
  deviceId: string,
  feedType: string
): Promise<void> {
  if (!isValidIoTId(batchId) || !isValidIoTId(deviceId)) {
    throw new Error('Invalid batchId or deviceId format');
  }
  const safeFeedType = feedType.trim().slice(0, 64) || 'Maize Silage';
  const path = `sensorReadings/${batchId}`;
  const ref = doc(db, 'sensorReadings', batchId);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        batchId,
        ownerUid,
        deviceId,
        feedType: safeFeedType,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveDeviceCalibrationInFirestore(
  ownerUid: string,
  deviceId: string,
  dryRaw: number,
  wetRaw: number,
  minPct = 0,
  maxPct = 100
): Promise<IoTCalibrationConfig> {
  if (!isValidIoTId(deviceId)) throw new Error('Invalid deviceId');
  if (dryRaw === wetRaw || dryRaw < 0 || wetRaw < 0 || dryRaw > 10000 || wetRaw > 10000) {
    throw new Error('Invalid calibration raw ADC range');
  }

  await ensureDeviceInFirestore(ownerUid, deviceId, `ESP32 Silage Probe (${deviceId})`);
  const calibration: IoTCalibrationConfig = {
    dryRaw,
    wetRaw,
    minPct,
    maxPct,
    calibratedAt: new Date().toISOString(),
    calibratedByUid: ownerUid
  };

  const path = `devices/${deviceId}`;
  try {
    await updateDoc(doc(db, 'devices', deviceId), {
      calibration,
      calibrationStatus: 'calibrated',
      updatedAt: serverTimestamp()
    });
    return calibration;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function persistVerifiedReadingToFirestore(
  ownerUid: string,
  reading: IoTSensorReading
): Promise<void> {
  if (reading.source !== 'esp32_authenticated') {
    throw new Error('Only authenticated hardware readings can be persisted to Firestore');
  }
  if (!isValidIoTId(reading.batchId) || !isValidIoTId(reading.deviceId) || !READING_ID_REGEX.test(reading.readingId)) {
    throw new Error('Invalid identifiers in reading payload');
  }

  await ensureDeviceInFirestore(ownerUid, reading.deviceId, `ESP32 Silage Probe (${reading.deviceId})`);
  await ensureBatchInFirestore(ownerUid, reading.batchId, reading.deviceId, 'Maize Silage');

  const readingPath = `sensorReadings/${reading.batchId}/readings/${reading.readingId}`;
  const readingRef = doc(db, 'sensorReadings', reading.batchId, 'readings', reading.readingId);

  try {
    const existing = await getDoc(readingRef);
    if (!existing.exists()) {
      await setDoc(readingRef, {
        readingId: reading.readingId,
        ownerUid,
        deviceId: reading.deviceId,
        batchId: reading.batchId,
        temperatureC: Number(reading.temperatureC),
        moistureRaw: Number(reading.moistureRaw),
        moisturePercentage:
          reading.calibrationStatus === 'calibrated' && typeof reading.moisturePercentage === 'number'
            ? reading.moisturePercentage
            : null,
        timestamp: String(reading.timestamp).slice(0, 64),
        receivedAt: String(reading.receivedAt || reading.timestamp).slice(0, 64),
        calibrationStatus: reading.calibrationStatus,
        source: 'esp32_authenticated',
        createdAt: serverTimestamp()
      });
    }

    await updateDoc(doc(db, 'devices', reading.deviceId), {
      connectionState: 'hardware_connected',
      lastBatchId: reading.batchId,
      lastReadingAt: String(reading.timestamp).slice(0, 64),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, readingPath);
  }
}

export function subscribeToDevices(
  ownerUid: string,
  onData: (devices: IoTDeviceRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'devices';
  const q = query(
    collection(db, path),
    where('ownerUid', '==', ownerUid),
    limit(20)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: IoTDeviceRecord[] = snapshot.docs.map((d) => d.data() as IoTDeviceRecord);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeToSensorBatches(
  ownerUid: string,
  onData: (batches: IoTSensorBatch[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'sensorReadings';
  const q = query(
    collection(db, path),
    where('ownerUid', '==', ownerUid),
    limit(30)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: IoTSensorBatch[] = snapshot.docs.map((d) => d.data() as IoTSensorBatch);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeToBatchReadings(
  ownerUid: string,
  batchId: string,
  onData: (readings: IoTSensorReading[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `sensorReadings/${batchId}/readings`;
  const q = query(
    collection(db, 'sensorReadings', batchId, 'readings'),
    where('ownerUid', '==', ownerUid),
    orderBy('timestamp', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: IoTSensorReading[] = snapshot.docs.map((d) => d.data() as IoTSensorReading);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}
