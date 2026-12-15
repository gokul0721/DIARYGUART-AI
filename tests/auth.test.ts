/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI — Automated Verification Suite for Farmer Authentication,
 * UID Isolation, 7-Language Auth Parity & Security Invariants
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { mapFirebaseAuthErrorToKey } from '../src/firebase';
import { buildDefaultFarmerProfileFromUser } from '../src/services/farmerAuthService';
import { en, ta, hi, kn, te, ml, pa } from '../src/locales';
import { IoTServerRegistry } from '../server/iotPersistence';
import { LanguageCode } from '../src/types';

test('Auth Case 1: Firebase error mapper resolves wrong password, invalid credential, duplicate email, weak password, reset, and console provider errors', () => {
  assert.equal(mapFirebaseAuthErrorToKey({ code: 'auth/invalid-credential' }), 'authErrorInvalidCredential');
  assert.equal(mapFirebaseAuthErrorToKey({ code: 'auth/invalid-login-credentials' }), 'authErrorInvalidCredential');
  assert.equal(mapFirebaseAuthErrorToKey({ code: 'auth/wrong-password' }), 'authErrorWrongPassword');
  assert.equal(mapFirebaseAuthErrorToKey({ code: 'auth/user-not-found' }), 'authErrorUserNotFound');
  assert.equal(mapFirebaseAuthErrorToKey({ code: 'auth/email-already-in-use' }), 'authErrorEmailInUse');
  assert.equal(mapFirebaseAuthErrorToKey({ code: 'auth/weak-password' }), 'authErrorWeakPassword');
  assert.equal(mapFirebaseAuthErrorToKey({ code: 'auth/invalid-email' }), 'authErrorInvalidEmail');
  assert.equal(mapFirebaseAuthErrorToKey({ code: 'auth/too-many-requests' }), 'authErrorTooManyRequests');
  assert.equal(mapFirebaseAuthErrorToKey({ code: 'auth/operation-not-allowed' }), 'authErrorOperationNotAllowed');
  assert.equal(mapFirebaseAuthErrorToKey({ code: 'auth/network-request-failed' }), 'authErrorNetwork');
  assert.equal(mapFirebaseAuthErrorToKey({ code: 'auth/unknown' }), 'authErrorGeneric');
  assert.equal(mapFirebaseAuthErrorToKey(null), 'authErrorGeneric');
});

test('Auth Case 2: All 7 supported languages define complete non-empty auth UI, validation, and Firebase error strings', () => {
  const dicts: Record<LanguageCode, Record<string, string>> = { en, ta, hi, kn, te, ml, pa };
  const authKeys = Object.keys(en).filter((k) => k.startsWith('auth'));
  assert.ok(authKeys.length >= 45, `Expected >= 45 auth keys, found ${authKeys.length}`);

  for (const [lang, dict] of Object.entries(dicts)) {
    for (const key of authKeys) {
      assert.equal(
        typeof dict[key],
        'string',
        `Missing auth key "${key}" in locale "${lang}"`
      );
      assert.ok(
        dict[key].trim().length > 0,
        `Empty auth key "${key}" in locale "${lang}"`
      );
      if (lang !== 'en' && key !== 'authEmailPlaceholder') {
        assert.notEqual(
          dict[key],
          (en as Record<string, string>)[key],
          `Untranslated auth key "${key}" in locale "${lang}"`
        );
      }
    }
  }
});

test('Auth Case 3: Farmer profile builder binds farmer_id strictly to Firebase Auth UID and allows optional phone/village', () => {
  const fakeUser = {
    uid: 'uid_farmer_12345',
    email: 'farmer1@dairyguard.example',
    displayName: 'Karthik Rajan'
  } as any;

  const profile = buildDefaultFarmerProfileFromUser(fakeUser, 'ta', {
    farmer_id: 'SHOULD_BE_IGNORED_BY_BUILDER',
    mobile_number: '',
    village: ''
  });

  assert.equal(profile.farmer_id, 'uid_farmer_12345');
  assert.equal(profile.farmer_name, 'Karthik Rajan');
  assert.equal(profile.email, 'farmer1@dairyguard.example');
  assert.equal(profile.preferred_language, 'ta');
  assert.equal(profile.mobile_number, '');
  assert.equal(profile.village, '');
  assert.equal(profile.is_demo_account, false);
});

test('Auth Case 4: Firestore rules enforce UID-scoped farmer PII isolation, block list queries, and permit Email/Password accounts', () => {
  const rulesPath = path.join(process.cwd(), 'firestore.rules');
  const rules = fs.readFileSync(rulesPath, 'utf-8');

  assert.ok(rules.includes('match /farmers/{farmerUid}'), 'Expected farmers/{farmerUid} rule block');
  assert.ok(rules.includes('allow get: if isSignedIn() && isValidId(farmerUid) && request.auth.uid == farmerUid;'));
  assert.ok(rules.includes('allow list: if false;'), 'Expected farmer PII enumeration disabled');
  assert.ok(rules.includes('existing().ownerUid == request.auth.uid'));
  assert.ok(rules.includes('data.ownerUid == request.auth.uid'));
  assert.equal(
    rules.includes('email_verified == true'),
    false,
    'Newly registered Email/Password accounts start with emailVerified=false and must not be locked out by rules'
  );
});

test('Auth Case 5: Cross-farmer device, batch, and reading isolation on server registry & zero localStorage auth identity in frontend', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dairyguard-auth-iso-'));
  const filePath = path.join(dir, 'iot-state.json');
  try {
    const registry = new IoTServerRegistry(filePath);
    registry.registerDevice({
      ownerUid: 'uid-farmer-alpha',
      deviceId: 'ESP32-ALPHA',
      deviceSecret: 'alpha-device-secret-999'
    });
    registry.registerBatch({
      ownerUid: 'uid-farmer-alpha',
      batchId: 'DG-ALPHA',
      deviceId: 'ESP32-ALPHA'
    });
    registry.ingestReading({
      body: {
        deviceId: 'ESP32-ALPHA',
        batchId: 'DG-ALPHA',
        temperatureC: 27.5,
        moistureRaw: 1800,
        timestamp: '2026-06-15T12:00:00.000Z'
      },
      deviceSecretCandidate: 'alpha-device-secret-999'
    });

    assert.equal(registry.listDevicesForOwner('uid-farmer-beta').length, 0);
    assert.equal(registry.listBatchesForOwner('uid-farmer-beta').length, 0);
    assert.equal(registry.getPendingReadingsForOwner('uid-farmer-beta').length, 0);
    const forbidden = registry.getBatchReadingsForOwner('uid-farmer-beta', 'DG-ALPHA');
    assert.equal(forbidden.ok, false);
    if (!forbidden.ok) assert.equal(forbidden.status, 403);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }

  // Ensure frontend code only uses localStorage for UI language preference (never farmer UID/auth tokens)
  const appTsx = fs.readFileSync(path.join(process.cwd(), 'src', 'App.tsx'), 'utf-8');
  const authPortal = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'AuthPortalView.tsx'), 'utf-8');
  const profileView = fs.readFileSync(path.join(process.cwd(), 'src', 'components', 'FarmerProfileView.tsx'), 'utf-8');
  assert.equal(appTsx.includes('localStorage'), false);
  assert.equal(authPortal.includes('localStorage'), false);
  assert.equal(profileView.includes('localStorage'), false);
  assert.equal(appTsx.includes('/api/farmer-profile'), false);
});
