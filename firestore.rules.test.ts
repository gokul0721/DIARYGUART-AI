/**
 * Security Rules Verification Spec for DairyGuard AI IoT Sensor Collections
 * Verifies the "Dirty Dozen" adversarial payloads against firestore.rules invariants.
 */

export const DIRTY_DOZEN_PAYLOADS = [
  {
    name: '1. Unauthenticated device read',
    auth: null,
    operation: 'get',
    path: 'devices/ESP32-001',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '2. Unauthenticated reading write',
    auth: null,
    operation: 'create',
    path: 'sensorReadings/DG-001/readings/R-1',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '3. Unverified email write',
    auth: { uid: 'farmer-1', token: { email_verified: false } },
    operation: 'create',
    path: 'devices/ESP32-001',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '4. Identity spoofing ownerUid',
    auth: { uid: 'farmer-1', token: { email_verified: true } },
    operation: 'create',
    path: 'devices/ESP32-001',
    data: { deviceId: 'ESP32-001', ownerUid: 'farmer-2', label: 'Probe', connectionState: 'hardware_disconnected' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '5. Shadow field injection',
    auth: { uid: 'farmer-1', token: { email_verified: true } },
    operation: 'create',
    path: 'devices/ESP32-001',
    data: { deviceId: 'ESP32-001', ownerUid: 'farmer-1', label: 'Probe', connectionState: 'hardware_disconnected', isAdmin: true },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '6. Cross-tenant list scraping on /devices',
    auth: { uid: 'farmer-2', token: { email_verified: true } },
    operation: 'list',
    path: 'devices',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '7. Orphaned reading creation without parent batch',
    auth: { uid: 'farmer-1', token: { email_verified: true } },
    operation: 'create',
    path: 'sensorReadings/MISSING_BATCH/readings/R-1',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '8. Cross-tenant reading injection into another farmer batch',
    auth: { uid: 'farmer-2', token: { email_verified: true } },
    operation: 'create',
    path: 'sensorReadings/DG-001/readings/R-1',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '9. Calibration integrity violation (uncalibrated with numeric moisturePercentage)',
    auth: { uid: 'farmer-1', token: { email_verified: true } },
    operation: 'create',
    path: 'sensorReadings/DG-001/readings/R-2',
    data: { calibrationStatus: 'uncalibrated', moisturePercentage: 65.0 },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '10. Timestamp forgery (non-request.time createdAt)',
    auth: { uid: 'farmer-1', token: { email_verified: true } },
    operation: 'create',
    path: 'sensorReadings/DG-001',
    data: { batchId: 'DG-001', ownerUid: 'farmer-1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '11. Resource poisoning oversized deviceId (>64 chars)',
    auth: { uid: 'farmer-1', token: { email_verified: true } },
    operation: 'create',
    path: `devices/${'A'.repeat(100)}`,
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '12. Telemetry tampering (updating existing reading)',
    auth: { uid: 'farmer-1', token: { email_verified: true } },
    operation: 'update',
    path: 'sensorReadings/DG-001/readings/R-1',
    data: { temperatureC: 20.0 },
    expected: 'PERMISSION_DENIED'
  }
];
