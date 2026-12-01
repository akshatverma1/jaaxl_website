// Blog posts. Body is an array of blocks rendered by app/blog/[slug]/page.jsx:
//   { h2 } | { h3 } | { p } | { ul: [...] } | { ol: [...] } | { table: { head: [...], rows: [[...]] } }
//   | { cta: { text, href, label } }

export const posts = [
  {
    slug: 'how-to-build-b2b-lead-list-india',
    title: 'How to Build a B2B Lead List in India: A Step-by-Step Guide',
    description:
      'A practical, step-by-step process to build a targeted B2B lead list in India — define your ideal customer, filter by role and city, keep only reachable contacts, export, clean and reach out responsibly.',
    date: '2026-11-04',
    category: 'Lead Generation',
    readMinutes: 6,
    keywords: ['B2B lead list India', 'how to build a lead list', 'B2B contact database India', 'lead generation India'],
    related: { label: 'Doott — B2B contact database', href: '/products/doott' },
    body: [
      { p: 'Most outreach fails before the first email is sent — because the list is wrong. Good lead lists are narrow, current and reachable. Here is the process we use ourselves at JAQYI, and that we built Doott to make fast.' },
      { h2: 'Step 1: Define your ideal customer' },
      { p: 'Write down who buys from you, as specifically as you can. A useful ideal customer profile answers four questions:' },
      { ul: [
        'Industry — for example, real estate developers, D2C brands, hospitals',
        'Location — country, state and the cities you can actually serve',
        'Company type or size — startups, SMEs or enterprises',
        'Decision-maker roles — founder, head of sales, HR manager, procurement',
      ] },
      { h2: 'Step 2: Pick the job titles that actually decide' },
      { p: 'Target the person who owns the problem you solve, plus one level up. Selling recruitment software? Target HR managers and HR heads, not every employee at the company. List the common variations of each title ("Head of Sales", "Sales Director", "VP Sales") so your search does not miss them.' },
      { h2: 'Step 3: Search and filter' },
      { p: 'In a B2B contact database, combine filters instead of using one broad search: role + city + industry. Start narrow — a list of 300 exactly-right contacts will outperform 30,000 loosely-related ones.' },
      { h2: 'Step 4: Keep only reachable contacts' },
      { p: 'A contact without an email or phone number is not a lead. Filter to records that have the channel you plan to use. In Doott, the Email and Number tabs do this automatically.' },
      { h2: 'Step 5: Export and clean' },
      { ol: [
        'Export to CSV.',
        'Remove duplicates and contacts you already work with.',
        'Check a sample by hand — do the titles and companies look right?',
        'Add a column for personalisation: one line about why you are reaching out to that company.',
      ] },
      { h2: 'Step 6: Reach out responsibly' },
      { p: 'Keep messages short, relevant and specific to the recipient\'s role. Always identify yourself, give a clear way to opt out, and honour opt-outs immediately. India\'s Digital Personal Data Protection Act (DPDP) sets rules for how personal data is processed — check how it applies to your outreach and keep records of where your data came from.' },
      { h2: 'Step 7: Measure and refine' },
      { p: 'Track replies by segment (city, industry, role). Double down on segments that respond, and drop the ones that don\'t. Your second list will be much better than your first.' },
      { cta: { text: 'Build your first list in minutes — 43.9M+ contacts, unlimited CSV exports, ₹179 once.', href: '/products/doott', label: 'See Doott' } },
    ],
  },
];

export function getPost(slug) {
  return posts.find((p) => p.slug === slug) || null;
}
