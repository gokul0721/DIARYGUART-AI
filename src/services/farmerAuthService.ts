/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - UID-Scoped Farmer Profile Firestore Persistence
 */

import { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { FarmerProfile, LanguageCode } from '../types';

const VALID_LANGUAGES: LanguageCode[] = ['en', 'ta', 'hi', 'kn', 'te', 'ml', 'pa'];

function sanitizeLanguage(lang: LanguageCode): LanguageCode {
  return VALID_LANGUAGES.includes(lang) ? lang : 'en';
}

export function buildDefaultFarmerProfileFromUser(
  user: User,
  preferredLanguage: LanguageCode,
  overrides?: Partial<FarmerProfile>
): FarmerProfile {
  const fullName =
    (overrides?.farmer_name || user.displayName || user.email?.split('@')[0] || 'Farmer')
      .trim()
      .slice(0, 120) || 'Farmer';
  const village = (overrides?.village ?? '').trim().slice(0, 120);
  const district = (overrides?.district ?? '').trim().slice(0, 120);
  const state = (overrides?.state ?? '').trim().slice(0, 120);
  const farmName = (overrides?.farm_name || `${fullName} Dairy Farm`).trim().slice(0, 120);

  const cattleCount = Math.max(0, Math.min(100000, Number(overrides?.cattle_count ?? 0) || 0));
  const buffaloCount = Math.max(0, Math.min(100000, Number(overrides?.buffalo_count ?? 0) || 0));

  return {
    farmer_id: user.uid, // Strictly bound to Firebase Auth UID
    farmer_name: fullName,
    mobile_number: (overrides?.mobile_number ?? '').trim().slice(0, 32),
    email: (overrides?.email || user.email || '').trim().slice(0, 200),
    village,
    district,
    state,
    preferred_language: sanitizeLanguage(overrides?.preferred_language || preferredLanguage),
    farm_name: farmName,
    cattle_count: cattleCount,
    buffalo_count: buffaloCount,
    total_livestock: cattleCount + buffaloCount,
    dairy_type: (overrides?.dairy_type ?? '').trim().slice(0, 120),
    farm_size_acres: Math.max(0, Math.min(100000, Number(overrides?.farm_size_acres ?? 0) || 0)),
    cooperative: (overrides?.cooperative ?? '').trim().slice(0, 120),
    emergency_contact: (overrides?.emergency_contact ?? '').trim().slice(0, 64),
    is_demo_account: false
  };
}

export async function saveFarmerProfileToFirestore(
  uid: string,
  profile: FarmerProfile,
  preferredLanguage: LanguageCode
): Promise<FarmerProfile> {
  if (!uid) {
    throw new Error('Authenticated Firebase UID is required to save farmer profile.');
  }

  const path = `farmers/${uid}`;
  const ref = doc(db, 'farmers', uid);

  const fullName = (profile.farmer_name || 'Farmer').trim().slice(0, 120) || 'Farmer';
  const email = (profile.email || '').trim().slice(0, 200);
  if (email.length < 3) {
    throw new Error('Authenticated email is required to save farmer profile.');
  }

  const cattleCount = Math.max(0, Math.min(100000, Number(profile.cattle_count || 0)));
  const buffaloCount = Math.max(0, Math.min(100000, Number(profile.buffalo_count || 0)));
  const farmSizeAcres = Math.max(0, Math.min(100000, Number(profile.farm_size_acres || 0)));
  const lang = sanitizeLanguage(profile.preferred_language || preferredLanguage);

  const editableFields = {
    fullName,
    email,
    phone: (profile.mobile_number || '').trim().slice(0, 32),
    village: (profile.village || '').trim().slice(0, 120),
    district: (profile.district || '').trim().slice(0, 120),
    state: (profile.state || '').trim().slice(0, 120),
    farmName: (profile.farm_name || `${fullName} Dairy Farm`).trim().slice(0, 120),
    cattleCount,
    buffaloCount,
    dairyType: (profile.dairy_type || '').trim().slice(0, 120),
    farmSizeAcres,
    cooperative: (profile.cooperative || '').trim().slice(0, 120),
    emergencyContact: (profile.emergency_contact || '').trim().slice(0, 64),
    preferredLanguage: lang,
    updatedAt: serverTimestamp()
  };

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        farmerUid: uid,
        ...editableFields,
        createdAt: serverTimestamp()
      });
    } else {
      await updateDoc(ref, editableFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  return {
    ...profile,
    farmer_id: uid,
    farmer_name: fullName,
    email,
    mobile_number: editableFields.phone,
    village: editableFields.village,
    district: editableFields.district,
    state: editableFields.state,
    farm_name: editableFields.farmName,
    cattle_count: cattleCount,
    buffalo_count: buffaloCount,
    total_livestock: cattleCount + buffaloCount,
    dairy_type: editableFields.dairyType,
    farm_size_acres: farmSizeAcres,
    cooperative: editableFields.cooperative,
    emergency_contact: editableFields.emergencyContact,
    preferred_language: lang,
    is_demo_account: false
  };
}

export async function loadFarmerProfileFromFirestore(
  user: User,
  preferredLanguage: LanguageCode
): Promise<FarmerProfile> {
  const path = `farmers/${user.uid}`;
  const ref = doc(db, 'farmers', user.uid);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as Record<string, any>;
      const cattleCount = Number(data.cattleCount ?? 0) || 0;
      const buffaloCount = Number(data.buffaloCount ?? 0) || 0;
      return {
        farmer_id: user.uid,
        farmer_name: String(data.fullName || user.displayName || 'Farmer'),
        mobile_number: String(data.phone || ''),
        email: String(data.email || user.email || ''),
        village: String(data.village || ''),
        district: String(data.district || ''),
        state: String(data.state || ''),
        preferred_language: sanitizeLanguage((data.preferredLanguage as LanguageCode) || preferredLanguage),
        farm_name: String(data.farmName || `${data.fullName || user.displayName || 'Farmer'} Dairy Farm`),
        cattle_count: cattleCount,
        buffalo_count: buffaloCount,
        total_livestock: cattleCount + buffaloCount,
        dairy_type: String(data.dairyType || ''),
        farm_size_acres: Number(data.farmSizeAcres ?? 0) || 0,
        cooperative: String(data.cooperative || ''),
        emergency_contact: String(data.emergencyContact || ''),
        is_demo_account: false
      };
    }

    // Create initial Firestore farmer document scoped strictly to authenticated UID
    const initial = buildDefaultFarmerProfileFromUser(user, preferredLanguage);
    await saveFarmerProfileToFirestore(user.uid, initial, preferredLanguage);
    return initial;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}
