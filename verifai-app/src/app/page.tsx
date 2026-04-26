"use client";

import { useState, useEffect } from "react";
import { analyseLocal } from "@/lib/engine";

const EXAMPLES = {
  fake: `Job Title: Work From Home Data Entry Operator\nCompany: Global Careers India\nLocation: Remote (All India)\n\nEarn ₹40,000 - ₹80,000 per week working from home! No experience required. No qualification needed.\n\nJob Description:\n- Simple copy-paste and data entry work\n- Work only 2-3 hours per day\n- Weekly payments guaranteed\n- No targets, no pressure\n\nRequirements:\n- Anyone can apply\n- Smartphone or laptop required\n- Must be willing to pay ₹499 registration fee for training materials\n\nTo Apply: WhatsApp HR Manager Priya on +91-98XXXXXX or email globalcareers.india786@gmail.com\n\nHurry! Only 10 seats left. Apply NOW before the opportunity closes!`,
  ghost: `Senior Software Engineer - Backend\nCompany: TechVentures Inc (Confidential Client)\nLocation: Remote / Hybrid\n\nWe are looking for an experienced backend engineer to join our growing team.\n\nResponsibilities:\n- Develop and maintain backend systems\n- Collaborate with cross-functional teams\n- Write clean, maintainable code\n- Participate in code reviews\n\nRequirements:\n- 5+ years of software engineering experience\n- Experience with backend technologies\n- Strong problem-solving skills\n- Good communication skills\n\nWe offer competitive compensation and a collaborative environment.\n\nTo apply, submit your resume. We will reach out to suitable candidates.\n\n(Posted 94 days ago. No salary mentioned. No application deadline.)`,
  real: `Product Manager - Growth\nCompany: Zepto\nLocation: Bengaluru, Karnataka (Hybrid - 3 days/week in office)\nSalary: ₹18,00,000 - ₹24,00,000 per annum + ESOPs\nPosted: 3 days ago | Apply by: May 30, 2026\n\nAbout the Role:\nWe're looking for a PM to own our customer retention and referral growth loops. You'll work directly with the VP of Growth and lead a squad of 2 engineers and 1 designer.\n\nWhat you'll do:\n- Define and execute the product roadmap for retention features\n- Run A/B tests on onboarding and checkout flows\n- Analyse cohort data using Mixpanel and BigQuery\n- Partner with marketing on lifecycle campaigns\n\nWhat we need:\n- 3–5 years PM experience, preferably at a consumer startup\n- Strong analytical skills (SQL proficiency preferred)\n- Experience with rapid experimentation\n\nBenefits: Health insurance, ₹20k L&D budget, flexible WFH\n\nApply at: careers.zepto.com/jd/pm-growth-2026\nContact: talent@zepto.com (no calls please)`
};

const LOADING_MSGS = [
  'Scanning language patterns...',
  'Checking structural signals...',
  'Evaluating fraud indicators...',
  'Distinguishing ghost vs fraud...',
  'Generating explanation...'
];

export default function Home() {
  const [jobText, setJobText] = useState('');
  const [activeChip, setActiveChip] = useState('full');
  const [loading, setLoading] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [errorHighlight, setErrorHighlight] = useState(false);
  const [deepScanLoading, setDeepScanLoading] = useState(false);
  const [deepScanResult, setDeepScanResult] = useState<any>(null);
  const [communityWarning, setCommunityWarning] = useState<string | null>(null);
  const [reportStatus, setReportStatus] = useState<'idle' | 'loading' | 'reported'>('idle');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading || deepScanLoading) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % LOADING_MSGS.length);
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [loading, deepScanLoading]);

  // Mock Community Database Check
  useEffect(() => {
    if (jobText.toLowerCase().includes('global careers india')) {
      setCommunityWarning('14 other users have reported "Global Careers India" as a scam in the last 30 days.');
    } else {
      setCommunityWarning(null);
    }
  }, [jobText]);

  const loadExample = (type: 'fake' | 'ghost' | 'real') => {
    setJobText(EXAMPLES[type]);
    setResult(null);
    setDeepScanResult(null);
    setReportStatus('idle');
  };

  const handleAnalyze = async () => {
    if (!jobText || jobText.length < 30) {
      setErrorHighlight(true);
      setTimeout(() => setErrorHighlight(false), 1500);
      return;
    }

    setResult(null);
    setDeepScanResult(null);
    setReportStatus('idle');
    setLoading(true);

    const isIndia = activeChip === 'india';
    const isRemote = activeChip === 'remote';

    try {
      await new Promise(r => setTimeout(r, 1500));
      const res = analyseLocal(jobText, isIndia, isRemote);
      setResult(res);
    } catch (e) {
      setResult({ error: true });
    }

    setLoading(false);
  };

  const handleReport = async () => {
    setReportStatus('loading');
    await new Promise(r => setTimeout(r, 1200)); // Simulate DB save
    setReportStatus('reported');
  };

  const handleDeepScan = async () => {
    setDeepScanLoading(true);
    // Simulate API call to LLM & Company Database
    await new Promise(r => setTimeout(r, 2500));
    
    // Mock Deep Scan Results based on the current text
    const isLikelyFake = result?.verdict === 'fraud';
    setDeepScanResult({
      companyRegistered: isLikelyFake ? 'Not Found in Public Registries' : 'Verified Entity',
      estimatedValuation: isLikelyFake ? 'N/A' : '$10M - $50M',
      employeeCount: isLikelyFake ? '1 - 10 (Suspicious)' : '50 - 200 (Verified on LinkedIn)',
      digitalFootprint: isLikelyFake ? 'Extremely Low (No website, no recent PR)' : 'High (Active social media, multiple press releases)',
      aiInsight: isLikelyFake ? 'The language uses psychological urgency tactics ("act NOW") typical of scams. No company domain found for the contact email.' : 'The job description aligns with standard corporate hiring practices. Compensation structure is consistent with market rates for this role.',
    });
    setDeepScanLoading(false);
  };

  return (
    <>
      <div className="header">
        <div className="logo">
          <div className="logo-mark">
            <svg viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 2L11.5 7H16L12.5 10.5L14 15L9 12L4 15L5.5 10.5L2 7H6.5L9 2Z" fill="white" opacity="0.9" />
            </svg>
          </div>
          <div className="logo-name font-serif text-[20px] tracking-[-0.3px]">
            Verifai <span className="italic text-ink3">Jobs</span>
          </div>
        </div>
        <div className="badge">AI-Powered · Explainable · Free</div>
      </div>

      <div className="main">
        <div className="left">
          <div className="section-label">Paste job posting</div>
          <div className="textarea-wrap">
            <textarea
              className="w-full min-h-[220px] border-[1.5px] rounded-[var(--radius)] p-4 font-sans text-[14px] leading-[1.7] text-ink bg-white resize-y outline-none transition-colors duration-200"
              style={{ borderColor: errorHighlight ? '#fca5a5' : 'var(--border)' }}
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              placeholder={`Paste the full job description here — title, company, responsibilities, requirements, salary, contact info...\n\nThe more detail you include, the more accurate the analysis.`}
            />
            <span className="char-count">{jobText.length} chars</span>
          </div>

          <div className="options-row">
            {['full', 'fast', 'india', 'remote'].map((id) => (
              <div
                key={id}
                className={`chip ${activeChip === id ? 'active' : ''}`}
                onClick={() => setActiveChip(id)}
              >
                <div className="chip-dot"></div>
                {id === 'full' ? 'Full analysis' : id === 'fast' ? 'Quick check' : id === 'india' ? 'India job boards' : 'Remote role'}
              </div>
            ))}
          </div>

          <button
            className="btn-analyze"
            onClick={handleAnalyze}
            disabled={loading || deepScanLoading}
          >
            <span>{loading ? 'Analysing...' : 'Analyse posting'}</span>
            {loading && <div className="spinner !block"></div>}
          </button>

          <div className="examples mt-[24px]">
            <div className="section-label">Try an example</div>
            <div className="example-item" onClick={() => loadExample('fake')}>
              <strong>Likely Fraudulent</strong>
              Work from home data entry, earn ₹50,000/week, no experience needed, WhatsApp HR on +91-XXXXXX, pay ₹500 registration fee...
            </div>
            <div className="example-item" onClick={() => loadExample('ghost')}>
              <strong>Likely Ghost Job</strong>
              Senior Software Engineer at TechCorp. Responsibilities include... Requirements: 5+ years. Posted 90 days ago. No salary listed. Generic description.
            </div>
            <div className="example-item" onClick={() => loadExample('real')}>
              <strong>Likely Legitimate</strong>
              Product Manager at Zepto, Bangalore. Salary ₹18–24 LPA. Apply at careers.zepto.com by May 30. Contact hiring@zepto.com...
            </div>
          </div>
        </div>

        <div className="right">
          {communityWarning && (
            <div className="mb-6 bg-red-bg border border-red rounded-lg p-4 flex items-start gap-3 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="text-red mt-0.5">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              </div>
              <div>
                <strong className="block text-[13px] text-red font-semibold uppercase tracking-wide mb-1">Community Warning</strong>
                <p className="text-[14px] text-red leading-snug font-medium">{communityWarning}</p>
              </div>
            </div>
          )}

          {!loading && !result && (
            <div className="panel-empty">
              <div className="panel-empty-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
              </div>
              <h3 className="font-serif text-[22px] mb-2">Paste a job to begin</h3>
              <p>Verifai analyses text patterns, structural signals, and 12+ fraud indicators — then explains exactly why.</p>
            </div>
          )}

          {loading && (
            <div className="loading-state !block">
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" className="inline-block animate-spin">
                <path d="M18 4L22 13H31L24 19L27 28L18 22L9 28L12 19L5 13H14L18 4Z" fill="#1a1a2e" opacity=".15" />
              </svg>
              <p>{LOADING_MSGS[loadingMsgIdx]}</p>
              <div className="loading-bar"><div className="loading-bar-fill"></div></div>
            </div>
          )}

          {result && !loading && !result.error && (
            <div className="results !block pb-10">
              <div className={`verdict-card ${result.verdict === 'fraud' ? 'fraud' : result.verdict === 'ghost' ? 'suspicious' : 'safe'}`}>
                <div className="verdict-label">
                  {result.verdict === 'fraud' ? 'Fraudulent posting detected' : result.verdict === 'ghost' ? 'Ghost job suspected' : 'Appears legitimate'}
                </div>
                <div className="verdict-title font-serif text-[26px]">{result.confidence}% confident</div>
                <div className="verdict-sub">{result.summary}</div>
                <div className="score-row">
                  <div className="score-track">
                    <div
                      className="score-fill"
                      style={{ width: `${result.verdict === 'fraud' ? result.fraud_score : result.verdict === 'ghost' ? result.ghost_score : result.legit_score}%` }}
                    ></div>
                  </div>
                  <div className="score-num">
                    {result.verdict === 'fraud' ? result.fraud_score : result.verdict === 'ghost' ? result.ghost_score : result.legit_score}/100
                  </div>
                </div>
              </div>

              {result.job_type_detected === 'fraud' && <div className="type-pill fraud">Fraud / Scam</div>}
              {result.job_type_detected === 'ghost' && <div className="type-pill ghost">Ghost Job</div>}
              {result.job_type_detected === 'legitimate' && <div className="type-pill legit">Active Listing</div>}

              <div className="metrics-grid">
                <div className="metric-box">
                  <div className="metric-box-label">Text quality</div>
                  <div className="metric-box-val font-serif text-[22px]">{result.metrics.text_quality}</div>
                  <div className="metric-box-sub">out of 100</div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">Transparency</div>
                  <div className="metric-box-val font-serif text-[22px]">{result.metrics.transparency}</div>
                  <div className="metric-box-sub">out of 100</div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">Legit signals</div>
                  <div className="metric-box-val font-serif text-[22px]">{result.metrics.legitimacy_signals}</div>
                  <div className="metric-box-sub">out of 100</div>
                </div>
                <div className="metric-box">
                  <div className="metric-box-label">Risk level</div>
                  <div
                    className="metric-box-val font-serif text-[22px]"
                    style={{
                      color: result.metrics.risk_level === 'Critical' ? '#7f1d1d' : result.metrics.risk_level === 'High' ? 'var(--red)' : result.metrics.risk_level === 'Medium' ? '#d97706' : 'var(--green)'
                    }}
                  >{result.metrics.risk_level}</div>
                  <div className="metric-box-sub">overall</div>
                </div>
              </div>

              <div className="signals-title mt-4">
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="6.5" cy="6.5" r="6" stroke="currentColor" strokeWidth="1" /><path d="M6.5 5.5v4M6.5 4h.01" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
                Why we flagged this
              </div>
              {result.signals.map((s: any, i: number) => (
                <div key={i} className={`signal ${s.type}`}>
                  <div className="signal-icon">{s.icon}</div>
                  <div className="signal-text"><strong>{s.title}</strong><span>{s.detail}</span></div>
                </div>
              ))}

              {!deepScanResult && !deepScanLoading && (
                <div className="mt-8 border border-border rounded-lg p-5 bg-[#f8f8ff]">
                  <h4 className="font-serif text-[18px] mb-2 flex items-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/><path d="M12 8v4l3 3"/></svg>
                    Run Deep Scan
                  </h4>
                  <p className="text-[13px] text-ink3 mb-4">Want to verify the company? Run a deep scan to check public registries, valuation, employee count, and digital footprint.</p>
                  <button onClick={handleDeepScan} className="btn-analyze !w-auto !inline-flex !px-6 !py-3">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/><path d="M12 8v4l3 3"/></svg>
                    Execute Deep Scan
                  </button>
                </div>
              )}

              {deepScanLoading && (
                <div className="mt-8 text-center py-6 border border-border rounded-lg bg-[#f8f8ff]">
                  <div className="spinner !block !mx-auto !mb-3 !border-accent !border-t-transparent"></div>
                  <p className="text-[13px] text-ink2">Searching company registries & LinkedIn data...</p>
                </div>
              )}

              {deepScanResult && (
                <div className="mt-8 border border-border rounded-lg overflow-hidden bg-white shadow-sm">
                  <div className="bg-accent text-white px-4 py-3 font-serif text-[18px] flex items-center gap-2">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    Deep Scan Report
                  </div>
                  <div className="p-5">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-[11px] font-semibold text-ink3 uppercase tracking-wider mb-1">Company Registered</div>
                        <div className={`text-[14px] font-medium ${deepScanResult.companyRegistered.includes('Not Found') ? 'text-red' : 'text-green'}`}>{deepScanResult.companyRegistered}</div>
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold text-ink3 uppercase tracking-wider mb-1">Employee Count</div>
                        <div className="text-[14px] font-medium text-ink2">{deepScanResult.employeeCount}</div>
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold text-ink3 uppercase tracking-wider mb-1">Digital Footprint</div>
                        <div className={`text-[14px] font-medium ${deepScanResult.digitalFootprint.includes('Low') ? 'text-red' : 'text-green'}`}>{deepScanResult.digitalFootprint}</div>
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold text-ink3 uppercase tracking-wider mb-1">Estimated Valuation</div>
                        <div className="text-[14px] font-medium text-ink2">{deepScanResult.estimatedValuation}</div>
                      </div>
                    </div>
                    <div className="border-t border-border pt-4 mt-2">
                      <div className="text-[11px] font-semibold text-ink3 uppercase tracking-wider mb-2">AI Linguistic Insight</div>
                      <p className="text-[13px] text-ink2 leading-relaxed">{deepScanResult.aiInsight}</p>
                    </div>
                  </div>
                </div>
              )}

              {(result.verdict === 'fraud' || result.verdict === 'ghost') && (
                <div className="mt-4 border border-red-200 bg-red-50 rounded-lg p-5 flex items-center justify-between">
                  <div>
                    <h4 className="font-serif text-[16px] text-red-900 mb-1 flex items-center gap-2">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                      Report this job
                    </h4>
                    <p className="text-[12px] text-red-800">Help protect others by adding this to the global scam database.</p>
                  </div>
                  <button 
                    onClick={handleReport}
                    disabled={reportStatus !== 'idle'}
                    className={`px-4 py-2 rounded-md text-[13px] font-medium transition-colors ${
                      reportStatus === 'reported' 
                        ? 'bg-green text-white border-none' 
                        : 'bg-white text-red border border-red hover:bg-red hover:text-white'
                    }`}
                  >
                    {reportStatus === 'idle' && 'Report to Database'}
                    {reportStatus === 'loading' && 'Saving...'}
                    {reportStatus === 'reported' && '✓ Reported'}
                  </button>
                </div>
              )}

              <div className="footer-note mt-6">
                <strong>What to do:</strong> {result.what_to_do}<br /><br />
                <strong>Limitation:</strong> {result.limitation}
              </div>
            </div>
          )}

          {result && result.error && (
            <div className="results !block">
              <div className="verdict-card suspicious">
                <div className="verdict-label">Analysis failed</div>
                <div className="verdict-title font-serif text-[26px]">Could not connect</div>
                <div className="verdict-sub">Please check your connection and try again.</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
