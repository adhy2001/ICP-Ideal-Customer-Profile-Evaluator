/**
 * ICP Evaluator — Automated Test Suite
 */

const ICP_CONFIG = {
  b2b_signals: [
    'b2b', 'enterprise', 'saas', 'platform', 'api', 'integration', 'logistics',
    'shipping', 'maritime', 'port', 'vessel', 'freight', 'cargo', 'supply chain',
    'engineering team', 'software engineers', 'developers', 'tech team',
    'automation', 'digital transformation', 'enterprise clients', 'corporate clients',
    'manufacturing', 'industrial', 'real estate', 'fintech', 'financial services'
  ],
  b2c_signals: [
    'shop now', 'add to cart', 'buy now', 'checkout', 'free shipping',
    'retail', 'consumer', 'shoppers', 'fashion', 'beauty', 'skincare',
    'download on the app store', 'get it on google play', 'individual customers'
  ],
  industries: {
    'Logistics & Supply Chain': ['logistics', 'supply chain', 'freight', 'cargo', 'warehouse', 'distribution'],
    'Maritime & Shipping': ['maritime', 'shipping', 'vessel', 'port', 'bulk carrier', 'container', 'seafarer'],
    'Real Estate & PropTech': ['real estate', 'proptech', 'commercial property', 'asset management'],
    'Enterprise Software / SaaS': ['saas', 'enterprise software', 'erp', 'crm', 'platform', 'digital transformation'],
    'Manufacturing & Industrial': ['manufacturing', 'industrial', 'automation', 'oilfield', 'mining'],
    'Financial Services & FinTech': ['fintech', 'financial services', 'insurtech', 'banking', 'compliance'],
  },
  tech_team_signals: [
    'engineering team', 'software engineers', 'developers', 'tech team',
    'api', 'platform', 'saas', 'software', 'technology', 'digital', 'cloud', 'ai', 'devops'
  ]
};

function evaluate(text) {
  const lower = text.toLowerCase();
  let b2bScore = 0, b2cScore = 0;
  ICP_CONFIG.b2b_signals.forEach(s => { if (lower.includes(s)) b2bScore++; });
  ICP_CONFIG.b2c_signals.forEach(s => { if (lower.includes(s)) b2cScore += 2; });
  const isB2B = b2bScore > b2cScore;
  let industry = 'General B2B', maxM = 0;
  for (const [ind, kws] of Object.entries(ICP_CONFIG.industries)) {
    const m = kws.filter(k => lower.includes(k)).length;
    if (m > maxM) { maxM = m; industry = ind; }
  }
  const hasTech = ICP_CONFIG.tech_team_signals.some(s => lower.includes(s));
  return { isB2B, industry, hasTech, b2bScore, b2cScore, status: (isB2B && hasTech) ? 'QUALIFIED' : 'DISQUALIFIED' };
}

const tests = [
  {
    name: 'TEST 1: Logistics SaaS → expects QUALIFIED',
    expect: 'QUALIFIED',
    text: 'FreightLink is a B2B SaaS company helping enterprise freight forwarders digitize logistics. Our engineering team of 180 developers builds cloud APIs. We serve 340 enterprise clients in supply chain.'
  },
  {
    name: 'TEST 2: B2C Skincare → expects DISQUALIFIED',
    expect: 'DISQUALIFIED',
    text: 'SunGlow skincare for everyday consumers. Shop now, add to cart, free shipping. Download on the App Store. Fashion and beauty for individual customers.'
  },
  {
    name: 'TEST 3: Maritime Tech → expects QUALIFIED',
    expect: 'QUALIFIED',
    text: 'OceanBridge provides vessel management and maritime software to ship owners. Our platform manages 1200 vessels including bulk carriers. Our 250-person engineering team integrates with port systems.'
  },
  {
    name: 'TEST 4: B2B no tech team → expects DISQUALIFIED',
    expect: 'DISQUALIFIED',
    text: 'Smith Partners is a traditional B2B wholesale distributor of industrial equipment. We supply enterprise clients across North America. Founded in 1985 with operations in 12 states.'
  }
];

console.log('\n' + '='.repeat(60));
console.log('   ICP EVALUATOR — ENGINE TEST RESULTS');
console.log('='.repeat(60));

let passed = 0;
tests.forEach(test => {
  const result = evaluate(test.text);
  const ok = result.status === test.expect;
  if (ok) passed++;
  console.log(`\n${ok ? '[PASS]' : '[FAIL]'} ${test.name}`);
  console.log(`   Expected: ${test.expect} | Got: ${result.status}`);
  console.log(`   B2B:${result.b2bScore} B2C:${result.b2cScore} TechTeam:${result.hasTech} Industry:${result.industry}`);
});

console.log('\n' + '-'.repeat(60));
console.log(`   SCORE: ${passed}/${tests.length} passed ${passed === tests.length ? '— ALL PASSED!' : '— SOME FAILED'}`);
console.log('-'.repeat(60));
console.log('\nSAMPLE JSON OUTPUT:');
const s = evaluate(tests[0].text);
console.log(JSON.stringify({
  company_name: "FreightLink Technologies",
  is_b2b: s.isB2B,
  industry_tag: s.industry,
  qualification_status: s.status,
  reasoning: "B2B SaaS with confirmed engineering team in logistics vertical.",
  cold_email_icebreaker: "I saw that FreightLink Technologies recently scaled to 340 enterprise clients across 52 countries..."
}, null, 2));
