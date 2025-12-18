import { Profile, DEFAULT_PROFILE, PRESET_PROFILES } from '../types/profile';

const STORAGE_KEY = 'vaultmind_profiles';
const ACTIVE_PROFILE_KEY = 'vaultmind_active_profile';

export function saveProfiles(profiles: Profile[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
}

export function loadProfiles(): Profile[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      // Initialize with default and preset profiles
      const defaultProfiles = [
        createProfile(DEFAULT_PROFILE),
        ...PRESET_PROFILES.map((preset) => createProfile(preset)),
      ];
      saveProfiles(defaultProfiles);
      return defaultProfiles;
    }
    return JSON.parse(stored) as Profile[];
  } catch (error) {
    console.error('Failed to load profiles:', error);
    return [];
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
