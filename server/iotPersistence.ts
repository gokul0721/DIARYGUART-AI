/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Server-Side IoT Device Registry, Credential Hashing & Durable Sync Ledger
 * Note: Stores ONLY per-device scrypt salted hashes (never raw device secrets) and non-secret telemetry.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { IoTCalibrationConfig, IoTSensorReading } from '../src/types';

export const IOT_ID_REGEX = /^[a-zA-Z0-9_-]{2,64}$/;

export interface RegisteredServerDevice {
  deviceId: string;
  ownerUid: string;
  label: string;
  credentialSalt: string | null;
  credentialHashHex: string | null;
  calibration: IoTCalibrationConfig | null;
  calibrationStatus: 'calibrated' | 'uncalibrated';
  connectionState: 'hardware_connected' | 'hardware_disconnected';
  lastBatchId: string | null;
  lastReadingAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SanitizedServerDevice {
  deviceId: string;
  ownerUid: string;
  label: string;
  credentialConfigured: boolean;
  calibration: IoTCalibrationConfig | null;
  calibrationStatus: 'calibrated' | 'uncalibrated';
  connectionState: 'hardware_connected' | 'hardware_disconnected';
  lastBatchId: string | null;
  lastReadingAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RegisteredServerBatch {
  batchId: string;
  ownerUid: string;
  deviceId: string;
  feedType: string;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedReadingEntry {
  reading: IoTSensorReading;
  receivedAt: string;
  syncedByUids: string[];
}

interface PersistedStateFile {
  devices: RegisteredServerDevice[];
  batches: RegisteredServerBatch[];
  readings: PersistedReadingEntry[];
}

export function computeServerCalibratedMoisture(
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
  return { moisturePercentage: clamped, calibrationStatus: 'calibrated' };
}

export function sanitizeDeviceRecord(device: RegisteredServerDevice): SanitizedServerDevice {
  return {
    deviceId: device.deviceId,
    ownerUid: device.ownerUid,
    label: device.label,
    credentialConfigured: Boolean(device.credentialHashHex && device.credentialSalt),
    calibration: device.calibration,
    calibrationStatus: device.calibrationStatus,
    connectionState: device.connectionState,
    lastBatchId: device.lastBatchId,
    lastReadingAt: device.lastReadingAt,
    createdAt: device.createdAt,
    updatedAt: device.updatedAt
  };
}

export class IoTServerRegistry {
  private readonly stateFilePath: string;
  private devices = new Map<string, RegisteredServerDevice>();
  private batches = new Map<string, RegisteredServerBatch>();
  private readings: PersistedReadingEntry[] = [];

  constructor(stateFilePath?: string) {
    this.stateFilePath =
      stateFilePath || path.join(process.cwd(), '.dairyguard-data', 'iot-state.json');
    this.loadFromDisk();
  }

  private loadFromDisk(): void {
    try {
      if (!fs.existsSync(this.stateFilePath)) return;
      const raw = fs.readFileSync(this.stateFilePath, 'utf-8');
      if (!raw.trim()) return;
      const parsed = JSON.parse(raw) as Partial<PersistedStateFile>;
      if (Array.isArray(parsed.devices)) {
        for (const d of parsed.devices) {
          if (d?.deviceId && d?.ownerUid) {
            this.devices.set(d.deviceId, d);
          }
        }
      }
      if (Array.isArray(parsed.batches)) {
        for (const b of parsed.batches) {
          if (b?.batchId && b?.ownerUid) {
            this.batches.set(b.batchId, b);
          }
        }
      }
      if (Array.isArray(parsed.readings)) {
        this.readings = parsed.readings.filter((r) => Boolean(r?.reading?.readingId));
      }
    } catch (err) {
      console.warn('DairyGuard AI: Failed to load persisted IoT registry state:', err);
    }
  }

  private saveToDisk(): void {
    const dir = path.dirname(this.stateFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    }
    const payload: PersistedStateFile = {
      devices: Array.from(this.devices.values()),
      batches: Array.from(this.batches.values()),
      readings: this.readings.slice(0, 2000)
    };
    const tmpPath = `${this.stateFilePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), { mode: 0o600 });
    fs.renameSync(tmpPath, this.stateFilePath);
  }

  private hashSecret(secret: string): { salt: string; hashHex: string } {
    const salt = crypto.randomBytes(16).toString('hex');
    const hashHex = crypto.scryptSync(secret, salt, 64).toString('hex');
    return { salt, hashHex };
  }

  private verifySecretAgainstHash(secret: string, salt: string, hashHex: string): boolean {
    const expected = Buffer.from(hashHex, 'hex');
    const derived = crypto.scryptSync(secret, salt, 64);
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  public listDevicesForOwner(ownerUid: string): SanitizedServerDevice[] {
    return Array.from(this.devices.values())
      .filter((d) => d.ownerUid === ownerUid)
      .map(sanitizeDeviceRecord);
  }

  public listBatchesForOwner(ownerUid: string): RegisteredServerBatch[] {
    return Array.from(this.batches.values()).filter((b) => b.ownerUid === ownerUid);
  }

  public registerDevice(params: {
    ownerUid: string;
    deviceId: string;
    label?: string;
    deviceSecret?: string;
    calibration?: IoTCalibrationConfig | null;
  }): { ok: true; device: SanitizedServerDevice } | { ok: false; status: number; error: string } {
    const cleanDeviceId = typeof params.deviceId === 'string' ? params.deviceId.trim() : '';
    if (!IOT_ID_REGEX.test(cleanDeviceId)) {
      return { ok: false, status: 400, error: 'Invalid deviceId. Expected 2-64 alphanumeric, underscore, or hyphen characters.' };
    }

    const existing = this.devices.get(cleanDeviceId);
    if (existing && existing.ownerUid !== params.ownerUid) {
      return {
        ok: false,
        status: 403,
        error: `Device "${cleanDeviceId}" is already owned by another farmer account.`
      };
    }

    let credentialSalt = existing?.credentialSalt ?? null;
    let credentialHashHex = existing?.credentialHashHex ?? null;

    if (params.deviceSecret !== undefined && params.deviceSecret !== '') {
      const cleanSecret = typeof params.deviceSecret === 'string' ? params.deviceSecret.trim() : '';
      if (cleanSecret.length < 12 || cleanSecret.length > 128) {
        return { ok: false, status: 400, error: 'Device secret must be between 12 and 128 characters.' };
      }
      const hashed = this.hashSecret(cleanSecret);
      credentialSalt = hashed.salt;
      credentialHashHex = hashed.hashHex;
    }

    const now = new Date().toISOString();
    const safeLabel =
      typeof params.label === 'string' && params.label.trim()
        ? params.label.trim().slice(0, 120)
        : existing?.label || `ESP32 Silage Probe (${cleanDeviceId})`;

    const activeCalibration = params.calibration !== undefined ? params.calibration : existing?.calibration ?? null;

    const record: RegisteredServerDevice = {
      deviceId: cleanDeviceId,
      ownerUid: params.ownerUid,
      label: safeLabel,
      credentialSalt,
      credentialHashHex,
      calibration: activeCalibration,
      calibrationStatus: activeCalibration ? 'calibrated' : 'uncalibrated',
      connectionState: existing?.connectionState || 'hardware_disconnected',
      lastBatchId: existing?.lastBatchId ?? null,
      lastReadingAt: existing?.lastReadingAt ?? null,
      createdAt: existing?.createdAt || now,
      updatedAt: now
    };

    this.devices.set(cleanDeviceId, record);
    this.saveToDisk();
    return { ok: true, device: sanitizeDeviceRecord(record) };
  }

  public setDeviceCredential(params: {
    ownerUid: string;
    deviceId: string;
    secret: string;
  }): { ok: true; device: SanitizedServerDevice } | { ok: false; status: number; error: string } {
    const cleanDeviceId = typeof params.deviceId === 'string' ? params.deviceId.trim() : '';
    if (!IOT_ID_REGEX.test(cleanDeviceId)) {
      return { ok: false, status: 400, error: 'Invalid deviceId.' };
    }

    const existing = this.devices.get(cleanDeviceId);
    if (!existing) {
      return { ok: false, status: 404, error: `Device "${cleanDeviceId}" is not registered.` };
    }
    if (existing.ownerUid !== params.ownerUid) {
      return { ok: false, status: 403, error: `Unauthorized: device "${cleanDeviceId}" belongs to another farmer.` };
    }

    const cleanSecret = typeof params.secret === 'string' ? params.secret.trim() : '';
    if (cleanSecret.length < 12 || cleanSecret.length > 128) {
      return { ok: false, status: 400, error: 'Device secret must be between 12 and 128 characters.' };
    }

    const hashed = this.hashSecret(cleanSecret);
    existing.credentialSalt = hashed.salt;
    existing.credentialHashHex = hashed.hashHex;
    existing.updatedAt = new Date().toISOString();

    this.devices.set(cleanDeviceId, existing);
    this.saveToDisk();
    return { ok: true, device: sanitizeDeviceRecord(existing) };
  }

  public registerBatch(params: {
    ownerUid: string;
    batchId: string;
    deviceId: string;
    feedType?: string;
  }): { ok: true; batch: RegisteredServerBatch } | { ok: false; status: number; error: string } {
    const cleanBatchId = typeof params.batchId === 'string' ? params.batchId.trim() : '';
    const cleanDeviceId = typeof params.deviceId === 'string' ? params.deviceId.trim() : '';

    if (!IOT_ID_REGEX.test(cleanBatchId) || !IOT_ID_REGEX.test(cleanDeviceId)) {
      return { ok: false, status: 400, error: 'Invalid batchId or deviceId.' };
    }

    const device = this.devices.get(cleanDeviceId);
    if (!device) {
      return { ok: false, status: 404, error: `Device "${cleanDeviceId}" must be registered before associating a batch.` };
    }
    if (device.ownerUid !== params.ownerUid) {
      return { ok: false, status: 403, error: `Unauthorized: device "${cleanDeviceId}" belongs to another farmer.` };
    }

    const existingBatch = this.batches.get(cleanBatchId);
    if (existingBatch && existingBatch.ownerUid !== params.ownerUid) {
      return { ok: false, status: 403, error: `Batch "${cleanBatchId}" is already registered to another farmer.` };
    }

    const now = new Date().toISOString();
    const safeFeedType =
      typeof params.feedType === 'string' && params.feedType.trim()
        ? params.feedType.trim().slice(0, 64)
        : existingBatch?.feedType || 'Maize Silage';

    const batch: RegisteredServerBatch = {
      batchId: cleanBatchId,
      ownerUid: params.ownerUid,
      deviceId: cleanDeviceId,
      feedType: safeFeedType,
      createdAt: existingBatch?.createdAt || now,
      updatedAt: now
    };

    this.batches.set(cleanBatchId, batch);
    this.saveToDisk();
    return { ok: true, batch };
  }

  public saveCalibration(params: {
    ownerUid: string;
    deviceId: string;
    dryRaw: number;
    wetRaw: number;
    minPct?: number;
    maxPct?: number;
  }): { ok: true; calibration: IoTCalibrationConfig; device: SanitizedServerDevice } | { ok: false; status: number; error: string } {
    const cleanDeviceId = typeof params.deviceId === 'string' ? params.deviceId.trim() : '';
    if (!IOT_ID_REGEX.test(cleanDeviceId)) {
      return { ok: false, status: 400, error: 'Invalid deviceId.' };
    }

    const device = this.devices.get(cleanDeviceId);
    if (!device) {
      return { ok: false, status: 404, error: `Unknown device "${cleanDeviceId}". Register device first.` };
    }
    if (device.ownerUid !== params.ownerUid) {
      return { ok: false, status: 403, error: `Unauthorized: device "${cleanDeviceId}" belongs to another farmer.` };
    }

    const minPct = params.minPct ?? 0;
    const maxPct = params.maxPct ?? 100;

    if (
      typeof params.dryRaw !== 'number' ||
      typeof params.wetRaw !== 'number' ||
      !Number.isFinite(params.dryRaw) ||
      !Number.isFinite(params.wetRaw) ||
      params.dryRaw < 0 ||
      params.dryRaw > 10000 ||
      params.wetRaw < 0 ||
      params.wetRaw > 10000 ||
      params.dryRaw === params.wetRaw
    ) {
      return { ok: false, status: 400, error: 'dryRaw and wetRaw must be distinct numbers between 0 and 10000.' };
    }
    if (
      typeof minPct !== 'number' ||
      typeof maxPct !== 'number' ||
      !Number.isFinite(minPct) ||
      !Number.isFinite(maxPct) ||
      minPct < 0 ||
      maxPct > 100 ||
      minPct >= maxPct
    ) {
      return { ok: false, status: 400, error: 'minPct and maxPct must be valid percentages with minPct < maxPct.' };
    }

    const now = new Date().toISOString();
    const calibration: IoTCalibrationConfig = {
      dryRaw: params.dryRaw,
      wetRaw: params.wetRaw,
      minPct,
      maxPct,
      calibratedAt: now,
      calibratedByUid: params.ownerUid
    };

    device.calibration = calibration;
    device.calibrationStatus = 'calibrated';
    device.updatedAt = now;
    this.devices.set(cleanDeviceId, device);
    this.saveToDisk();

    return { ok: true, calibration, device: sanitizeDeviceRecord(device) };
  }

  public ingestReading(params: {
    body: unknown;
    deviceSecretCandidate: string;
    scopedEnvSecret?: { secret: string; ownerUid: string } | null;
  }): { ok: true; reading: IoTSensorReading } | { ok: false; status: number; error: string } {
    const body = params.body as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      return { ok: false, status: 400, error: 'JSON request body is required.' };
    }

    const { deviceId, batchId, temperatureC, moistureRaw, timestamp } = body;

    if (typeof deviceId !== 'string' || !IOT_ID_REGEX.test(deviceId.trim())) {
      return { ok: false, status: 400, error: 'Invalid deviceId. Expected alphanumeric/underscore/hyphen string (2-64 chars).' };
    }
    if (typeof batchId !== 'string' || !IOT_ID_REGEX.test(batchId.trim())) {
      return { ok: false, status: 400, error: 'Invalid batchId. Expected alphanumeric/underscore/hyphen string (2-64 chars).' };
    }
    if (typeof temperatureC !== 'number' || !Number.isFinite(temperatureC) || temperatureC < -20 || temperatureC > 100) {
      return { ok: false, status: 400, error: 'Invalid temperatureC. Must be a finite number between -20 and 100 °C.' };
    }
    if (typeof moistureRaw !== 'number' || !Number.isFinite(moistureRaw) || moistureRaw < 0 || moistureRaw > 10000) {
      return { ok: false, status: 400, error: 'Invalid moistureRaw. Must be a finite ADC value between 0 and 10000.' };
    }
    if (typeof timestamp !== 'string' || timestamp.trim().length < 10 || timestamp.trim().length > 64 || Number.isNaN(Date.parse(timestamp))) {
      return { ok: false, status: 400, error: 'Invalid timestamp. Must be a valid ISO-8601 timestamp string.' };
    }

    const cleanDeviceId = deviceId.trim();
    const cleanBatchId = batchId.trim();
    const normalizedTimestamp = new Date(Date.parse(timestamp)).toISOString();

    // 1. Verify device is registered
    const device = this.devices.get(cleanDeviceId);
    if (!device) {
      return {
        ok: false,
        status: 404,
        error: `Unknown device "${cleanDeviceId}". Register this device under an authenticated farmer account first.`
      };
    }

    // 2. Verify device credential scoped strictly to this registered device
    const candidate = params.deviceSecretCandidate?.trim() || '';
    if (!candidate) {
      return { ok: false, status: 401, error: 'Missing device authentication credential.' };
    }

    let credentialAuthorized = false;
    if (device.credentialHashHex && device.credentialSalt) {
      credentialAuthorized = this.verifySecretAgainstHash(
        candidate,
        device.credentialSalt,
        device.credentialHashHex
      );
    } else if (
      params.scopedEnvSecret?.secret &&
      params.scopedEnvSecret?.ownerUid &&
      params.scopedEnvSecret.ownerUid === device.ownerUid
    ) {
      const a = crypto.createHash('sha256').update(params.scopedEnvSecret.secret).digest();
      const b = crypto.createHash('sha256').update(candidate).digest();
      credentialAuthorized = crypto.timingSafeEqual(a, b);
    } else {
      return {
        ok: false,
        status: 401,
        error: `No device credential configured for "${cleanDeviceId}". Set a per-device credential first.`
      };
    }

    if (!credentialAuthorized) {
      return { ok: false, status: 401, error: 'Invalid device credential.' };
    }

    // 3. Verify batch registration, owner match, and device association
    const batch = this.batches.get(cleanBatchId);
    if (!batch) {
      return {
        ok: false,
        status: 404,
        error: `Unregistered batch "${cleanBatchId}". Register this batch and associate it with "${cleanDeviceId}" before ingesting readings.`
      };
    }
    if (batch.ownerUid !== device.ownerUid) {
      return {
        ok: false,
        status: 403,
        error: `Unauthorized batch ownership: batch "${cleanBatchId}" does not belong to device owner.`
      };
    }
    if (batch.deviceId !== cleanDeviceId) {
      return {
        ok: false,
        status: 403,
        error: `Batch "${cleanBatchId}" is associated with "${batch.deviceId}", not "${cleanDeviceId}".`
      };
    }

    // 4. Prevent duplicate readings (same deviceId + batchId + ISO timestamp)
    const isDuplicate = this.readings.some(
      (entry) =>
        entry.reading.deviceId === cleanDeviceId &&
        entry.reading.batchId === cleanBatchId &&
        entry.reading.timestamp === normalizedTimestamp
    );
    if (isDuplicate) {
      return {
        ok: false,
        status: 409,
        error: `Duplicate reading rejected for ${cleanDeviceId} / ${cleanBatchId} at ${normalizedTimestamp}.`
      };
    }

    // 5. Compute moisturePercentage strictly if calibration exists
    const { moisturePercentage, calibrationStatus } = computeServerCalibratedMoisture(
      moistureRaw,
      device.calibration
    );

    const receivedAt = new Date().toISOString();
    const readingId = `R-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const reading: IoTSensorReading = {
      readingId,
      ownerUid: device.ownerUid,
      deviceId: cleanDeviceId,
      batchId: cleanBatchId,
      temperatureC: Number(temperatureC.toFixed(2)),
      moistureRaw: Math.round(moistureRaw),
      moisturePercentage,
      timestamp: normalizedTimestamp,
      receivedAt,
      calibrationStatus,
      source: 'esp32_authenticated'
    };

    this.readings.unshift({
      reading,
      receivedAt,
      syncedByUids: []
    });
    if (this.readings.length > 2000) {
      this.readings.length = 2000;
    }

    device.lastBatchId = cleanBatchId;
    device.lastReadingAt = normalizedTimestamp;
    device.connectionState = 'hardware_connected';
    device.updatedAt = receivedAt;
    this.devices.set(cleanDeviceId, device);
    this.saveToDisk();

    return { ok: true, reading };
  }

  public getBatchReadingsForOwner(
    ownerUid: string,
    batchId: string
  ):
    | { ok: true; batch: RegisteredServerBatch; latestReading: IoTSensorReading | null; readings: IoTSensorReading[] }
    | { ok: false; status: number; error: string } {
    const cleanBatchId = typeof batchId === 'string' ? batchId.trim() : '';
    if (!IOT_ID_REGEX.test(cleanBatchId)) {
      return { ok: false, status: 400, error: 'Invalid batchId.' };
    }

    const batch = this.batches.get(cleanBatchId);
    if (!batch) {
      return { ok: false, status: 404, error: `Batch "${cleanBatchId}" not found.` };
    }
    if (batch.ownerUid !== ownerUid) {
      return { ok: false, status: 403, error: `Unauthorized: batch "${cleanBatchId}" belongs to another farmer.` };
    }

    const batchReadings = this.readings
      .filter((entry) => entry.reading.batchId === cleanBatchId && entry.reading.ownerUid === ownerUid)
      .map((entry) => entry.reading)
      .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

    return {
      ok: true,
      batch,
      latestReading: batchReadings[0] || null,
      readings: batchReadings
    };
  }

  public getPendingReadingsForOwner(ownerUid: string): IoTSensorReading[] {
    return this.readings
      .filter(
        (entry) =>
          entry.reading.ownerUid === ownerUid &&
          !entry.syncedByUids.includes(ownerUid)
      )
      .slice(0, 100)
      .map((entry) => entry.reading);
  }

  public acknowledgeReadingsForOwner(ownerUid: string, readingIds: string[]): number {
    const idSet = new Set(readingIds);
    let ackCount = 0;
    for (const entry of this.readings) {
      if (
        entry.reading.ownerUid === ownerUid &&
        idSet.has(entry.reading.readingId) &&
        !entry.syncedByUids.includes(ownerUid)
      ) {
        entry.syncedByUids.push(ownerUid);
        ackCount++;
      }
    }
    if (ackCount > 0) {
      this.saveToDisk();
    }
    return ackCount;
  }

  public getStatusSummary(ownerUid: string | null) {
    if (!ownerUid) {
      return {
        authenticated: false,
        devicesCount: 0,
        batchesCount: 0,
        credentialConfigured: false,
        pendingCount: 0,
        latestHeartbeat: null,
        starterTierLimitation:
          'Firebase Starter Tier: persistent Cloud Firestore sync runs through authenticated farmer browser sessions via Firebase Client SDK and firestore.rules.'
      };
    }

    const ownedDevices = this.listDevicesForOwner(ownerUid);
    const ownedBatches = this.listBatchesForOwner(ownerUid);
    const pendingCount = this.getPendingReadingsForOwner(ownerUid).length;
    const latestDevice = [...ownedDevices]
      .filter((d) => Boolean(d.lastReadingAt))
      .sort((a, b) => Date.parse(b.lastReadingAt!) - Date.parse(a.lastReadingAt!))[0];

    return {
      authenticated: true,
      devicesCount: ownedDevices.length,
      batchesCount: ownedBatches.length,
      credentialConfigured: ownedDevices.some((d) => d.credentialConfigured),
      pendingCount,
      devices: ownedDevices,
      batches: ownedBatches,
      latestHeartbeat: latestDevice
        ? {
            deviceId: latestDevice.deviceId,
            batchId: latestDevice.lastBatchId || '',
            timestamp: latestDevice.lastReadingAt!,
            receivedAt: latestDevice.updatedAt
          }
        : null,
      starterTierLimitation:
        'Firebase Starter Tier: persistent Cloud Firestore sync runs through authenticated farmer browser sessions via Firebase Client SDK and firestore.rules.'
    };
  }
}
