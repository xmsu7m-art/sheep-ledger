// sample-data.js — Sheep Ledger fixture data
// Six entries spanning Overdue, Urgent, Watch, Safe, Complete, and Missed risk levels.
// Dates are computed relative to today at load time so the risk levels stay accurate.

function _d(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm   = String(d.getMonth() + 1).padStart(2, '0');
  const dd   = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// Entry 1 — OVERDUE
// Next pending stage deadline was 10 days ago; lead time 3 bd → LSD ~13 days ago.
const SAMPLE_ENTRIES = [
  {
    id: 'sample-001',
    name: 'AWS Free Tier Credit',
    provider: 'Amazon Web Services',
    category: 'Credit',
    notes: '$300 promotional credit — must be claimed within 30 days of account creation.',
    stages: [
      {
        id: 'sample-001-s1',
        label: 'Create account',
        date: _d(-30),
        status: 'done',
        leadTimeDays: 2
      },
      {
        id: 'sample-001-s2',
        label: 'Activate credit',
        date: _d(-10),
        status: 'pending',
        leadTimeDays: 3
      },
      {
        id: 'sample-001-s3',
        label: 'Credit expires',
        date: _d(0),
        status: 'pending',
        leadTimeDays: 7
      }
    ]
  },

  // Entry 2 — URGENT
  // Next pending stage deadline in 5 days; lead time 2 bd → LSD is 1–3 days away (≤3) on every weekday.
  {
    id: 'sample-002',
    name: 'DigitalOcean Free VPS',
    provider: 'DigitalOcean',
    category: 'VPS',
    notes: 'Free 60-day Droplet — must be spun up and verified before the runtime deadline.',
    stages: [
      {
        id: 'sample-002-s1',
        label: 'Sign up',
        date: _d(-14),
        status: 'done',
        leadTimeDays: 1
      },
      {
        id: 'sample-002-s2',
        label: 'Deploy Droplet',
        date: _d(5),
        status: 'pending',
        leadTimeDays: 2
      },
      {
        id: 'sample-002-s3',
        label: 'Verify SSH access',
        date: _d(7),
        status: 'pending',
        leadTimeDays: 1
      },
      {
        id: 'sample-002-s4',
        label: 'Runtime expires',
        date: _d(46),
        status: 'pending',
        leadTimeDays: 5
      }
    ]
  },

  // Entry 3 — WATCH
  // Next pending stage deadline in 12 days; lead time 5 bd → LSD ~5–6 days away (4–7).
  {
    id: 'sample-003',
    name: 'Render Promo Code',
    provider: 'Render',
    category: 'Credit',
    notes: 'Promo code from a conference — $50 credit, single use, expires end of month.',
    stages: [
      {
        id: 'sample-003-s1',
        label: 'Receive code',
        date: _d(-7),
        status: 'done',
        leadTimeDays: 0
      },
      {
        id: 'sample-003-s2',
        label: 'Redeem code',
        date: _d(12),
        status: 'pending',
        leadTimeDays: 5
      },
      {
        id: 'sample-003-s3',
        label: 'Code expires',
        date: _d(16),
        status: 'pending',
        leadTimeDays: 2
      }
    ]
  },

  // Entry 4 — SAFE
  // Next pending stage deadline in 60 days; lead time 10 bd → LSD ~46 days away (>7).
  {
    id: 'sample-004',
    name: 'GitHub Copilot Trial',
    provider: 'GitHub',
    category: 'Subscription',
    notes: '30-day free trial — cancel before billing date to avoid first charge.',
    stages: [
      {
        id: 'sample-004-s1',
        label: 'Activate trial',
        date: _d(-5),
        status: 'done',
        leadTimeDays: 1
      },
      {
        id: 'sample-004-s2',
        label: 'Cancel subscription',
        date: _d(60),
        status: 'pending',
        leadTimeDays: 10
      },
      {
        id: 'sample-004-s3',
        label: 'Billing date',
        date: _d(61),
        status: 'pending',
        leadTimeDays: 0
      }
    ]
  },

  // Entry 5 — COMPLETE (all stages done)
  {
    id: 'sample-005',
    name: 'OpenAI API Credits',
    provider: 'OpenAI',
    category: 'API',
    notes: '$18 free API credit for new accounts — fully redeemed and used.',
    stages: [
      {
        id: 'sample-005-s1',
        label: 'Create account',
        date: _d(-60),
        status: 'done',
        leadTimeDays: 1
      },
      {
        id: 'sample-005-s2',
        label: 'Generate API key',
        date: _d(-55),
        status: 'done',
        leadTimeDays: 1
      },
      {
        id: 'sample-005-s3',
        label: 'Use credits before expiry',
        date: _d(-10),
        status: 'done',
        leadTimeDays: 7
      }
    ]
  },

  // Entry 6 — MISSED (a stage was missed, offer likely lost)
  {
    id: 'sample-006',
    name: 'MLH Hackathon Submission',
    provider: 'Major League Hacking',
    category: 'Hackathon',
    notes: 'Prize includes $200 AWS credits and a hardware kit. Submission deadline was missed.',
    stages: [
      {
        id: 'sample-006-s1',
        label: 'Register team',
        date: _d(-21),
        status: 'done',
        leadTimeDays: 2
      },
      {
        id: 'sample-006-s2',
        label: 'Submit project',
        date: _d(-14),
        status: 'missed',
        leadTimeDays: 1
      },
      {
        id: 'sample-006-s3',
        label: 'Demo day',
        date: _d(-7),
        status: 'missed',
        leadTimeDays: 3
      }
    ]
  }
];
