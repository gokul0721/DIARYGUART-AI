# DairyGuard AI — Firestore Security Specification

## 1. Data Invariants
1. Every farmer profile (`farmers/{farmerUid}`) is strictly private to `request.auth.uid == farmerUid`. `list` queries are disabled (`allow list: if false`) to prevent PII enumeration.
2. Every IoT device (`devices/{deviceId}`) belongs to exactly one authenticated farmer (`ownerUid == request.auth.uid`).
3. Every silage sensor batch (`sensorReadings/{batchId}`) belongs to an authenticated farmer (`ownerUid == request.auth.uid`).
4. Every sensor reading (`sensorReadings/{batchId}/readings/{readingId}`) MUST reference an existing parent batch (`sensorReadings/{batchId}`) owned by the authenticated caller (`get(...).data.ownerUid == request.auth.uid`) and must preserve `ownerUid == request.auth.uid` and `batchId == batchId`.
5. `moisturePercentage` is ONLY numeric when `calibrationStatus == "calibrated"`; when `calibrationStatus == "uncalibrated"`, `moisturePercentage` MUST be `null`.
6. `createdAt` and `updatedAt` timestamps must equal `request.time`. `createdAt`, `farmerUid`, and `ownerUid` are immutable after creation.
7. Sensor readings are append-only telemetry logs (client updates are rejected).

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read on `/farmers/farmer-1` or `/devices/ESP32-001` (`request.auth == null`).
2. Unauthenticated write on `/sensorReadings/DG-001/readings/R-1` (`request.auth == null`).
3. Cross-farmer PII read: Farmer B runs `get` on `/farmers/farmer-1` or `list` on `/farmers`.
4. Identity spoofing: User A writes `/farmers/farmer-1` with `farmerUid: "farmer-2"` or `/devices/ESP32-001` with `ownerUid: "farmer-2"`.
5. Shadow field injection: User A creates `/farmers/farmer-1` or `/devices/ESP32-001` with an extra ghost field `isAdmin: true`.
6. Cross-tenant list scraping: User B runs `list` on `/devices` without filtering by `ownerUid == UserB`.
7. Orphaned reading creation: User A creates `/sensorReadings/NONEXISTENT/readings/R-1` without a parent `/sensorReadings/NONEXISTENT` document.
8. Cross-tenant reading injection: User B attempts to create `/sensorReadings/DG-001/readings/R-1` under User A's batch.
9. Calibration integrity violation: Creating a reading with `calibrationStatus: "uncalibrated"` and a fabricated numeric `moisturePercentage: 65.0`.
10. Timestamp forgery: Creating a profile or batch with `createdAt` set to a client-supplied past timestamp instead of `request.time`.
11. Resource poisoning: Creating `/devices/<200-char-id>` or setting `label` / `fullName` > 120 chars.
12. Telemetry tampering: Updating an existing reading at `/sensorReadings/DG-001/readings/R-1` to alter `temperatureC`.
