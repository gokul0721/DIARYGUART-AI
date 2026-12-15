/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - IoT Sensor Monitoring Dashboard (Phases 1-7)
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Cpu,
  Wifi,
  WifiOff,
  Thermometer,
  Droplets,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Sparkles,
  Plus,
  RefreshCw,
  LogIn,
  LogOut,
  ShieldCheck,
  KeyRound,
  Activity,
  FlaskConical
} from 'lucide-react';
import {
  BatchRecord,
  IoTCalibrationConfig,
  IoTDeviceConnectionState,
  IoTDeviceRecord,
  IoTSensorBatch,
  IoTSensorReading
} from '../types';
import { useLanguage } from '../locales';
import {
  signInWithGoogle,
  signOutFirebase,
  useFirebaseAuth
} from '../firebase';
import {
  computeCalibratedMoisture,
  deriveHardwareConnectionState,
  ensureBatchInFirestore,
  ensureDeviceInFirestore,
  evaluateIoTSensorAlerts,
  isValidIoTId,
  markDeviceCredentialInFirestore,
  persistVerifiedReadingToFirestore,
  saveDeviceCalibrationInFirestore,
  subscribeToBatchReadings,
  subscribeToDevices,
  subscribeToSensorBatches
} from '../services/iotSensorService';

interface IoTSensorMonitoringViewProps {
  existingBatches?: BatchRecord[];
}

interface ServerIoTStatus {
  authenticated?: boolean;
  devicesCount?: number;
  batchesCount?: number;
  credentialConfigured: boolean;
  pendingCount: number;
  devices?: {
    deviceId: string;
    credentialConfigured: boolean;
    calibrationStatus: 'calibrated' | 'uncalibrated';
  }[];
  latestHeartbeat: {
    deviceId: string;
    batchId: string;
    timestamp: string;
    receivedAt: string;
  } | null;
  starterTierLimitation?: string;
}

interface TelemetryChartProps {
  title: string;
  unit: string;
  points: { label: string; value: number; tooltip: string }[];
  strokeColor: string;
  fillColor: string;
  warnLine?: number;
  critLine?: number;
  minRange?: number;
  maxRange?: number;
  emptyText: string;
}

const TelemetrySvgChart: React.FC<TelemetryChartProps> = ({
  title,
  unit,
  points,
  strokeColor,
  fillColor,
  warnLine,
  critLine,
  minRange,
  maxRange,
  emptyText
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between min-h-[240px]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm text-slate-900">{title}</h3>
          <span className="text-xs font-mono text-slate-400">{unit}</span>
        </div>
        <div className="flex-1 flex items-center justify-center border border-dashed border-slate-200 rounded-lg bg-slate-50/70 p-6 text-xs text-slate-500 text-center">
          {emptyText}
        </div>
      </div>
    );
  }

  const width = 520;
  const height = 180;
  const padLeft = 40;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const vals = points.map((p) => p.value);
  const rawMin = minRange !== undefined ? Math.min(minRange, ...vals) : Math.min(...vals);
  const rawMax = maxRange !== undefined ? Math.max(maxRange, ...vals) : Math.max(...vals);
  const span = rawMax - rawMin || 10;
  const yMin = rawMin - span * 0.1;
  const yMax = rawMax + span * 0.1;
  const ySpan = yMax - yMin || 1;

  const toX = (idx: number) =>
    points.length === 1
      ? padLeft + plotW / 2
      : padLeft + (idx / (points.length - 1)) * plotW;

  const toY = (v: number) => padTop + plotH - ((v - yMin) / ySpan) * plotH;

  const coords = points.map((p, i) => ({ x: toX(i), y: toY(p.value), ...p }));
  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const yTicks = [yMin, yMin + ySpan / 2, yMax];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-sm text-slate-900">{title}</h3>
        <span className="text-xs font-mono font-semibold text-slate-500">
          {points[points.length - 1].value.toFixed(1)} {unit}
        </span>
      </div>

      <div className="relative w-full">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible select-none">
          {/* Horizontal grid & Y labels */}
          {yTicks.map((tick, idx) => {
            const y = toY(tick);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  {tick.toFixed(0)}
                </text>
              </g>
            );
          })}

          {/* Warning & Critical threshold lines */}
          {warnLine !== undefined && warnLine >= yMin && warnLine <= yMax && (
            <line
              x1={padLeft}
              y1={toY(warnLine)}
              x2={width - padRight}
              y2={toY(warnLine)}
              stroke="#f59e0b"
              strokeDasharray="5 4"
              strokeWidth={1.25}
            />
          )}
          {critLine !== undefined && critLine >= yMin && critLine <= yMax && (
            <line
              x1={padLeft}
              y1={toY(critLine)}
              x2={width - padRight}
              y2={toY(critLine)}
              stroke="#e11d48"
              strokeDasharray="5 4"
              strokeWidth={1.25}
            />
          )}

          {/* Area & line */}
          {areaPath && <path d={areaPath} fill={fillColor} opacity={0.18} />}
          {coords.length > 1 && (
            <path
              d={linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data nodes */}
          {coords.map((c, idx) => (
            <g key={idx}>
              <circle
                cx={c.x}
                cy={c.y}
                r={hoverIdx === idx ? 5.5 : 3.5}
                fill="#ffffff"
                stroke={strokeColor}
                strokeWidth={2.2}
                className="cursor-pointer transition-all"
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
              />
              {(idx === 0 || idx === coords.length - 1 || (coords.length > 4 && idx === Math.floor(coords.length / 2))) && (
                <text
                  x={c.x}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-slate-400 text-[9px] font-mono"
                >
                  {c.label}
                </text>
              )}
            </g>
          ))}
        </svg>

        {hoverIdx !== null && coords[hoverIdx] && (
          <div className="mt-1 px-2.5 py-1 rounded bg-slate-900 text-white text-[11px] font-mono inline-block">
            {coords[hoverIdx].tooltip}
          </div>
        )}
      </div>
    </div>
  );
};

export const IoTSensorMonitoringView: React.FC<IoTSensorMonitoringViewProps> = ({
  existingBatches = []
}) => {
  const { language, t } = useLanguage();
  const { user, authReady } = useFirebaseAuth();

  // Explicit Mode Switch: Never fake hardware connection; default is live view (which stays hardware_disconnected until authenticated reading exists)
  const [simulationMode, setSimulationMode] = useState<boolean>(false);

  // Selected batch & device
  const [selectedBatchId, setSelectedBatchId] = useState<string>('DG-001');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('ESP32-001');
  const [newBatchInput, setNewBatchInput] = useState<string>('');

  // Firestore Live State
  const [devices, setDevices] = useState<IoTDeviceRecord[]>([]);
  const [firestoreBatches, setFirestoreBatches] = useState<IoTSensorBatch[]>([]);
  const [firestoreReadings, setFirestoreReadings] = useState<IoTSensorReading[]>([]);
  const [firestoreAsyncError, setFirestoreAsyncError] = useState<Error | null>(null);
  const [isSyncingReadings, setIsSyncingReadings] = useState<boolean>(false);

  // Isolated Demo / Simulation State (NEVER persisted to Firestore sensorReadings)
  const [simReadings, setSimReadings] = useState<IoTSensorReading[]>([]);
  const [simCalibration, setSimCalibration] = useState<IoTCalibrationConfig | null>(null);

  // Calibration Form State
  const [dryRawInput, setDryRawInput] = useState<string>('2950');
  const [wetRawInput, setWetRawInput] = useState<string>('1150');
  const [calibrationMessage, setCalibrationMessage] = useState<string>('');
  const [calibrationError, setCalibrationError] = useState<string>('');
  const [isSavingCalibration, setIsSavingCalibration] = useState<boolean>(false);

  // Server Credential & Device Registration State
  const [serverStatus, setServerStatus] = useState<ServerIoTStatus | null>(null);
  const [previewSecretInput, setPreviewSecretInput] = useState<string>('');
  const [credentialFeedback, setCredentialFeedback] = useState<string>('');
  const [credentialError, setCredentialError] = useState<string>('');
  const [regDeviceId, setRegDeviceId] = useState<string>('ESP32-001');
  const [regDeviceLabel, setRegDeviceLabel] = useState<string>('');
  const [regDeviceSecret, setRegDeviceSecret] = useState<string>('');
  const [regFeedback, setRegFeedback] = useState<string>('');
  const [regError, setRegError] = useState<string>('');
  const [isRegisteringDevice, setIsRegisteringDevice] = useState<boolean>(false);

  // Gemini Trend Interpretation State
  const [geminiInterpretation, setGeminiInterpretation] = useState<string>('');
  const [geminiModelUsed, setGeminiModelUsed] = useState<string>('');
  const [geminiError, setGeminiError] = useState<string>('');
  const [isAnalyzingTrends, setIsAnalyzingTrends] = useState<boolean>(false);

  // Auth action feedback
  const [authError, setAuthError] = useState<string>('');

  // Propagate fatal Firestore permission/sync errors to FirestoreErrorBoundary
  if (firestoreAsyncError) {
    throw firestoreAsyncError;
  }

  // Merged batch options list
  const availableBatchIds = useMemo(() => {
    const set = new Set<string>(['DG-001']);
    firestoreBatches.forEach((b) => {
      if (isValidIoTId(b.batchId)) set.add(b.batchId);
    });
    existingBatches.forEach((b) => {
      if (isValidIoTId(b.batch_id)) set.add(b.batch_id);
    });
    if (isValidIoTId(selectedBatchId)) set.add(selectedBatchId);
    return Array.from(set);
  }, [firestoreBatches, existingBatches, selectedBatchId]);

  const availableDeviceIds = useMemo(() => {
    const set = new Set<string>(['ESP32-001']);
    devices.forEach((d) => {
      if (isValidIoTId(d.deviceId)) set.add(d.deviceId);
    });
    return Array.from(set);
  }, [devices]);

  const activeDeviceRecord = useMemo(
    () => devices.find((d) => d.deviceId === selectedDeviceId) || null,
    [devices, selectedDeviceId]
  );

  // Sync calibration inputs when device changes
  useEffect(() => {
    const cal = simulationMode ? simCalibration : activeDeviceRecord?.calibration;
    if (cal) {
      setDryRawInput(String(cal.dryRaw));
      setWetRawInput(String(cal.wetRaw));
    }
  }, [activeDeviceRecord, simCalibration, simulationMode]);

  // Seed initial simulation preview readings ONLY when entering Demo / Simulation Mode
  const buildInitialSimulationReadings = useCallback(
    (batchId: string, deviceId: string, cal: IoTCalibrationConfig | null): IoTSensorReading[] => {
      const now = Date.now();
      const samples = [
        { offsetMin: 50, temp: 24.8, raw: 1790 },
        { offsetMin: 40, temp: 25.3, raw: 1775 },
        { offsetMin: 30, temp: 26.1, raw: 1760 },
        { offsetMin: 20, temp: 26.8, raw: 1750 },
        { offsetMin: 10, temp: 27.4, raw: 1735 },
        { offsetMin: 1, temp: 27.9, raw: 1720 }
      ];
      return samples
        .map((s, idx) => {
          const { moisturePercentage, calibrationStatus } = computeCalibratedMoisture(s.raw, cal);
          return {
            readingId: `SIM-${now}-${idx}`,
            deviceId,
            batchId,
            temperatureC: s.temp,
            moistureRaw: s.raw,
            moisturePercentage,
            timestamp: new Date(now - s.offsetMin * 60 * 1000).toISOString(),
            calibrationStatus,
            source: 'demo_simulation' as const
          };
        })
        .reverse();
    },
    []
  );

  const handleToggleSimulationMode = (enable: boolean) => {
    setSimulationMode(enable);
    setGeminiInterpretation('');
    setGeminiError('');
    if (enable && simReadings.length === 0) {
      setSimReadings(buildInitialSimulationReadings(selectedBatchId, selectedDeviceId, simCalibration));
    }
  };

  // Real-time Firestore listeners (strictly gated on authReady + authenticated user UID)
  useEffect(() => {
    if (!authReady || !user || !user.uid) {
      setDevices([]);
      setFirestoreBatches([]);
      setFirestoreReadings([]);
      return;
    }

    const unsubDevices = subscribeToDevices(
      user.uid,
      (items) => setDevices(items),
      (err) => setFirestoreAsyncError(err)
    );
    const unsubBatches = subscribeToSensorBatches(
      user.uid,
      (items) => setFirestoreBatches(items),
      (err) => setFirestoreAsyncError(err)
    );

    return () => {
      unsubDevices();
      unsubBatches();
    };
  }, [authReady, user]);

  useEffect(() => {
    if (!authReady || !user || !user.uid || !isValidIoTId(selectedBatchId)) {
      setFirestoreReadings([]);
      return;
    }

    const unsubReadings = subscribeToBatchReadings(
      user.uid,
      selectedBatchId,
      (items) => setFirestoreReadings(items),
      (err) => setFirestoreAsyncError(err)
    );

    return () => unsubReadings();
  }, [authReady, user, selectedBatchId]);

  // Poll server IoT status & commit verified pending ESP32 readings into authenticated farmer's Firestore
  const syncPendingServerReadings = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      let idToken: string | null = null;
      if (user && user.uid) {
        idToken = await user.getIdToken();
        headers['Authorization'] = `Bearer ${idToken}`;
      }

      const statusRes = await fetch('/api/sensors/status', { headers });
      if (statusRes.ok) {
        const statusData: ServerIoTStatus = await statusRes.json();
        setServerStatus(statusData);

        if (idToken && user?.uid && statusData.pendingCount > 0) {
          setIsSyncingReadings(true);
          const pendingRes = await fetch('/api/sensors/readings/pending', {
            headers: { Authorization: `Bearer ${idToken}` }
          });
          if (pendingRes.ok) {
            const { readings } = (await pendingRes.json()) as { readings: IoTSensorReading[] };
            if (Array.isArray(readings) && readings.length > 0) {
              const syncedIds: string[] = [];
              for (const r of readings) {
                await persistVerifiedReadingToFirestore(user.uid, r);
                syncedIds.push(r.readingId);
              }
              await fetch('/api/sensors/readings/ack', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${idToken}`
                },
                body: JSON.stringify({ readingIds: syncedIds })
              });
              // Refresh status count
              const refreshRes = await fetch('/api/sensors/status', { headers });
              if (refreshRes.ok) {
                setServerStatus(await refreshRes.json());
              }
            }
          }
          setIsSyncingReadings(false);
        }
      }
    } catch (err) {
      setIsSyncingReadings(false);
      console.warn('IoT sync notice:', err);
    }
  }, [user]);

  useEffect(() => {
    syncPendingServerReadings();
    const timer = setInterval(syncPendingServerReadings, 6000);
    return () => clearInterval(timer);
  }, [syncPendingServerReadings]);

  // Determine displayed readings & explicit 3-state device connection status
  const displayedReadings = useMemo(() => {
    if (simulationMode) {
      return simReadings.filter((r) => r.batchId === selectedBatchId || simReadings.length > 0);
    }
    return firestoreReadings.filter((r) => r.source === 'esp32_authenticated');
  }, [simulationMode, simReadings, firestoreReadings, selectedBatchId]);

  const latestReading = displayedReadings.length > 0 ? displayedReadings[0] : null;

  const connectionState: IoTDeviceConnectionState = useMemo(() => {
    if (simulationMode) return 'demo_simulation';
    return deriveHardwareConnectionState(activeDeviceRecord, latestReading);
  }, [simulationMode, activeDeviceRecord, latestReading]);

  const activeAlerts = useMemo(
    () => evaluateIoTSensorAlerts(latestReading, connectionState),
    [latestReading, connectionState]
  );

  const chronologicalReadings = useMemo(
    () => [...displayedReadings].sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp)),
    [displayedReadings]
  );

  const tempChartPoints = useMemo(
    () =>
      chronologicalReadings.map((r) => {
        const d = new Date(r.timestamp);
        const label = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return {
          label,
          value: r.temperatureC,
          tooltip: `${d.toLocaleString()} — ${r.temperatureC.toFixed(1)} °C`
        };
      }),
    [chronologicalReadings]
  );

  const hasCalibratedSeries = useMemo(
    () =>
      chronologicalReadings.length > 0 &&
      chronologicalReadings.every(
        (r) => r.calibrationStatus === 'calibrated' && typeof r.moisturePercentage === 'number'
      ),
    [chronologicalReadings]
  );

  const moistureChartPoints = useMemo(
    () =>
      chronologicalReadings.map((r) => {
        const d = new Date(r.timestamp);
        const label = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const val = hasCalibratedSeries && r.moisturePercentage !== null ? r.moisturePercentage : r.moistureRaw;
        const unitLabel = hasCalibratedSeries ? '%' : t.iotRawAdcUnit;
        return {
          label,
          value: val,
          tooltip: `${d.toLocaleString()} — ${val} ${unitLabel}`
        };
      }),
    [chronologicalReadings, hasCalibratedSeries, t.iotRawAdcUnit]
  );

  // Handlers
  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setAuthError(err?.message || 'Google sign-in failed.');
    }
  };

  const handleAddBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newBatchInput.trim().toUpperCase();
    if (!isValidIoTId(cleaned)) return;
    if (user?.uid && !simulationMode) {
      await ensureDeviceInFirestore(user.uid, selectedDeviceId, `ESP32 Silage Probe (${selectedDeviceId})`);
      await ensureBatchInFirestore(user.uid, cleaned, selectedDeviceId, 'Maize Silage');
      try {
        const idToken = await user.getIdToken();
        await fetch('/api/sensors/devices/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`
          },
          body: JSON.stringify({
            deviceId: selectedDeviceId,
            label: activeDeviceRecord?.label || `ESP32 Silage Probe (${selectedDeviceId})`,
            batchId: cleaned,
            feedType: 'Maize Silage'
          })
        });
      } catch {
        // Non-blocking sync
      }
    }
    setSelectedBatchId(cleaned);
    setNewBatchInput('');
    if (simulationMode) {
      setSimReadings(buildInitialSimulationReadings(cleaned, selectedDeviceId, simCalibration));
    }
  };

  const handleRegisterDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegFeedback('');
    if (!user || !user.uid) {
      setRegError(t.iotSignInPromptTitle);
      return;
    }

    const cleanId = regDeviceId.trim();
    if (!isValidIoTId(cleanId)) {
      setRegError('Invalid Device ID.');
      return;
    }
    const cleanLabel = regDeviceLabel.trim() || `ESP32 Silage Probe (${cleanId})`;
    const cleanSecret = regDeviceSecret.trim();

    setIsRegisteringDevice(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/sensors/devices/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        },
        body: JSON.stringify({
          deviceId: cleanId,
          label: cleanLabel,
          deviceSecret: cleanSecret || undefined,
          batchId: selectedBatchId,
          feedType: 'Maize Silage'
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to register device');
      }

      await ensureDeviceInFirestore(user.uid, cleanId, cleanLabel);
      if (cleanSecret) {
        await markDeviceCredentialInFirestore(user.uid, cleanId, cleanLabel, true);
      }
      await ensureBatchInFirestore(user.uid, selectedBatchId, cleanId, 'Maize Silage');

      setSelectedDeviceId(cleanId);
      setRegDeviceSecret('');
      setRegFeedback(`${t.iotDeviceRegisteredSuccess}: ${cleanId}`);
      await syncPendingServerReadings();
    } catch (err: any) {
      setRegError(err?.message || 'Device registration failed');
    } finally {
      setIsRegisteringDevice(false);
    }
  };

  const handleSaveCalibration = async (e: React.FormEvent) => {
    e.preventDefault();
    setCalibrationError('');
    setCalibrationMessage('');
    const dryRaw = Number(dryRawInput);
    const wetRaw = Number(wetRawInput);

    if (!Number.isFinite(dryRaw) || !Number.isFinite(wetRaw) || dryRaw === wetRaw || dryRaw < 0 || wetRaw < 0 || dryRaw > 10000 || wetRaw > 10000) {
      setCalibrationError('Invalid ADC values (0-10000, dry != wet).');
      return;
    }

    if (simulationMode) {
      const simCal: IoTCalibrationConfig = {
        dryRaw,
        wetRaw,
        minPct: 0,
        maxPct: 100,
        calibratedAt: new Date().toISOString(),
        calibratedByUid: 'simulation'
      };
      setSimCalibration(simCal);
      setSimReadings((prev) =>
        prev.map((r) => {
          const { moisturePercentage, calibrationStatus } = computeCalibratedMoisture(r.moistureRaw, simCal);
          return { ...r, moisturePercentage, calibrationStatus };
        })
      );
      setCalibrationMessage(`${t.iotCalibrationSaved} (${selectedDeviceId})`);
      return;
    }

    if (!user || !user.uid) {
      setCalibrationError(t.iotSignInPromptTitle);
      return;
    }

    setIsSavingCalibration(true);
    try {
      const idToken = await user.getIdToken();
      await saveDeviceCalibrationInFirestore(user.uid, selectedDeviceId, dryRaw, wetRaw, 0, 100);
      await fetch('/api/sensors/devices/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        },
        body: JSON.stringify({
          deviceId: selectedDeviceId,
          label: activeDeviceRecord?.label || `ESP32 Silage Probe (${selectedDeviceId})`,
          batchId: selectedBatchId
        })
      });
      const res = await fetch('/api/sensors/calibration', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        },
        body: JSON.stringify({ deviceId: selectedDeviceId, dryRaw, wetRaw, minPct: 0, maxPct: 100 })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Calibration sync failed');
      }
      setCalibrationMessage(`${t.iotCalibrationSaved} (${selectedDeviceId})`);
      await syncPendingServerReadings();
    } catch (err: any) {
      setCalibrationError(err?.message || 'Failed to save calibration');
    } finally {
      setIsSavingCalibration(false);
    }
  };

  const handleSavePreviewCredential = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredentialError('');
    setCredentialFeedback('');
    if (!user || !user.uid) {
      setCredentialError(t.iotSignInPromptTitle);
      return;
    }
    try {
      const idToken = await user.getIdToken();
      // Ensure device exists on server under farmer account first
      await fetch('/api/sensors/devices/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        },
        body: JSON.stringify({
          deviceId: selectedDeviceId,
          label: activeDeviceRecord?.label || `ESP32 Silage Probe (${selectedDeviceId})`,
          batchId: selectedBatchId
        })
      });
      const res = await fetch('/api/sensors/device-credential', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        },
        body: JSON.stringify({ deviceId: selectedDeviceId, secret: previewSecretInput })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save device credential');
      }
      await markDeviceCredentialInFirestore(
        user.uid,
        selectedDeviceId,
        activeDeviceRecord?.label || `ESP32 Silage Probe (${selectedDeviceId})`,
        true
      );
      setPreviewSecretInput('');
      setCredentialFeedback(`${t.iotCredentialForDevice} (${selectedDeviceId}) ✓`);
      await syncPendingServerReadings();
    } catch (err: any) {
      setCredentialError(err?.message || 'Failed to save credential');
    }
  };

  const handleInjectSimReading = (heatSpike = false) => {
    const prev = simReadings[0];
    const nextTemp = heatSpike
      ? 34.4
      : Number(((prev?.temperatureC ?? 27.0) + (Math.random() * 1.2 - 0.4)).toFixed(1));
    const nextRaw = heatSpike
      ? 1480
      : Math.round((prev?.moistureRaw ?? 1740) + (Math.random() * 60 - 30));
    const { moisturePercentage, calibrationStatus } = computeCalibratedMoisture(nextRaw, simCalibration);
    const reading: IoTSensorReading = {
      readingId: `SIM-${Date.now()}`,
      deviceId: selectedDeviceId,
      batchId: selectedBatchId,
      temperatureC: nextTemp,
      moistureRaw: nextRaw,
      moisturePercentage,
      timestamp: new Date().toISOString(),
      calibrationStatus,
      source: 'demo_simulation'
    };
    setSimReadings((current) => [reading, ...current].slice(0, 30));
  };

  const handleInterpretTrends = async () => {
    setGeminiError('');
    setGeminiInterpretation('');
    if (displayedReadings.length === 0) {
      setGeminiError(t.iotNoDataToInterpret);
      return;
    }
    setIsAnalyzingTrends(true);
    try {
      const res = await fetch('/api/sensors/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batchId: selectedBatchId,
          deviceId: selectedDeviceId,
          connectionState,
          readings: chronologicalReadings,
          language
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Trend interpretation request failed');
      }
      setGeminiInterpretation(data.interpretation);
      setGeminiModelUsed(data.model || 'gemini-4-hydrogen');
    } catch (err: any) {
      setGeminiError(err?.message || 'Failed to analyze sensor trends.');
    } finally {
      setIsAnalyzingTrends(false);
    }
  };

  const resolveAlertLabel = (code: string) => {
    if (code === 'HIGH_TEMP') return t.iotAlertHighTemp;
    if (code === 'HEATING_WARNING') return t.iotAlertHeatingWarning;
    if (code === 'MOISTURE_HIGH') return t.iotAlertMoistureHigh;
    if (code === 'MOISTURE_LOW') return t.iotAlertMoistureLow;
    if (code === 'UNCALIBRATED') return t.iotAlertUncalibrated;
    return t.iotAlertDeviceOffline;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Header & Explicit 3-State Device Status */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-md border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <Cpu className="w-3.5 h-3.5" />
                <span>{selectedDeviceId}</span>
              </span>

              {/* 3 Distinct Explicit Connection States */}
              {connectionState === 'hardware_connected' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500 text-slate-950">
                  <Wifi className="w-3.5 h-3.5" />
                  <span>{t.iotStateHardwareConnected}</span>
                </span>
              )}
              {connectionState === 'demo_simulation' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-950">
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>{t.iotStateDemoSimulation}</span>
                </span>
              )}
              {connectionState === 'hardware_disconnected' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>{t.iotStateHardwareDisconnected}</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl font-black tracking-tight">{t.iotSensorMonitoring}</h1>
            <p className="text-xs sm:text-sm text-slate-300">{t.iotSensorMonitoringSubtitle}</p>
          </div>

          {/* Explicit Hardware vs Demo/Simulation Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleToggleSimulationMode(false)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                !simulationMode
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              <Wifi className="w-3.5 h-3.5" />
              <span>{t.iotSwitchToHardware}</span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleSimulationMode(true)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                simulationMode
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>{t.iotSwitchToSimulation}</span>
            </button>

            {!simulationMode && (
              <button
                type="button"
                onClick={syncPendingServerReadings}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                title="Refresh"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncingReadings ? 'animate-spin text-emerald-400' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* Status-Specific Integrity Notice */}
        <div className="mt-4">
          {connectionState === 'demo_simulation' && (
            <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{t.iotSimulationDisclaimer}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleInjectSimReading(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] cursor-pointer"
                >
                  {t.iotInjectSimReading}
                </button>
                <button
                  type="button"
                  onClick={() => handleInjectSimReading(true)}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-bold text-[11px] cursor-pointer"
                >
                  {t.iotInjectSimHeatSpike}
                </button>
                <button
                  type="button"
                  onClick={() => setSimReadings(buildInitialSimulationReadings(selectedBatchId, selectedDeviceId, simCalibration))}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] border border-slate-700 cursor-pointer"
                >
                  {t.iotClearSimData}
                </button>
              </div>
            </div>
          )}

          {connectionState === 'hardware_disconnected' && (
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300 text-xs flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{t.iotDisconnectedNotice}</span>
            </div>
          )}

          {connectionState === 'hardware_connected' && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t.iotConnectedNotice}</span>
            </div>
          )}
        </div>
      </div>

      {/* Firebase Authentication Gate Banner (Live Hardware / Cloud Firestore Persistence) */}
      {!simulationMode && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {t.iotSignedInAs}: <span className="font-mono text-emerald-700">{user.email}</span>
                </p>
                {isSyncingReadings && (
                  <p className="text-[11px] text-emerald-600 font-medium">{t.iotSyncingReadings}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <LogIn className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-900">{t.iotSignInPromptTitle}</p>
                <p className="text-xs text-slate-500">{t.iotSignInPromptDesc}</p>
                {authError && <p className="text-xs text-rose-600 mt-1">{authError}</p>}
              </div>
            </div>
          )}

          <div className="shrink-0">
            {user ? (
              <button
                type="button"
                onClick={signOutFirebase}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.iotSignOut}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{t.iotSignInWithGoogle}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Batch & Device Selector Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            {t.iotBatchSelection}
          </label>
          <select
            value={selectedBatchId}
            onChange={(e) => setSelectedBatchId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {availableBatchIds.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            {t.iotDeviceLabel}
          </label>
          <select
            value={selectedDeviceId}
            onChange={(e) => setSelectedDeviceId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {availableDeviceIds.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleAddBatch} className="flex items-center gap-2">
          <input
            type="text"
            value={newBatchInput}
            onChange={(e) => setNewBatchInput(e.target.value)}
            placeholder={t.iotNewBatchPlaceholder}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.iotAddBatchBtn}</span>
          </button>
        </form>
      </div>

      {/* 4 Telemetry Readout Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Temperature °C */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>{t.iotTempCelsius}</span>
            <Thermometer className="w-4 h-4 text-rose-500" />
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900 font-mono">
            {latestReading ? `${latestReading.temperatureC.toFixed(1)} °C` : '--'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 font-mono">
            {selectedBatchId} • {latestReading ? latestReading.deviceId : selectedDeviceId}
          </p>
        </div>

        {/* Raw Moisture Sensor Reading */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>{t.iotRawMoisture}</span>
            <Activity className="w-4 h-4 text-sky-600" />
          </div>
          <p className="mt-2 text-3xl font-black text-slate-900 font-mono">
            {latestReading ? latestReading.moistureRaw : '--'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">{t.iotRawAdcUnit}</p>
        </div>

        {/* Calibrated Moisture % (ONLY when calibration exists) */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>{t.iotCalibratedMoisture}</span>
            <Droplets className="w-4 h-4 text-emerald-600" />
          </div>
          {latestReading &&
          latestReading.calibrationStatus === 'calibrated' &&
          latestReading.moisturePercentage !== null ? (
            <>
              <p className="mt-2 text-3xl font-black text-emerald-700 font-mono">
                {latestReading.moisturePercentage.toFixed(1)}%
              </p>
              <span className="mt-1 inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                {t.iotCalibratedStatus}
              </span>
            </>
          ) : (
            <>
              <p className="mt-2 text-xl font-black text-amber-700">
                {t.iotUncalibratedStatus}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 leading-snug">
                {t.iotCalibrationRequiredLabel}
              </p>
            </>
          )}
        </div>

        {/* Last Received Timestamp */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-500">
            <span>{t.iotLastReceivedTimestamp}</span>
            <Clock className="w-4 h-4 text-slate-500" />
          </div>
          <p className="mt-2 text-sm font-bold text-slate-900 font-mono break-words">
            {latestReading ? new Date(latestReading.timestamp).toLocaleString() : t.iotNoReadingYet}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {displayedReadings.length} {t.iotReadingsCount}
          </p>
        </div>
      </div>

      {/* History Graphs: Temperature & Moisture */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TelemetrySvgChart
          title={t.iotTempHistoryChart}
          unit="°C"
          points={tempChartPoints}
          strokeColor="#e11d48"
          fillColor="#fda4af"
          warnLine={28}
          critLine={33}
          minRange={18}
          maxRange={36}
          emptyText={t.iotNoReadingYet}
        />

        <TelemetrySvgChart
          title={`${t.iotMoistureHistoryChart} (${hasCalibratedSeries ? '%' : t.iotRawAdcUnit})`}
          unit={hasCalibratedSeries ? '%' : t.iotRawAdcUnit}
          points={moistureChartPoints}
          strokeColor="#0284c7"
          fillColor="#7dd3fc"
          warnLine={hasCalibratedSeries ? 72 : undefined}
          minRange={hasCalibratedSeries ? 40 : 1000}
          maxRange={hasCalibratedSeries ? 85 : 3000}
          emptyText={t.iotNoReadingYet}
        />
      </div>

      {/* Sensor Alerts + Calibration + Device Credential Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sensor Alerts */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
          <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>{t.iotSensorAlertsTitle}</span>
          </h3>

          {activeAlerts.length === 0 ? (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
              {t.iotNoSensorAlerts}
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 rounded-lg border text-xs ${
                    alert.severity === 'CRITICAL'
                      ? 'bg-rose-50 border-rose-200 text-rose-900'
                      : alert.severity === 'WARNING'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-bold">
                    <span>{t.status(alert.severity)}</span>
                    {alert.value && <span className="font-mono">{alert.value}</span>}
                  </div>
                  <p className="mt-1">{resolveAlertLabel(alert.code)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Probe Moisture Calibration */}
        <form onSubmit={handleSaveCalibration} className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-600" />
              <span>{t.iotCalibrationPanelTitle}</span>
            </h3>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                (simulationMode ? simCalibration : activeDeviceRecord?.calibration)
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {(simulationMode ? simCalibration : activeDeviceRecord?.calibration)
                ? t.iotCalibratedStatus
                : t.iotUncalibratedStatus}
            </span>
          </div>

          <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5 leading-snug">
            {t.iotCapacitiveProbeNotice}
          </p>

          {(simulationMode ? simCalibration : activeDeviceRecord?.calibration) && (
            <div className="text-[11px] font-mono text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 space-y-0.5">
              <div>
                {t.iotCalibrationDateLabel}:{' '}
                {new Date(
                  (simulationMode ? simCalibration : activeDeviceRecord?.calibration)!.calibratedAt
                ).toLocaleString()}
              </div>
              {!simulationMode && activeDeviceRecord?.calibration?.calibratedByUid && (
                <div className="truncate">
                  UID: {activeDeviceRecord.calibration.calibratedByUid}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t.iotDryRawLabel}</label>
              <input
                type="number"
                value={dryRawInput}
                onChange={(e) => setDryRawInput(e.target.value)}
                min={0}
                max={10000}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">{t.iotWetRawLabel}</label>
              <input
                type="number"
                value={wetRawInput}
                onChange={(e) => setWetRawInput(e.target.value)}
                min={0}
                max={10000}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono"
              />
            </div>
          </div>

          {calibrationError && <p className="text-xs text-rose-600 font-medium">{calibrationError}</p>}
          {calibrationMessage && <p className="text-xs text-emerald-700 font-medium">{calibrationMessage}</p>}

          <button
            type="submit"
            disabled={isSavingCalibration}
            className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            {t.iotSaveCalibrationBtn}
          </button>
        </form>

        {/* Per-Farmer Device Registration & Per-Device Credential */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
          <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-slate-700" />
            <span>{t.iotRegisterDeviceTitle}</span>
          </h3>

          <p className="text-[11px] text-slate-600 leading-relaxed">
            {t.iotStarterTierNotice}
          </p>

          {user?.uid ? (
            <>
              <form onSubmit={handleRegisterDevice} className="space-y-2 border-t border-slate-100 pt-2">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={regDeviceId}
                    onChange={(e) => setRegDeviceId(e.target.value)}
                    placeholder={t.iotDeviceIdPlaceholder}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={regDeviceLabel}
                    onChange={(e) => setRegDeviceLabel(e.target.value)}
                    placeholder={t.iotDeviceLabelPlaceholder}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <input
                  type="password"
                  value={regDeviceSecret}
                  onChange={(e) => setRegDeviceSecret(e.target.value)}
                  placeholder={t.iotSetPreviewSecretPlaceholder}
                  minLength={12}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono"
                />
                <button
                  type="submit"
                  disabled={isRegisteringDevice}
                  className="w-full py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {t.iotRegisterDeviceBtn}
                </button>
                {regError && <p className="text-xs text-rose-600 font-medium">{regError}</p>}
                {regFeedback && <p className="text-xs text-emerald-700 font-medium">{regFeedback}</p>}
              </form>

              <form onSubmit={handleSavePreviewCredential} className="space-y-2 border-t border-slate-100 pt-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                  <span>{t.iotCredentialForDevice}: {selectedDeviceId}</span>
                  <span
                    className={
                      serverStatus?.devices?.find((d) => d.deviceId === selectedDeviceId)?.credentialConfigured ||
                      activeDeviceRecord?.credentialConfigured
                        ? 'text-emerald-700'
                        : 'text-amber-700'
                    }
                  >
                    {serverStatus?.devices?.find((d) => d.deviceId === selectedDeviceId)?.credentialConfigured ||
                    activeDeviceRecord?.credentialConfigured
                      ? '✓'
                      : '○'}
                  </span>
                </div>
                <input
                  type="password"
                  value={previewSecretInput}
                  onChange={(e) => setPreviewSecretInput(e.target.value)}
                  placeholder={t.iotSetPreviewSecretPlaceholder}
                  minLength={12}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono"
                />
                <button
                  type="submit"
                  className="w-full py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold cursor-pointer"
                >
                  {t.iotClaimDeviceSecretBtn}
                </button>
                {credentialError && <p className="text-xs text-rose-600 font-medium">{credentialError}</p>}
                {credentialFeedback && <p className="text-xs text-emerald-700 font-medium">{credentialFeedback}</p>}
              </form>
            </>
          ) : (
            <p className="text-xs text-amber-700 font-medium">{t.iotSignInPromptTitle}</p>
          )}
        </div>
      </div>

      {/* Phase 6: Gemini Sensor Trend Interpretation */}
      <div className="bg-gradient-to-br from-emerald-50 via-white to-teal-50 rounded-xl border border-emerald-200 p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>{t.iotGeminiInterpretTitle}</span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">{t.iotGeminiInterpretDesc}</p>
          </div>

          <button
            type="button"
            onClick={handleInterpretTrends}
            disabled={isAnalyzingTrends}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAnalyzingTrends ? t.iotAnalyzingTrends : t.iotAnalyzeTrendsBtn}</span>
          </button>
        </div>

        {geminiError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
            {geminiError}
          </div>
        )}

        {geminiInterpretation && (
          <div className="p-4 rounded-xl bg-white border border-emerald-200 text-xs sm:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed shadow-2xs">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-100 text-[11px] font-mono text-slate-400">
              <span>{selectedBatchId} • {selectedDeviceId}</span>
              <span>{geminiModelUsed}</span>
            </div>
            {geminiInterpretation}
          </div>
        )}

        <p className="text-[11px] text-slate-600 font-medium">
          {t.iotSafetyNotProvenDisclaimer}
        </p>
      </div>

      {/* Recorded Telemetry Ledger Table */}
      {displayedReadings.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-4">{t.iotLastReceivedTimestamp}</th>
                  <th className="py-2.5 px-4">{t.iotDeviceLabel}</th>
                  <th className="py-2.5 px-4">{t.iotBatchSelection}</th>
                  <th className="py-2.5 px-4">{t.iotTempCelsius}</th>
                  <th className="py-2.5 px-4">{t.iotRawMoisture}</th>
                  <th className="py-2.5 px-4">{t.iotCalibratedMoisture}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {displayedReadings.slice(0, 12).map((r) => (
                  <tr key={r.readingId} className="hover:bg-slate-50">
                    <td className="py-2 px-4 text-slate-700">{new Date(r.timestamp).toLocaleString()}</td>
                    <td className="py-2 px-4 font-semibold text-slate-900">{r.deviceId}</td>
                    <td className="py-2 px-4 text-slate-700">{r.batchId}</td>
                    <td className="py-2 px-4 font-bold text-slate-900">{r.temperatureC.toFixed(1)} °C</td>
                    <td className="py-2 px-4 text-slate-700">{r.moistureRaw}</td>
                    <td className="py-2 px-4">
                      {r.calibrationStatus === 'calibrated' && r.moisturePercentage !== null ? (
                        <span className="text-emerald-700 font-bold">{r.moisturePercentage.toFixed(1)}%</span>
                      ) : (
                        <span className="text-amber-700 font-sans font-semibold">{t.iotUncalibratedStatus}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
