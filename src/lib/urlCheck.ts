export type UrlRisk = 'none' | 'caution' | 'high';

export type UrlReport = {
  isUrl: boolean;
  host: string | null;
  risk: UrlRisk;
  flags: string[];
};

const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'rebrand.ly', 'cutt.ly', 'qrco.de'];
const ABUSED_TLDS = ['zip', 'mov', 'top', 'xyz', 'click', 'link', 'country', 'gq', 'tk'];
const LURE_WORDS = ['login', 'signin', 'verify', 'secure', 'account', 'update', 'password', 'mfa'];

/**
 * Looks at the text of a scanned QR code and lists phishing red flags.
 * It never opens or fetches the link, so scanning a malicious code is safe.
 * Parsing is done by hand (not `new URL`) so behaviour is identical on every JS engine.
 */
export function analyseUrl(raw: string): UrlReport {
  const text = raw.trim();
  const match = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)(.*)$/i.exec(text);
  if (!match) {
    return { isUrl: false, host: null, risk: 'none', flags: [] };
  }

  const scheme = match[1].toLowerCase();
  const authority = match[2];
  const flags: string[] = [];

  const hasUserInfo = authority.includes('@');
  const hostPort = hasUserInfo ? authority.slice(authority.lastIndexOf('@') + 1) : authority;
  const host = hostPort.replace(/:\d+$/, '').toLowerCase();
  const labels = host.split('.').filter(Boolean);
  const tld = labels[labels.length - 1] ?? '';

  if (scheme !== 'https') {
    flags.push(`Uses "${scheme}" instead of https, so the connection is not encrypted or is not a normal web link.`);
  }
  if (hasUserInfo) {
    flags.push('Contains an "@" before the real address. Everything before it is ignored by the browser and is often used to fake a trusted name.');
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    flags.push('Points to a raw IP address instead of a named website.');
  }
  if (labels.some((l) => l.startsWith('xn--'))) {
    flags.push('Uses punycode, which can disguise look-alike characters (for example a Cyrillic "а" in place of a Latin "a").');
  }
  if (SHORTENERS.includes(host)) {
    flags.push('Is a link shortener, so the real destination is hidden.');
  }
  if (labels.length >= 5) {
    flags.push('Has an unusually long chain of subdomains. The real site is only the last two parts.');
  }
  if (ABUSED_TLDS.includes(tld)) {
    flags.push(`Ends in ".${tld}", a domain ending that is frequently abused.`);
  }
  // A lure word in the registrable domain itself, e.g. "contoso-login.example".
  const registrable = labels.slice(-2).join('.');
  const lure = LURE_WORDS.find((w) => registrable.includes(w));
  if (lure && labels.length >= 2) {
    flags.push(`The domain name itself contains "${lure}". Real services put that in the path, not the domain.`);
  }

  const risk: UrlRisk = flags.length === 0 ? 'none' : flags.length === 1 ? 'caution' : 'high';
  return { isUrl: true, host: host || null, risk, flags };
}
