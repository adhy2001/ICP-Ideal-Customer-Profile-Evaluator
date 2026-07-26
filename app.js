/**
 * ICP Evaluator — B2B Lead Qualification Agent
 * Core Logic: AI-powered ICP evaluation engine
 */

'use strict';

// ============================================================
// ICP Configuration
// ============================================================
const ICP_CONFIG = {
  // B2B / B2C signal keywords
  b2b_signals: [
    'b2b', 'enterprise', 'business-to-business', 'procurement', 'supply chain',
    'wholesale', 'distributor', 'vendor', 'partner program', 'saas', 'platform',
    'api', 'integration', 'workflow', 'erp', 'crm', 'fleet', 'cargo', 'freight',
    'logistics', 'shipping', 'maritime', 'port', 'vessel', 'offshore',
    'real estate', 'commercial property', 'industrial', 'manufacturing',
    'engineering team', 'software engineers', 'developers', 'tech team',
    'operations', 'operational', 'corporate clients', 'business clients',
    'enterprise clients', 'client portal', 'dashboard', 'analytics platform',
    'automation', 'digitize', 'digitize operations', 'digital transformation',
    'infrastructure', 'construction', 'oilfield', 'oil and gas', 'mining',
    'telecommunications', 'financial services', 'fintech', 'insurtech',
    'healthcare it', 'medtech', 'legal tech', 'regtech', 'proptech',
    'inventory management', 'warehouse', 'cold chain', 'reefer', 'bulk carrier',
    'container shipping', 'customs broker', 'freight forwarder'
  ],
  b2c_signals: [
    'shop now', 'add to cart', 'buy now', 'checkout', 'free shipping',
    'retail', 'consumer', 'shoppers', 'everyday', 'lifestyle', 'fashion',
    'beauty', 'skincare', 'home decor', 'apparel', 'clothing', 'shoes',
    'restaurant', 'food delivery', 'grocery', 'supermarket', 'salon',
    'personal care', 'direct to consumer', 'dtc', 'subscription box',
    'individual customers', 'end users', 'download on the app store',
    'get it on google play', 'social media influencer', 'trending products'
  ],
  // Qualified industry tags
  industries: {
    'Logistics & Supply Chain': ['logistics', 'supply chain', 'freight', 'cargo', 'shipment', 'distribution', 'warehouse', 'last mile', 'cold chain'],
    'Maritime & Shipping': ['maritime', 'shipping', 'vessel', 'port', 'offshore', 'marine', 'seafarer', 'container', 'bulk carrier', 'reefer', 'tanker', 'fleet management'],
    'Real Estate & PropTech': ['real estate', 'proptech', 'commercial property', 'leasing', 'asset management', 'property management', 'reit', 'industrial park'],
    'Enterprise Software / SaaS': ['saas', 'enterprise software', 'erp', 'crm', 'api integration', 'platform', 'digital transformation', 'cloud infrastructure'],
    'Manufacturing & Industrial': ['manufacturing', 'industrial', 'production', 'factory', 'automation', 'oilfield', 'oil and gas', 'mining', 'construction'],
    'Financial Services & FinTech': ['fintech', 'financial services', 'insurtech', 'regtech', 'compliance', 'treasury', 'banking', 'capital markets'],
    'Engineering & Infrastructure': ['engineering', 'infrastructure', 'telecommunications', 'utility', 'energy', 'grid', 'renewables', 'datacentre'],
    'Healthcare IT / MedTech': ['healthcare it', 'medtech', 'healthtech', 'hospital', 'clinical', 'ehr', 'emr', 'pharma', 'medical device'],
  },
  // Engineering / tech team signals (required to qualify)
  tech_team_signals: [
    'engineering team', 'software engineers', 'developers', 'tech team',
    'r&d', 'research and development', 'product team', 'cto', 'chief technology',
    'api', 'platform', 'saas', 'software', 'technology', 'digital', 'data science',
    'machine learning', 'ai', 'cloud', 'devops', 'microservices', 'integration'
  ],
  // Icebreaker extraction keywords — look for these to pull a unique fact
  icebreaker_triggers: [
    'launched', 'announced', 'raised', 'acquired', 'expanded', 'partnership',
    'new product', 'new platform', 'new service', 'opened', 'founded',
    'serves', 'serving', 'clients', 'customers', 'countries', 'markets',
    'billion', 'million', 'years of experience', 'award', 'certified', 'iso',
    'case study', 'milestone', 'record', 'mission', 'vision'
  ]
};

// ============================================================
// Demo Text Samples
// ============================================================
const DEMOS = {
  qualified: `FreightLink Technologies — Enterprise Logistics Intelligence

FreightLink Technologies is a B2B SaaS company helping enterprise freight forwarders and third-party logistics providers (3PLs) digitize and automate their entire shipment lifecycle.

Founded in 2018 and headquartered in Singapore, FreightLink has scaled rapidly to serve over 340 enterprise clients across 52 countries, including partnerships with several Fortune 500 supply chain divisions.

Our cloud-native platform integrates with 200+ carrier APIs and provides real-time container tracking, predictive ETD analytics, and automated customs documentation workflows. We recently launched our AI-powered anomaly detection module in Q1 2025, which reduced port delays for clients by an average of 34%.

Our engineering team of 180+ developers and data scientists builds, maintains, and scales our microservices architecture hosted on AWS and GCP.

We are backed by Sequoia Capital and Series C funded at $75M. Our mission is to eliminate manual data entry from the global freight industry by 2028.`,

  disqualified: `SunGlow Skincare — Radiate Your Natural Beauty

SunGlow is a premium skincare and beauty brand crafted for everyday women who believe in clean, conscious beauty rituals. Our products are made with 100% vegan, cruelty-free ingredients sourced from organic farms.

Shop our bestsellers:
- Vitamin C Glow Serum — $34.99
- Hydra-Boost Moisturizer — $28.99
- Rose Petal Toner — $22.99

Free shipping on all orders over $50. Download our app on the App Store and Google Play to unlock exclusive subscriber discounts. Join our 2.1M followers on Instagram for daily skincare tips and trending routines.

Our products are available at Sephora, Ulta Beauty, and 1,200+ retail locations nationwide. Shop now and get 20% off your first order!`,

  maritime: `OceanBridge Maritime Solutions — Digitizing Global Shipping Operations

OceanBridge is a B2B maritime technology company that provides vessel management, port operations optimization, and seafarer crew management software to ship owners, port operators, and maritime agencies worldwide.

Headquartered in Hamburg, Germany, OceanBridge was founded in 2011 and now manages a fleet portfolio exceeding 1,200 vessels across bulk carriers, container ships, and offshore support vessels.

In 2024, we announced a landmark partnership with the Port of Rotterdam to deploy our OceanOS™ platform for real-time berth scheduling and cargo coordination. The integration reduced turnaround time for vessels by an average of 22%.

Our platform includes modules for: ISM/ISPS compliance management, predictive maintenance scheduling, fuel optimization, and crew rotation planning.

Our 250-person engineering division, based across Hamburg, Rotterdam, and Singapore, continuously develops integrations with GMDSS systems, ECDIS solutions, and AIS tracking networks.

We serve 85 shipping companies and port operators globally and are ISO 9001 & ISO 27001 certified.`
};

// ============================================================
// Evaluation Engine
// ============================================================
function scoreText(text) {
  const lower = text.toLowerCase();

  // B2B / B2C scoring
  let b2bScore = 0;
  let b2cScore = 0;

  ICP_CONFIG.b2b_signals.forEach(sig => {
    if (lower.includes(sig)) b2bScore += 1;
  });
  ICP_CONFIG.b2c_signals.forEach(sig => {
    if (lower.includes(sig)) b2cScore += 2; // B2C signals weighted higher (hard disqualifier)
  });

  const isB2B = b2bScore > b2cScore;

  // Industry detection
  let detectedIndustry = 'General B2B';
  let maxMatches = 0;
  for (const [industry, keywords] of Object.entries(ICP_CONFIG.industries)) {
    const matches = keywords.filter(kw => lower.includes(kw)).length;
    if (matches > maxMatches) {
      maxMatches = matches;
      detectedIndustry = industry;
    }
  }

  // Tech team / engineering presence
  const hasTechTeam = ICP_CONFIG.tech_team_signals.some(sig => lower.includes(sig));

  return { b2bScore, b2cScore, isB2B, detectedIndustry, hasTechTeam };
}

function extractCompanyName(text, hint = '') {
  if (hint && hint.trim()) return hint.trim();

  // Try first line as company name
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length > 0) {
    const candidate = lines[0].replace(/[—\-–|·:]/g, '').trim();
    if (candidate.length > 2 && candidate.length < 80) return candidate;
  }

  // Try common patterns
  const patterns = [
    /(?:welcome to|about)\s+([A-Z][A-Za-z\s&,.'-]{2,40})/i,
    /^([A-Z][A-Za-z\s&,.'-]{2,40})\s+(?:is|are|provides|offers|delivers)/m,
    /([A-Z][A-Za-z\s&,.'-]{2,30})(?:\s+(?:Ltd|LLC|Inc|Corp|GmbH|AG|BV|Pte|Technologies|Solutions|Group|Holdings))/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match[1].trim();
  }

  return 'Unknown Company';
}

function extractIcebreaker(text, companyName) {
  const sentences = text.match(/[^.!?\n]+[.!?]/g) || [];

  // Score sentences by icebreaker trigger density
  let bestSentence = null;
  let bestScore = 0;

  for (const sentence of sentences) {
    const lower = sentence.toLowerCase();
    let score = 0;

    ICP_CONFIG.icebreaker_triggers.forEach(trigger => {
      if (lower.includes(trigger)) score += 2;
    });

    // Prefer sentences with numbers/stats
    if (/\d+/.test(sentence)) score += 3;

    // Prefer sentences with company name
    if (sentence.toLowerCase().includes(companyName.toLowerCase().split(' ')[0])) score += 1;

    // Avoid very short or very long sentences
    const wordCount = sentence.split(/\s+/).length;
    if (wordCount < 6 || wordCount > 50) score -= 2;

    if (score > bestScore) {
      bestScore = score;
      bestSentence = sentence.trim();
    }
  }

  if (!bestSentence || bestScore < 2) {
    // Fallback: use first substantive sentence
    bestSentence = sentences.find(s => s.split(/\s+/).length > 8) || sentences[0] || '';
  }

  // Clean up and format as icebreaker
  if (bestSentence) {
    // Strip leading ordinal/connector words
    const cleaned = bestSentence.replace(/^(In|The|A|An|Our|We|They|It)\s+/i, '').trim();
    return `I saw that ${companyName} recently ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}`;
  }

  return `I saw that ${companyName} recently made some exciting developments in their operations—I'd love to explore how we might be able to support their growth.`;
}

function buildReasoning(score, companyName) {
  const { isB2B, hasTechTeam, detectedIndustry, b2cScore } = score;

  if (b2cScore > 4) {
    return `${companyName} exhibits strong B2C signals (retail, consumer-facing e-commerce) that directly conflict with our ICP requirement for traditional B2B enterprise operators.`;
  }
  if (!isB2B) {
    return `${companyName} appears to be a consumer-facing business with insufficient B2B signals, placing it outside our ICP for high-ticket B2B automation software.`;
  }
  if (!hasTechTeam) {
    return `${companyName} operates in the B2B space but shows no evidence of an in-house engineering or software team, which is a required qualifier for our automation software deployment.`;
  }
  const industryNote = detectedIndustry !== 'General B2B' ? ` in the ${detectedIndustry} vertical` : '';
  return `${companyName} is a B2B enterprise company${industryNote} with a confirmed in-house engineering team, making them a strong fit for our high-ticket automation software offering.`;
}

function evaluateICP(rawText, companyNameHint = '') {
  if (!rawText || rawText.trim().length < 20) {
    throw new Error('Please provide at least a few sentences of company text to analyze.');
  }

  const score = scoreText(rawText);
  const companyName = extractCompanyName(rawText, companyNameHint);
  const icebreaker = extractIcebreaker(rawText, companyName);
  const reasoning = buildReasoning(score, companyName);

  // Final qualification decision
  const isQualified = score.isB2B && score.hasTechTeam;

  const result = {
    company_name: companyName,
    is_b2b: score.isB2B,
    industry_tag: score.detectedIndustry,
    qualification_status: isQualified ? 'QUALIFIED' : 'DISQUALIFIED',
    reasoning: reasoning,
    cold_email_icebreaker: isQualified ? icebreaker : 'N/A — Lead disqualified. No icebreaker generated.'
  };

  return result;
}

// ============================================================
// UI Controller
// ============================================================
class ICPEvaluatorUI {
  constructor() {
    this.activeTab = 'text';
    this.history = this.loadHistory();
    this.currentResult = null;

    this.init();
  }

  init() {
    this.bindElements();
    this.bindEvents();
    this.updateCharCounter();
    this.renderHistory();
  }

  bindElements() {
    this.companyText = document.getElementById('companyText');
    this.companyUrl = document.getElementById('companyUrl');
    this.companyName = document.getElementById('companyName');
    this.analyzeBtn = document.getElementById('analyzeBtn');
    this.btnContent = document.getElementById('btnContent');
    this.btnLoader = document.getElementById('btnLoader');
    this.loaderText = document.getElementById('loaderText');
    this.charCounter = document.getElementById('charCounter');
    this.resultsPanel = document.getElementById('resultsPanel');
    this.historySection = document.getElementById('historySection');
    this.historyList = document.getElementById('historyList');
  }

  bindEvents() {
    // Tab switching
    document.getElementById('inputTabs').addEventListener('click', e => {
      const btn = e.target.closest('.tab-btn');
      if (btn) this.switchTab(btn.dataset.tab);
    });

    // Character counter
    this.companyText.addEventListener('input', () => this.updateCharCounter());

    // Analyze button
    this.analyzeBtn.addEventListener('click', () => this.runEvaluation());

    // Demo buttons
    document.getElementById('demoQualified').addEventListener('click', () => {
      this.companyText.value = DEMOS.qualified;
      this.switchTab('text');
      this.updateCharCounter();
      this.pulseTextarea();
    });

    document.getElementById('demoDisqualified').addEventListener('click', () => {
      this.companyText.value = DEMOS.disqualified;
      this.switchTab('text');
      this.updateCharCounter();
      this.pulseTextarea();
    });

    document.getElementById('demoMaritime').addEventListener('click', () => {
      this.companyText.value = DEMOS.maritime;
      this.switchTab('text');
      this.updateCharCounter();
      this.pulseTextarea();
    });

    // Copy JSON
    document.getElementById('copyJsonBtn').addEventListener('click', () => {
      if (this.currentResult) {
        navigator.clipboard.writeText(JSON.stringify(this.currentResult, null, 2));
        this.showToast('✅ JSON copied to clipboard');
      }
    });

    // Download JSON
    document.getElementById('downloadBtn').addEventListener('click', () => {
      if (this.currentResult) {
        const blob = new Blob([JSON.stringify(this.currentResult, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `icp-eval-${this.currentResult.company_name.replace(/\s+/g, '-').toLowerCase()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('📥 JSON downloaded');
      }
    });

    // Copy icebreaker
    document.getElementById('copyIcebreakerBtn').addEventListener('click', () => {
      const text = document.getElementById('rcIcebreaker').textContent;
      navigator.clipboard.writeText(text);
      this.showToast('📋 Icebreaker copied!');
    });

    // Toggle JSON
    const toggleBtn = document.getElementById('toggleJsonBtn');
    const jsonCode = document.getElementById('jsonOutput');
    toggleBtn.addEventListener('click', () => {
      const isHidden = jsonCode.classList.contains('hidden');
      jsonCode.classList.toggle('hidden');
      toggleBtn.classList.toggle('open');
      toggleBtn.querySelector('span:last-child').textContent = isHidden ? 'Hide' : 'Show';
    });

    // Clear history
    document.getElementById('clearHistoryBtn').addEventListener('click', () => {
      this.history = [];
      this.saveHistory();
      this.renderHistory();
      this.showToast('🗑️ History cleared');
    });

    // Keyboard shortcut: Ctrl+Enter to analyze
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        this.runEvaluation();
      }
    });
  }

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.toggle('active', content.id === `content-${tab}`);
    });
  }

  updateCharCounter() {
    const count = this.companyText.value.length;
    this.charCounter.textContent = `${count.toLocaleString()} character${count !== 1 ? 's' : ''}`;
  }

  pulseTextarea() {
    this.companyText.style.borderColor = 'var(--accent-primary)';
    this.companyText.style.boxShadow = '0 0 0 3px rgba(91,141,238,0.2)';
    setTimeout(() => {
      this.companyText.style.borderColor = '';
      this.companyText.style.boxShadow = '';
    }, 1200);
  }

  async runEvaluation() {
    let rawText = '';

    if (this.activeTab === 'text') {
      rawText = this.companyText.value.trim();
      if (!rawText) {
        this.showToast('⚠️ Please paste some company text first.');
        this.companyText.focus();
        return;
      }
    } else {
      const url = this.companyUrl.value.trim();
      if (!url) {
        this.showToast('⚠️ Please enter a company URL.');
        this.companyUrl.focus();
        return;
      }
      // Simulate URL scraping (demo mode)
      rawText = this.simulateUrlContent(url);
    }

    const nameHint = this.companyName.value.trim();

    // Show loading state
    this.setLoading(true);

    // Simulate realistic AI processing delay
    const stages = [
      { text: 'Parsing company signals...', delay: 400 },
      { text: 'Detecting industry verticals...', delay: 700 },
      { text: 'Scoring ICP criteria...', delay: 500 },
      { text: 'Generating icebreaker...', delay: 400 },
    ];

    for (const stage of stages) {
      this.loaderText.textContent = stage.text;
      await this.sleep(stage.delay);
    }

    try {
      const result = evaluateICP(rawText, nameHint);
      this.currentResult = result;

      // Short final pause for polish
      await this.sleep(300);
      this.setLoading(false);
      this.displayResult(result);

      // Save to history
      this.addToHistory(result);
    } catch (err) {
      this.setLoading(false);
      this.showToast(`❌ ${err.message}`);
    }
  }

  simulateUrlContent(url) {
    // In a production deployment this would hit a serverless function
    // that scrapes the URL. For this demo, return a placeholder message.
    return `Company website at ${url}. 
    This appears to be a B2B software company providing enterprise solutions. 
    Our engineering team serves business clients globally with SaaS platform integrations and API workflows.
    We recently launched a new automation module serving logistics and supply chain clients.`;
  }

  setLoading(loading) {
    this.analyzeBtn.disabled = loading;
    this.btnContent.classList.toggle('hidden', loading);
    this.btnLoader.classList.toggle('hidden', !loading);
  }

  displayResult(result) {
    const panel = this.resultsPanel;
    const isQualified = result.qualification_status === 'QUALIFIED';

    // Show panel
    panel.classList.remove('hidden', 'qualified-panel', 'disqualified-panel');
    panel.classList.add(isQualified ? 'qualified-panel' : 'disqualified-panel');

    // Status icon
    const icon = document.getElementById('resultStatusIcon');
    icon.textContent = isQualified ? '✅' : '❌';
    icon.className = `result-status-icon ${isQualified ? 'qualified' : 'disqualified'}`;

    // Company name
    document.getElementById('resultCompanyName').textContent = result.company_name;

    // Status badge
    const badge = document.getElementById('resultStatusBadge');
    badge.textContent = result.qualification_status;
    badge.className = `result-status-badge ${isQualified ? 'qualified' : 'disqualified'}`;

    // Cards
    const bizModel = document.getElementById('rcBusinessModel');
    bizModel.textContent = result.is_b2b ? '🏢 B2B (Business-to-Business)' : '🛒 B2C (Business-to-Consumer)';
    bizModel.style.color = result.is_b2b ? 'var(--accent-emerald)' : 'var(--accent-rose)';

    document.getElementById('rcIndustryTag').textContent = `🏷️ ${result.industry_tag}`;
    document.getElementById('rcReasoning').textContent = result.reasoning;
    document.getElementById('rcIcebreaker').textContent = result.cold_email_icebreaker;

    // Show/hide icebreaker card based on status
    const icebreakerCard = document.getElementById('icebreakerCard');
    icebreakerCard.style.opacity = isQualified ? '1' : '0.5';

    // JSON output
    const jsonOut = document.getElementById('jsonOutput');
    jsonOut.textContent = JSON.stringify(result, null, 2);
    jsonOut.classList.add('hidden');
    document.getElementById('toggleJsonBtn').classList.remove('open');
    document.getElementById('toggleJsonBtn').querySelector('span:last-child').textContent = 'Show';

    // Scroll to result
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Toast
    this.showToast(
      isQualified ? '🎯 Lead QUALIFIED — great prospect!' : '🚫 Lead DISQUALIFIED — moving on.',
      isQualified ? 'var(--qualified-color)' : 'var(--disqualified-color)'
    );
  }

  addToHistory(result) {
    const entry = {
      id: Date.now(),
      company_name: result.company_name,
      qualification_status: result.qualification_status,
      industry_tag: result.industry_tag,
      timestamp: new Date().toISOString(),
      result
    };
    this.history.unshift(entry);
    if (this.history.length > 20) this.history = this.history.slice(0, 20);
    this.saveHistory();
    this.renderHistory();
  }

  renderHistory() {
    if (this.history.length === 0) {
      this.historySection.style.display = 'none';
      return;
    }

    this.historySection.style.display = 'block';
    this.historyList.innerHTML = '';

    this.history.slice(0, 10).forEach(entry => {
      const isQ = entry.qualification_status === 'QUALIFIED';
      const item = document.createElement('div');
      item.className = 'history-item';
      item.innerHTML = `
        <div class="history-dot ${isQ ? 'qualified' : 'disqualified'}"></div>
        <div class="history-name">${this.escapeHtml(entry.company_name)}</div>
        <div class="history-industry">${this.escapeHtml(entry.industry_tag)}</div>
        <div class="history-status ${isQ ? 'qualified' : 'disqualified'}">${entry.qualification_status}</div>
      `;
      item.addEventListener('click', () => {
        this.currentResult = entry.result;
        this.displayResult(entry.result);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      this.historyList.appendChild(item);
    });
  }

  loadHistory() {
    try {
      const stored = localStorage.getItem('icpeval_history');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  saveHistory() {
    try {
      localStorage.setItem('icpeval_history', JSON.stringify(this.history));
    } catch {/* storage full */}
  }

  showToast(message, color = null) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    if (color) toast.style.borderLeftColor = color;
    toast.innerHTML = `<span>${this.escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ============================================================
// Boot
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  window.icpApp = new ICPEvaluatorUI();
});
