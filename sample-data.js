// sample-data.js — Sheep Ledger fixture data
// Six entries spanning Overdue, Urgent, Watch, Safe, Complete, and Missed risk levels.
// Dates are set relative to 2025-07-21 (authoring date).
// No logic here — literal data only.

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
        date: '2025-07-01',
        status: 'done',
        leadTimeDays: 2
      },
      {
        id: 'sample-001-s2',
        label: 'Activate credit',
        date: '2025-07-22',
        status: 'pending',
        leadTimeDays: 3
      },
      {
        id: 'sample-001-s3',
        label: 'Credit expires',
        date: '2025-08-01',
        status: 'pending',
        leadTimeDays: 7
      }
    ]
  },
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
        date: '2025-07-10',
        status: 'done',
        leadTimeDays: 1
      },
      {
        id: 'sample-002-s2',
        label: 'Deploy Droplet',
        date: '2025-07-24',
        status: 'pending',
        leadTimeDays: 2
      },
      {
        id: 'sample-002-s3',
        label: 'Verify SSH access',
        date: '2025-07-26',
        status: 'pending',
        leadTimeDays: 1
      },
      {
        id: 'sample-002-s4',
        label: 'Runtime expires',
        date: '2025-09-10',
        status: 'pending',
        leadTimeDays: 5
      }
    ]
  },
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
        date: '2025-07-15',
        status: 'done',
        leadTimeDays: 0
      },
      {
        id: 'sample-003-s2',
        label: 'Redeem code',
        date: '2025-07-28',
        status: 'pending',
        leadTimeDays: 4
      },
      {
        id: 'sample-003-s3',
        label: 'Code expires',
        date: '2025-07-31',
        status: 'pending',
        leadTimeDays: 2
      }
    ]
  },
  {
    id: 'sample-004',
    name: 'MLH Hackathon Submission',
    provider: 'Major League Hacking',
    category: 'Hackathon',
    notes: 'Prize includes $200 AWS credits and a hardware kit. Submission deadline is strict.',
    stages: [
      {
        id: 'sample-004-s1',
        label: 'Register team',
        date: '2025-07-05',
        status: 'done',
        leadTimeDays: 2
      },
      {
        id: 'sample-004-s2',
        label: 'Submit project',
        date: '2025-07-13',
        status: 'missed',
        leadTimeDays: 1
      },
      {
        id: 'sample-004-s3',
        label: 'Demo day',
        date: '2025-07-20',
        status: 'missed',
        leadTimeDays: 3
      }
    ]
  },
  {
    id: 'sample-005',
    name: 'GitHub Copilot Trial',
    provider: 'GitHub',
    category: 'Subscription',
    notes: '30-day free trial — cancel before billing date to avoid first charge.',
    stages: [
      {
        id: 'sample-005-s1',
        label: 'Activate trial',
        date: '2025-07-18',
        status: 'done',
        leadTimeDays: 1
      },
      {
        id: 'sample-005-s2',
        label: 'Cancel subscription',
        date: '2025-08-17',
        status: 'pending',
        leadTimeDays: 3
      },
      {
        id: 'sample-005-s3',
        label: 'Billing date',
        date: '2025-08-18',
        status: 'pending',
        leadTimeDays: 0
      }
    ]
  },
  {
    id: 'sample-006',
    name: 'OpenAI API Credits',
    provider: 'OpenAI',
    category: 'API',
    notes: '$18 free API credit for new accounts. Credits expire 3 months after sign-up.',
    stages: [
      {
        id: 'sample-006-s1',
        label: 'Create account',
        date: '2025-06-01',
        status: 'done',
        leadTimeDays: 1
      },
      {
        id: 'sample-006-s2',
        label: 'Generate API key',
        date: '2025-06-05',
        status: 'done',
        leadTimeDays: 1
      },
      {
        id: 'sample-006-s3',
        label: 'Use credits before expiry',
        date: '2025-10-15',
        status: 'pending',
        leadTimeDays: 7
      }
    ]
  }
];
