jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));

import { parseKev } from '../lib/kev';

describe('parseKev', () => {
  it('maps fields and sorts newest first', () => {
    const items = parseKev({
      vulnerabilities: [
        { cveID: 'CVE-2020-0001', vendorProject: 'A', product: 'P', vulnerabilityName: 'Old', dateAdded: '2021-01-01', shortDescription: 'd', knownRansomwareCampaignUse: 'Unknown' },
        { cveID: 'CVE-2026-0002', vendorProject: 'B', product: 'Q', vulnerabilityName: 'New', dateAdded: '2026-11-01', shortDescription: 'd', knownRansomwareCampaignUse: 'Known' },
      ],
    });
    expect(items.map((i) => i.cveID)).toEqual(['CVE-2026-0002', 'CVE-2020-0001']);
    expect(items[0]).toMatchObject({ vendor: 'B', product: 'Q', name: 'New', ransomware: true });
    expect(items[1].ransomware).toBe(false);
  });

  it('survives missing fields and drops entries without an id', () => {
    const items = parseKev({ vulnerabilities: [{ cveID: 'CVE-1' }, {}, null] });
    expect(items).toHaveLength(1);
    expect(items[0].description).toBe('');
  });

  it('caps the list at 40', () => {
    const many = Array.from({ length: 100 }, (_, i) => ({ cveID: `CVE-${i}`, dateAdded: '2026-01-01' }));
    expect(parseKev({ vulnerabilities: many })).toHaveLength(40);
  });

  it('rejects an unexpected response', () => {
    expect(() => parseKev({ error: 'nope' })).toThrow();
    expect(() => parseKev(null)).toThrow();
  });
});
