import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Live threat feed: CISA's Known Exploited Vulnerabilities catalogue.
 * Public JSON, no API key. The last good response is cached so the screen works offline.
 */
export const KEV_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';
const CACHE_KEY = 'fs.kev.cache.v1';
const MAX_ITEMS = 40;
const TIMEOUT_MS = 12000;

export type KevItem = {
  cveID: string;
  vendor: string;
  product: string;
  name: string;
  dateAdded: string;
  description: string;
  ransomware: boolean;
};

export type KevResult = { items: KevItem[]; fetchedAt: number; fromCache: boolean };

function asString(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

/** Validates the response shape and keeps only the newest entries. Exported for unit tests. */
export function parseKev(json: unknown): KevItem[] {
  const list = (json as { vulnerabilities?: unknown })?.vulnerabilities;
  if (!Array.isArray(list)) throw new Error('Unexpected feed format');
  return list
    .map((raw): KevItem => {
      const v = (raw ?? {}) as Record<string, unknown>;
      return {
        cveID: asString(v.cveID),
        vendor: asString(v.vendorProject),
        product: asString(v.product),
        name: asString(v.vulnerabilityName),
        dateAdded: asString(v.dateAdded),
        description: asString(v.shortDescription),
        ransomware: asString(v.knownRansomwareCampaignUse).toLowerCase() === 'known',
      };
    })
    .filter((v) => v.cveID !== '')
    .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded))
    .slice(0, MAX_ITEMS);
}

async function readCache(): Promise<KevResult | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { items: KevItem[]; fetchedAt: number };
    return { ...parsed, fromCache: true };
  } catch {
    return null;
  }
}

export async function loadKev(): Promise<KevResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(KEV_URL, { signal: controller.signal });
    if (!res.ok) throw new Error(`Feed returned HTTP ${res.status}`);
    const items = parseKev(await res.json());
    const fetchedAt = Date.now();
    // Only the trimmed list is stored, not the multi-megabyte catalogue.
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ items, fetchedAt }));
    return { items, fetchedAt, fromCache: false };
  } catch (err) {
    const cached = await readCache();
    if (cached) return cached;
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
