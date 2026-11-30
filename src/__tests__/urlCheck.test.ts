import { analyseUrl } from '../lib/urlCheck';

describe('analyseUrl', () => {
  it('passes a plain https link', () => {
    const r = analyseUrl('https://www.dundee.ac.uk/study');
    expect(r).toMatchObject({ isUrl: true, host: 'www.dundee.ac.uk', risk: 'none', flags: [] });
  });

  it('recognises text that is not a link', () => {
    expect(analyseUrl('WIFI:S:Office;T:WPA;P:secret;;').isUrl).toBe(false);
  });

  it('flags http', () => {
    const r = analyseUrl('http://intranet.example/page');
    expect(r.risk).toBe('caution');
    expect(r.flags).toHaveLength(1);
  });

  it('flags a raw IP address', () => {
    expect(analyseUrl('https://203.0.113.9/login').flags.some((f) => f.includes('IP address'))).toBe(true);
  });

  it('uses the host after "@" and flags the trick', () => {
    const r = analyseUrl('https://microsoft.com@evil.example/reset');
    expect(r.host).toBe('evil.example');
    expect(r.flags.some((f) => f.includes('"@"'))).toBe(true);
  });

  it('flags punycode and shorteners', () => {
    expect(analyseUrl('https://xn--pple-43d.example/').flags.some((f) => f.includes('punycode'))).toBe(true);
    expect(analyseUrl('https://bit.ly/3abc').flags.some((f) => f.includes('shortener'))).toBe(true);
  });

  it('rates stacked red flags as high risk', () => {
    const r = analyseUrl('http://secure-login.account.verify.contoso-mfa.top/a');
    expect(r.risk).toBe('high');
  });

  it('ignores the port and letter case', () => {
    expect(analyseUrl('HTTPS://Example.COM:8443/x').host).toBe('example.com');
  });
});
