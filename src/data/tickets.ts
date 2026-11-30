import type { Ticket } from '@/lib/types';

/**
 * Training scenarios. Everything here is invented (the organisation, people, hosts and
 * domains do not exist). IP addresses come from the ranges reserved for documentation
 * (RFC 5737) and domains use the reserved ".example" ending.
 *
 * To add a ticket, copy one object, give it a new id and fill in the answer key.
 */
export const TICKETS: Ticket[] = [
  {
    id: 'INC-1001',
    tier: 1,
    title: 'Impossible travel followed by new inbox rule',
    source: 'Identity protection',
    reportedSeverity: 'medium',
    summary:
      'A finance user signed in from two countries 22 minutes apart. Shortly after the second sign-in a mailbox rule was created.',
    entities: [
      { label: 'User', value: 'j.okafor@northwind.example' },
      { label: 'Department', value: 'Finance (accounts payable)' },
      { label: 'IP 1', value: '203.0.113.24 (Glasgow, UK)' },
      { label: 'IP 2', value: '198.51.100.77 (Lagos, NG)' },
    ],
    evidence: [
      {
        title: 'Sign-in log',
        kind: 'log',
        body:
          '09:02:11  203.0.113.24   Windows / Edge     MFA: push approved   Device: NW-LT-0412 (compliant)\n' +
          '09:24:40  198.51.100.77  Linux / Chrome     MFA: satisfied by token claim   Device: unknown',
      },
      {
        title: 'Mailbox audit log',
        kind: 'log',
        body:
          '09:27:03  New-InboxRule  Name: "."\n' +
          '          Condition: subject contains "invoice" OR "payment"\n' +
          '          Action: move to "RSS Subscriptions", mark as read',
      },
      {
        title: 'HR and travel check',
        kind: 'note',
        body: 'No travel booked. The user badged into the Glasgow office at 08:51 today.',
      },
    ],
    answer: { verdict: 'true_positive', severity: 'high', action: 'escalate' },
    explanation:
      'The user was physically in Glasgow, so the Lagos session was someone else. The second sign-in did not perform MFA: it reused a token, which points to a stolen session. The inbox rule that hides invoice emails is classic business email compromise preparation. A finance mailbox makes this high severity, and it needs containment (session revocation, password reset) that Tier 1 escalates.',
    keyIndicators: [
      'MFA "satisfied by token claim" from an unknown device',
      'Office badge-in contradicts the second location',
      'Inbox rule with a blank-looking name hiding payment emails',
    ],
    technique: { id: 'T1078', name: 'Valid Accounts' },
  },
  {
    id: 'INC-1002',
    tier: 1,
    title: 'Mass download from cloud storage',
    source: 'Cloud app security',
    reportedSeverity: 'high',
    summary: 'One account downloaded 4,312 files from a document library in 40 minutes.',
    entities: [
      { label: 'User', value: 'svc-migration@northwind.example' },
      { label: 'Account type', value: 'Service account (IT)' },
      { label: 'Source IP', value: '203.0.113.10 (head office egress)' },
      { label: 'Library', value: 'Legal-Archive-2019' },
    ],
    evidence: [
      {
        title: 'Detection query',
        kind: 'query',
        body:
          'CloudAppEvents\n' +
          '| where ActionType == "FileDownloaded"\n' +
          '| summarize Files = count() by AccountDisplayName, bin(Timestamp, 1h)\n' +
          '| where Files > 500',
      },
      {
        title: 'Change record CHG-2291',
        kind: 'note',
        body:
          'Approved change: migrate Legal-Archive-2019 to the new records system. Window: today 13:00 to 17:00. Executed by: svc-migration. Approver: Head of IT.',
      },
      {
        title: 'Activity log',
        kind: 'log',
        body: '13:04 to 13:44  FileDownloaded x4312  svc-migration  203.0.113.10  Destination: NW-SRV-MIG01',
      },
    ],
    answer: { verdict: 'benign_positive', severity: 'low', action: 'close' },
    explanation:
      'The detection worked correctly: a mass download really happened, so this is not a false positive. It was expected activity, covered by an approved change, from the named account, inside the window, from a company IP, to the migration server. That makes it a benign positive. Lower the severity and close it, referencing the change record in your notes.',
    keyIndicators: [
      'Approved change record matches account, library and time window',
      'Source IP is the corporate egress, destination is the migration server',
      'The alert logic was right, the activity was simply authorised',
    ],
    technique: { id: 'T1530', name: 'Data from Cloud Storage' },
  },
  {
    id: 'INC-1003',
    tier: 1,
    title: 'Email reported as phishing by filter',
    source: 'Email security',
    reportedSeverity: 'medium',
    summary: 'The mail filter flagged a message to 180 staff as phishing because of a "suspicious URL".',
    entities: [
      { label: 'Sender', value: 'people-team@northwind.example' },
      { label: 'Subject', value: 'Your 2026 staff engagement survey' },
      { label: 'Recipients', value: '180 (all staff list)' },
      { label: 'URL', value: 'https://surveys.pulsecheck.example/northwind/2026' },
    ],
    evidence: [
      {
        title: 'Email authentication',
        kind: 'log',
        body: 'SPF: pass (northwind.example)\nDKIM: pass (d=northwind.example)\nDMARC: pass\nReturn-Path matches From',
      },
      {
        title: 'URL reputation',
        kind: 'log',
        body:
          'Domain: pulsecheck.example\nRegistered: 2014\nCategory: Business / surveys\nSandbox detonation: survey form, no credential fields, no downloads',
      },
      {
        title: 'Supplier register',
        kind: 'note',
        body: 'PulseCheck is the approved HR survey supplier. Contract renewed in March. The filter rule that fired is "new URL path not seen before".',
      },
    ],
    answer: { verdict: 'false_positive', severity: 'low', action: 'close' },
    explanation:
      'Nothing malicious or even risky happened here. The email is authentic (SPF, DKIM and DMARC all pass for the company domain), the link goes to an approved supplier with a long-registered domain, and the sandbox shows a plain survey. The rule fired only because the URL path was new. The detection was wrong, so this is a false positive. Close it, and note that the rule could be tuned to allow the supplier domain.',
    keyIndicators: [
      'SPF, DKIM and DMARC all pass for the real company domain',
      'Destination is an approved supplier, domain registered for over a decade',
      'The rule triggered on novelty, not on malicious content',
    ],
    technique: { id: 'T1566.002', name: 'Phishing: Spearphishing Link' },
  },
  {
    id: 'INC-1004',
    tier: 2,
    title: 'Password spray followed by a successful sign-in',
    source: 'Identity protection',
    reportedSeverity: 'medium',
    summary:
      'Hundreds of failed sign-ins across many accounts from one IP address, then one account signed in successfully from the same address.',
    entities: [
      { label: 'Source IP', value: '198.51.100.140 (hosting provider, NL)' },
      { label: 'Accounts targeted', value: '312' },
      { label: 'Successful account', value: 'm.reyes@northwind.example (HR)' },
      { label: 'Client', value: 'IMAP (legacy authentication)' },
    ],
    evidence: [
      {
        title: 'Sign-in log summary',
        kind: 'log',
        body:
          '02:10-02:41  198.51.100.140  Failed sign-ins: 1,204 across 312 accounts\n' +
          '             Reason: invalid password (most tried: "Winter2026!")\n' +
          '02:43:07     198.51.100.140  m.reyes  SUCCESS  Client: IMAP  MFA: not applied',
      },
      {
        title: 'Hunting query',
        kind: 'query',
        body:
          'SigninLogs\n' +
          '| where IPAddress == "198.51.100.140"\n' +
          '| summarize Failures = countif(ResultType != 0),\n' +
          '            Successes = countif(ResultType == 0)\n' +
          '  by bin(TimeGenerated, 10m)',
      },
      {
        title: 'Context',
        kind: 'note',
        body:
          'The user works 09:00 to 17:30 in the UK and has never used IMAP before. Legacy authentication is still allowed for the HR mailbox group under an old exception.',
      },
    ],
    answer: { verdict: 'true_positive', severity: 'high', action: 'escalate' },
    explanation:
      'Many accounts, a few attempts each, one common password, from a hosting provider: that is a password spray, not someone forgetting their password. The success on m.reyes from the same IP means the attacker now holds a valid password, and because IMAP is legacy authentication, MFA never ran. Treat the account as compromised and escalate for a password reset, session revocation and blocking legacy authentication.',
    keyIndicators: [
      'One IP failing across hundreds of accounts with the same password',
      'A success from the attacking IP straight after the spray',
      'Legacy protocol (IMAP) meant MFA was never asked for',
    ],
    technique: { id: 'T1110.003', name: 'Brute Force: Password Spraying' },
  },
  {
    id: 'INC-1005',
    tier: 2,
    title: 'Port scan against internal servers',
    source: 'Network intrusion detection',
    reportedSeverity: 'high',
    summary: 'An internal laptop scanned 2,048 ports across the server network in 15 minutes.',
    entities: [
      { label: 'Source host', value: 'NW-LT-PT01 (10.20.5.44)' },
      { label: 'Target', value: 'Server subnet 10.20.1.0/24' },
      { label: 'Signed-in user', value: 'ext-pentest@northwind.example' },
    ],
    evidence: [
      {
        title: 'IDS alerts',
        kind: 'log',
        body:
          '14:02-14:17  TCP SYN scan  10.20.5.44 -> 10.20.1.0/24  ports 1-2048\n' +
          '14:19       SMB enumeration  10.20.5.44 -> 10.20.1.12',
      },
      {
        title: 'Change record CHG-2305',
        kind: 'note',
        body:
          'Annual internal penetration test by an external firm. This week, Monday to Friday, 09:00 to 18:00. Tester laptop: NW-LT-PT01. Scope: server subnet 10.20.1.0/24. Approver: Head of IT.',
      },
      {
        title: 'Asset register',
        kind: 'note',
        body: 'NW-LT-PT01 issued to "External penetration tester (contractor)" on Monday, due back Friday.',
      },
    ],
    answer: { verdict: 'benign_positive', severity: 'low', action: 'close' },
    explanation:
      'The scan really happened, so the detection was right, but it was authorised: a scheduled penetration test from the registered tester laptop, inside the agreed hours and scope. That makes it a benign positive. A good analyst checks every detail against the scope before closing. A scan from a different host, of a different subnet, or at 02:00 would be escalated as a possible real attack.',
    keyIndicators: [
      'Source is the registered tester laptop',
      'Time and target subnet are inside the agreed scope',
      'Check each detail against the scope, not just "there is a pentest this week"',
    ],
    technique: { id: 'T1046', name: 'Network Service Discovery' },
  },
  {
    id: 'INC-1006',
    tier: 3,
    title: 'Repeated MFA prompts, then an approval',
    source: 'Identity protection',
    reportedSeverity: 'medium',
    summary: 'A user received 27 MFA push notifications in 9 minutes late at night. The last one was approved.',
    entities: [
      { label: 'User', value: 'd.campbell@northwind.example (Sales)' },
      { label: 'IP', value: '192.0.2.201 (commercial VPN, DE)' },
      { label: 'Device', value: 'Unknown' },
    ],
    evidence: [
      {
        title: 'Sign-in and MFA log',
        kind: 'log',
        body:
          '23:41-23:50  192.0.2.201  Password: correct  MFA push: denied x26\n' +
          '23:50:12     192.0.2.201  MFA push: APPROVED\n' +
          '23:52:40     192.0.2.201  New MFA method registered: authenticator app ("Pixel 8")',
      },
      {
        title: 'User statement (phone call, 08:10)',
        kind: 'note',
        body: '"My phone kept buzzing late at night, so I pressed approve to make it stop. I don\'t own a Pixel."',
      },
    ],
    answer: { verdict: 'true_positive', severity: 'high', action: 'escalate' },
    explanation:
      'This is MFA fatigue. The attacker already had the correct password and kept sending push requests until the tired user approved one. That approval gave them a session, and registering their own authenticator two minutes later gives them access that survives a password change. High severity, escalate for urgent containment: revoke sessions, remove the rogue MFA method, reset the password and review what was accessed.',
    keyIndicators: [
      'Correct password from an unfamiliar IP, so it was already stolen',
      'Dozens of denied pushes followed by one approval',
      'A new MFA method added straight after, for persistence',
    ],
    technique: { id: 'T1621', name: 'Multi-Factor Authentication Request Generation' },
  },
  {
    id: 'INC-1007',
    tier: 3,
    title: 'User-reported phishing email',
    source: 'User report',
    reportedSeverity: 'high',
    summary:
      'A user reported an email asking them to "re-validate" their payroll login. They clicked the link before reporting it.',
    entities: [
      { label: 'Reporter', value: 'a.singh@northwind.example' },
      { label: 'Sender', value: 'payroll@northwind-hr.example' },
      { label: 'Recipients', value: '14' },
      { label: 'URL', value: 'https://northwind-hr.example/payroll/validate' },
    ],
    evidence: [
      {
        title: 'Email authentication',
        kind: 'log',
        body:
          'From: payroll@northwind-hr.example\n' +
          'SPF: pass (northwind-hr.example)  DKIM: none  DMARC: none\n' +
          'Sender domain registered: 3 days ago',
      },
      {
        title: 'Web proxy log',
        kind: 'log',
        body:
          '10:14:02  a.singh  GET https://northwind-hr.example/payroll/validate\n' +
          '          BLOCKED (category: newly registered domain)\n' +
          'No other users requested this domain.',
      },
      {
        title: 'Completed during triage',
        kind: 'note',
        body:
          'Email removed from all 14 mailboxes. Sender domain blocked. No unusual sign-ins for a.singh in the last 24 hours.',
      },
    ],
    answer: { verdict: 'true_positive', severity: 'medium', action: 'close' },
    explanation:
      'The email really is phishing: a look-alike domain only three days old, with no DKIM or DMARC, imitating payroll. So it is a true positive. But the only click was blocked by the proxy, nobody else visited the site, no credentials were entered, and the emails are gone and the domain blocked. The threat is contained, so it does not need escalating. Medium reflects a real, targeted attempt that failed. Close it with clear notes. A true positive does not always mean escalate.',
    keyIndicators: [
      'Look-alike sender domain only days old',
      'The proxy blocked the only click',
      'Already contained: emails purged, domain blocked, no sign-in anomalies',
    ],
    technique: { id: 'T1566.002', name: 'Phishing: Spearphishing Link' },
  },
];

export function getTicket(id: string): Ticket | undefined {
  return TICKETS.find((t) => t.id === id);
}
