import { Profile, DEFAULT_PROFILE, PRESET_PROFILES } from '../types/profile';
import { decryptApiKey, encryptApiKey } from './encryption';

const STORAGE_KEY = 'vaultmind_profiles';
const ACTIVE_PROFILE_KEY = 'vaultmind_active_profile';

export function saveProfiles(profiles: Profile[]): void {
  if (typeof window === 'undefined') return;

  try {
    const serialized = profiles.map(serializeProfile);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
  } catch (error) {
    console.error('Failed to save profiles:', error);
  }
}

export function loadProfiles(): Profile[] {
  if (typeof window === 'undefined') {
    return [createProfile(DEFAULT_PROFILE)];
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const defaultProfile: Profile = createProfile(DEFAULT_PROFILE);
      saveProfiles([
        defaultProfile,
        ...PRESET_PROFILES.map((preset) => createProfile(preset)),
      ]);
      return [defaultProfile];
    }

    const storedProfiles: StoredProfile[] = JSON.parse(stored);
    return storedProfiles.map(deserializeProfile);
  } catch (error) {
    console.error('Failed to load profiles:', error);
    const defaultProfile: Profile = createProfile(DEFAULT_PROFILE);
    return [defaultProfile];
  }
}

export function createProfile(
  data: Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>
): Profile {
  const now = Date.now();
  return {
    ...data,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
}

export function updateProfile(
  profiles: Profile[],
  id: string,
  updates: Partial<Profile>
): Profile[] {
  return profiles.map((profile) =>
    profile.id === id
      ? { ...profile, ...updates, updatedAt: Date.now() }
      : profile
  );
}

export function deleteProfile(profiles: Profile[], id: string): Profile[] {
  return profiles.filter((profile) => profile.id !== id);
}

export function getActiveProfileId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACTIVE_PROFILE_KEY);
}

export function setActiveProfileId(id: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACTIVE_PROFILE_KEY, id);
}

export function getActiveProfile(profiles: Profile[]): Profile | null {
  const activeId = getActiveProfileId();
  if (!activeId) return profiles[0] || null;
  return profiles.find((p) => p.id === activeId) || profiles[0] || null;
}

interface StoredProfile extends Omit<Profile, 'apiKey'> {
  encryptedApiKey?: string | undefined;
}

/**
 * Serialize profile for storage (encrypt API key)
 */
function serializeProfile(profile: Profile): StoredProfile {
  const { apiKey, ...rest } = profile;

  return {
    ...rest,
    encryptedApiKey: apiKey ? encryptApiKey(apiKey) : undefined,
  };
}

/**
 * Deserialize profile from storage (decrypt API key)
 */
function deserializeProfile(stored: StoredProfile): Profile {
  const { encryptedApiKey, ...rest } = stored;

  return {
    ...rest,
    apiKey: encryptedApiKey ? decryptApiKey(encryptedApiKey) : undefined,
  };
}
