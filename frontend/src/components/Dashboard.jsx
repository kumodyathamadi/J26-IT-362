import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Sparkles, 
  ShieldCheck, 
  Lightbulb, 
  FileText, 
  ArrowRight,
  ArrowLeft,
  TrendingUp,
  Zap,
  Target,
  Rocket,
  Building2,
  CheckCircle2,
  RefreshCw,
  ChevronRight
} from 'lucide-react';

import heroPlatformImg from '../assets/images/hero_ai_platform.jpg';
import cardFeasibilityImg from '../assets/images/card_feasibility.jpg';
import cardFinancialImg from '../assets/images/card_financial.jpg';
import cardBusinessPlanImg from '../assets/images/card_businessplan.jpg';

const LIFECYCLE_STAGES = [
  {
    id: 'launch',
    num: '01',
    phase: 'Launch',
    title: 'Viability & Planning',
    shortTag: 'Idea to Bank',
    theme: 'cyan',
    accent: '#38bdf8',
    icon: Rocket,
    description:
      'Validate whether your business idea is viable, understand key strengths and risk drivers, compare strategies, and export investor- and bank-ready business plans.',
    bullets: [
      'AI feasibility score (88.3% accuracy) & strategy ranking',
      'Interactive What-If simulation before investing capital',
      'Bank-compliant PDF & Word business plan export',
    ],
    cta: { label: 'Start New Startup Plan', to: '/plan/startup' },
  },
  {
    id: 'compliance',
    num: '02',
    phase: 'Compliance',
    title: 'Legal & Registration',
    shortTag: 'Provincial Setup',
    theme: 'blue',
    accent: '#60a5fa',
    icon: Building2,
    description:
      'Navigate Sri Lankan statutory requirements effortlessly with a guided registration roadmap, auto-filled municipal forms, and verified legal citations.',
    bullets: [
      '5-stage registration guide (ROC, GN, CMC, PHI)',
      'Auto-populated Western Province Form 1 paperwork',
      'Grounded legal citations from official Acts & Gazettes',
    ],
    cta: null,
  },
  {
    id: 'operations',
    num: '03',
    phase: 'Operations',
    title: 'Tax & Fraud Guard',
    shortTag: 'RAMIS & Audit Shield',
    theme: 'emerald',
    accent: '#34d399',
    icon: ShieldCheck,
    description:
      'Keep daily operations compliant by scanning invoices and customs documents automatically, preparing IRD RAMIS tax filings, and catching anomalies early.',
    bullets: [
      'Spatial OCR invoice & CUSDEC document parsing',
      'Accurate IRD RAMIS filings (VAT, SSCL 2.5%, APIT)',
      'Automated fraud & payroll anomaly detection alerts',
    ],
    cta: null,
  },
  {
    id: 'expansion',
    num: '04',
    phase: 'Expansion',
    title: 'Risk & Growth',
    shortTag: 'Scalable Growth',
    theme: 'purple',
    accent: '#c084fc',
    icon: TrendingUp,
    description:
      'Monitor credit, inflation, and supply-chain network risks and stress-test new branches or product lines before committing expansion capital.',
    bullets: [
      '5-category risk scoring (Credit, Inflation, Market)',
      'Supply-chain & B2B network risk contagion analysis',
      'Clear PROCEED / MODIFY / DELAY expansion verdicts',
    ],
    cta: { label: 'Plan Business Growth', to: '/plan/growth' },
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const activeStage = LIFECYCLE_STAGES[activeStageIdx];

  // If navigated with ?action=new, direct directly to startup plan form
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'new') {
      navigate('/plan/startup');
    }
  }, [location.search, navigate]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', width: '100%', maxWidth: '100%' }}>
      
      {/* HERO SECTION / ACTION CARD */}
      <div className="dashboard-hero-cyber">
        <div 
          style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            flexWrap: 'wrap', 
            gap: '2.5rem', 
            position: 'relative', 
            zIndex: 2 
          }}
        >
          {/* Left Content */}
          <div style={{ flex: '1 1 540px', maxWidth: '820px' }}>
            <div 
              style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '0.45rem', 
                background: 'rgba(59, 130, 246, 0.15)', 
                border: '1px solid rgba(59, 130, 246, 0.35)', 
                padding: '0.35rem 0.9rem', 
                borderRadius: '24px', 
                fontSize: '0.78rem', 
                color: '#60a5fa', 
                fontWeight: 700, 
                marginBottom: '1rem',
                boxShadow: '0 0 16px rgba(59, 130, 246, 0.2)'
              }}
            >
              <Sparkles size={14} style={{ color: '#38bdf8' }} /> 
              <span>Built for accessible, collaborative, and AI-assisted business planning</span>
            </div>
            
            <h1 
              style={{ 
                fontSize: '2.25rem', 
                fontWeight: 800, 
                color: 'var(--text-primary)', 
                lineHeight: 1.22, 
                letterSpacing: '-0.5px', 
                margin: '0 0 0.85rem 0' 
              }}
            >
              Get your professional Business Plan ready in minutes
            </h1>
            
            <p 
              style={{ 
                color: '#94a3b8', 
                fontSize: '0.96rem', 
                lineHeight: 1.6, 
                margin: '0 0 1.6rem 0' 
              }}
            >
              AI-powered writing, financial forecasts, and feasibility analysis — everything you need to take your plan from idea to investor-ready.
            </p>

            {/* The 2 Primary Action Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <button 
                id="start-new-analysis-btn"
                onClick={() => navigate('/plan/startup')}
                className="btn-cyber-primary"
              >
                <Rocket size={18} strokeWidth={2.2} />
                <span>New Startup Plan</span>
              </button>
              <button 
                id="start-growth-plan-btn"
                onClick={() => navigate('/plan/growth')}
                className="btn-cyber-primary"
                style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)' }}
              >
                <TrendingUp size={18} strokeWidth={2.2} />
                <span>Existing Business Growth</span>
              </button>
            </div>

            {/* Trust / Capability Highlights */}
            <div className="hero-trust-bar">
              <div className="hero-trust-item">
                <Zap size={14} style={{ color: '#38bdf8' }} />
                <span><span className="highlight">3-Min</span> Instant Intake</span>
              </div>
              <div className="hero-trust-item">
                <Target size={14} style={{ color: '#34d399' }} />
                <span><span className="highlight">90%+</span> Feasibility Accuracy</span>
              </div>
            </div>
          </div>

          {/* Right 3D Visual Showcase Container */}
          <div className="hero-visual-wrapper">
            {/* Ambient Background Glow Aura */}
            <div 
              style={{
                position: 'absolute',
                width: '380px',
                height: '280px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(56, 189, 248, 0.35) 0%, rgba(168, 85, 247, 0.22) 50%, transparent 75%)',
                filter: 'blur(35px)',
                zIndex: 0,
              }}
            />

            {/* 3D Visual Card */}
            <div className="hero-visual-card">
              <img 
                src={heroPlatformImg} 
                alt="SME360 AI Business Intelligence" 
              />
              <div className="hero-visual-overlay" />

              {/* Floating Glass Badge: Top Left */}
              <div className="hero-badge-float hero-badge-top-left">
                <div 
                  style={{ 
                    width: '8px', 
                    height: '8px', 
                    borderRadius: '50%', 
                    background: '#34d399',
                    boxShadow: '0 0 8px #34d399'
                  }} 
                />
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#f8fafc' }}>
                  AI Feasibility Score
                </span>
                <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#34d399', marginLeft: '0.15rem' }}>
                  94.2%
                </span>
              </div>

              {/* Floating Glass Badge: Bottom Right */}
              <div className="hero-badge-float hero-badge-bottom-right">
                <TrendingUp size={14} style={{ color: '#38bdf8' }} />
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Run-Rate:</span>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#38bdf8' }}>
                  LKR 1.2M/mo
                </span>
              </div>
            </div>

            {/* Corner Sparkle Accents */}
            <div 
              style={{
                position: 'absolute',
                top: '-8px',
                left: '-8px',
                zIndex: 4,
                color: '#38bdf8',
                filter: 'drop-shadow(0 0 8px rgba(56, 189, 248, 0.8))'
              }}
            >
              <Sparkles size={20} />
            </div>
            <div 
              style={{
                position: 'absolute',
                bottom: '-6px',
                right: '-6px',
                zIndex: 4,
                color: '#c084fc',
                filter: 'drop-shadow(0 0 8px rgba(192, 132, 252, 0.8))'
              }}
            >
              <Sparkles size={16} />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 360° INTEGRATED LIFECYCLE DIAGRAM SECTION                                 */}
      {/* ========================================================================= */}
      <section className="lifecycle-ecosystem-section" aria-label="Business Lifecycle Flow">
        <div className="lifecycle-section-header-row">
          <div className="lifecycle-section-header">
            <div className="lifecycle-pill-badge">
              <Sparkles size={13} />
              <span>Complete 360° SME Decision Support</span>
            </div>
            <h2 className="lifecycle-heading">
              One Unified Platform for Your Entire Business Lifecycle
            </h2>
            <p className="lifecycle-subheading">
              Follow your business journey step by step — click any stage in the lifecycle diagram to explore how each engine supports your SME.
            </p>
          </div>

          <div className="lifecycle-cycle-hint-pill">
            <RefreshCw size={13} />
            <span>Continuous 4-Stage Growth Cycle</span>
          </div>
        </div>

        {/* Interactive Connected Lifecycle Diagram Canvas */}
        <div className={`lifecycle-diagram-shell theme-${activeStage.theme}`}>
          {/* Flow Diagram Nodes Row */}
          <div className="lifecycle-flow-track" role="tablist" aria-label="SME Business Lifecycle Stages">
            {/* Continuous Background Spine Line (Desktop) */}
            <div className="lifecycle-spine-track" aria-hidden="true">
              <div
                className="lifecycle-spine-progress"
                style={{ width: `${(activeStageIdx / (LIFECYCLE_STAGES.length - 1)) * 100}%` }}
              />
            </div>

            {LIFECYCLE_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isActive = idx === activeStageIdx;
              const isPast = idx < activeStageIdx;

              return (
                <React.Fragment key={stage.id}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`lifecycle-panel-${stage.id}`}
                    onClick={() => setActiveStageIdx(idx)}
                    className={`lifecycle-node-btn theme-${stage.theme} ${isActive ? 'is-active' : ''} ${isPast ? 'is-completed' : ''}`}
                  >
                    {/* Circular Hub Node */}
                    <div className="lifecycle-node-hub-wrap">
                      <span className="lifecycle-node-num">{stage.num}</span>
                      <div className="lifecycle-node-circle">
                        <Icon size={24} strokeWidth={2} />
                      </div>
                    </div>

                    {/* Node Labels */}
                    <div className="lifecycle-node-meta">
                      <span className={`lifecycle-stage-tag stage-${idx + 1}`}>
                        {stage.phase}
                      </span>
                      <span className="lifecycle-node-title">{stage.title}</span>
                      <span className="lifecycle-node-sub">{stage.shortTag}</span>
                    </div>
                  </button>

                  {/* Directional Flow Connector Between Stages */}
                  {idx < LIFECYCLE_STAGES.length - 1 && (
                    <div
                      className={`lifecycle-flow-arrow ${idx < activeStageIdx ? 'is-lit' : ''}`}
                      aria-hidden="true"
                    >
                      <ChevronRight size={18} />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Continuous Feedback Loop Arc Caption */}
          <div className="lifecycle-loop-indicator" aria-hidden="true">
            <div className="lifecycle-loop-line" />
            <span className="lifecycle-loop-pill">
              <RefreshCw size={11} />
              <span>Continuous Loop: Scale &amp; Reinvest Back Into New Plans</span>
            </span>
            <div className="lifecycle-loop-line" />
          </div>

          {/* Connected Active Stage Detail Panel */}
          <div
            id={`lifecycle-panel-${activeStage.id}`}
            role="tabpanel"
            className={`lifecycle-spotlight-panel theme-${activeStage.theme}`}
          >
            <div className="lifecycle-spotlight-main">
              <div className="lifecycle-spotlight-intro">
                <div className="lifecycle-spotlight-eyebrow">
                  <span className={`lifecycle-footer-dot dot-${activeStage.theme}`} />
                  <span>
                    Stage {activeStage.num} of 04 • {activeStage.phase} ({activeStage.shortTag})
                  </span>
                </div>
                <h3 className="lifecycle-spotlight-title">{activeStage.title}</h3>
                <p className="lifecycle-spotlight-desc">{activeStage.description}</p>
              </div>

              <div className="lifecycle-spotlight-bullets">
                {activeStage.bullets.map((item, bIdx) => (
                  <div key={bIdx} className="lifecycle-spotlight-bullet-item">
                    <CheckCircle2 size={16} className={`bullet-${activeStage.theme}`} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Stepper Controls & Contextual Action */}
            <div className="lifecycle-spotlight-footer">
              <div className="lifecycle-step-controls">
                <button
                  type="button"
                  onClick={() => setActiveStageIdx((prev) => (prev - 1 + LIFECYCLE_STAGES.length) % LIFECYCLE_STAGES.length)}
                  className="lifecycle-nav-btn"
                  aria-label="Previous lifecycle stage"
                >
                  <ArrowLeft size={14} />
                  <span>Previous</span>
                </button>

                <div className="lifecycle-dots-nav" aria-label="Stage indicators">
                  {LIFECYCLE_STAGES.map((st, dotIdx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setActiveStageIdx(dotIdx)}
                      className={`lifecycle-dot-btn theme-${st.theme} ${dotIdx === activeStageIdx ? 'is-active' : ''}`}
                      aria-label={`Jump to ${st.title}`}
                      title={`${st.num}. ${st.title}`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveStageIdx((prev) => (prev + 1) % LIFECYCLE_STAGES.length)}
                  className="lifecycle-nav-btn"
                  aria-label="Next lifecycle stage"
                >
                  <span>Next Stage</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {activeStage.cta && (
                <button
                  type="button"
                  onClick={() => navigate(activeStage.cta.to)}
                  className={`lifecycle-cta-btn theme-${activeStage.theme}`}
                >
                  <span>{activeStage.cta.label}</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURE / SERVICE CARDS - 3-COLUMNS GRID */}
      <div className="cyber-cards-grid">
        
        {/* Card 1: Feasibility & Viability Analysis */}
        <div 
          className="cyber-feature-card"
          onClick={() => navigate('/plan/startup')}
        >
          <div>
            {/* Image Banner Header */}
            <div className="cyber-card-img-wrap">
              <img src={cardFeasibilityImg} alt="Feasibility & Viability Analysis" />
              <div className="cyber-card-img-overlay" />
              <div className="cyber-card-img-badge">
                <ShieldCheck size={13} style={{ color: '#38bdf8' }} />
                <span>92% Viable</span>
              </div>
            </div>

            {/* Icon & Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
              <div 
                style={{ 
                  width: '36px', 
                  height: '36px', 
                  borderRadius: '10px', 
                  background: 'rgba(6, 182, 212, 0.15)', 
                  border: '1px solid rgba(6, 182, 212, 0.35)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  color: '#22d3ee',
                  boxShadow: '0 0 12px rgba(6, 182, 212, 0.25)',
                  flexShrink: 0
                }}
              >
                <ShieldCheck size={20} />
              </div>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.2px' }}>
                Feasibility & Viability Analysis
              </h3>
            </div>

            <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.55, margin: 0 }}>
              Evaluate business viability, operational risk, and market demand benchmarked against local industry dynamics.
            </p>

            <div className="cyber-card-tag-group">
              <span className="cyber-tag-pill">Risk Radar</span>
              <span className="cyber-tag-pill">CBSL Benchmarked</span>
              <span className="cyber-tag-pill">Viability Index</span>
            </div>
          </div>

          {/* Bottom Action Link */}
          <div>
            <span className="cyber-learn-more-link">
              <span>Start Feasibility Assessment</span>
              <ArrowRight size={14} />
            </span>
          </div>
        </div>

        {/* Card 2: Financial Forecasts & Insights */}
        <div 
          className="cyber-feature-card"
          onClick={() => navigate('/plan/startup')}
        >
          <div>
            {/* Image Banner Header */}
            <div className="cyber-card-img-wrap" style={{ borderColor: 'rgba(168, 85, 247, 0.25)' }}>
              <img src={cardFinancialImg} alt="Financial Forecasts & Insights" />
              <div className="cyber-card-img-overlay" />
              <div className="cyber-card-img-badge" style={{ borderColor: 'rgba(168, 85, 247, 0.45)', color: '#c084fc' }}>
                <TrendingUp size={13} style={{ color: '#c084fc' }} />
                <span>Cashflow Model</span>
              </div>
            </div>

            {/* Icon & Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
              <div 
                style={{ 
                  width: '36px', 
                  height: '36px', 
                  borderRadius: '10px', 
                  background: 'rgba(168, 85, 247, 0.15)', 
                  border: '1px solid rgba(168, 85, 247, 0.35)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  color: '#c084fc',
                  boxShadow: '0 0 12px rgba(168, 85, 247, 0.25)',
                  flexShrink: 0
                }}
              >
                <Lightbulb size={20} />
              </div>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.2px' }}>
                Financial Forecasts & Insights
              </h3>
            </div>

            <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.55, margin: 0 }}>
              Transparent financial modeling highlighting your key cost drivers, capital needs, and revenue potential.
            </p>

            <div className="cyber-card-tag-group">
              <span className="cyber-tag-pill" style={{ color: '#d8b4fe', borderColor: 'rgba(168, 85, 247, 0.3)', background: 'rgba(168, 85, 247, 0.1)' }}>Cashflow Simulation</span>
              <span className="cyber-tag-pill" style={{ color: '#d8b4fe', borderColor: 'rgba(168, 85, 247, 0.3)', background: 'rgba(168, 85, 247, 0.1)' }}>Break-Even Run-Rate</span>
              <span className="cyber-tag-pill" style={{ color: '#d8b4fe', borderColor: 'rgba(168, 85, 247, 0.3)', background: 'rgba(168, 85, 247, 0.1)' }}>Capex & Opex</span>
            </div>
          </div>

          {/* Bottom Action Link */}
          <div>
            <span className="cyber-learn-more-link" style={{ color: '#c084fc' }}>
              <span>Explore Financial Projections</span>
              <ArrowRight size={14} />
            </span>
          </div>
        </div>

        {/* Card 3: Investor-Ready Business Plan */}
        <div 
          className="cyber-feature-card"
          onClick={() => navigate('/plan/startup')}
        >
          <div>
            {/* Image Banner Header */}
            <div className="cyber-card-img-wrap" style={{ borderColor: 'rgba(45, 212, 191, 0.25)' }}>
              <img src={cardBusinessPlanImg} alt="Investor-Ready Business Plan" />
              <div className="cyber-card-img-overlay" />
              <div className="cyber-card-img-badge" style={{ borderColor: 'rgba(45, 212, 191, 0.45)', color: '#2dd4bf' }}>
                <FileText size={13} style={{ color: '#2dd4bf' }} />
                <span>Executive Dossier</span>
              </div>
            </div>

            {/* Icon & Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
              <div 
                style={{ 
                  width: '36px', 
                  height: '36px', 
                  borderRadius: '10px', 
                  background: 'rgba(45, 212, 191, 0.15)', 
                  border: '1px solid rgba(45, 212, 191, 0.35)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  color: '#2dd4bf',
                  boxShadow: '0 0 12px rgba(45, 212, 191, 0.25)',
                  flexShrink: 0
                }}
              >
                <FileText size={20} />
              </div>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.2px' }}>
                Investor-Ready Business Plan
              </h3>
            </div>

            <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.55, margin: 0 }}>
              Complete structured plan with executive summary, market analysis, operations roadmap, and strategic recommendations.
            </p>

            <div className="cyber-card-tag-group">
              <span className="cyber-tag-pill" style={{ color: '#5eead4', borderColor: 'rgba(45, 212, 191, 0.3)', background: 'rgba(45, 212, 191, 0.1)' }}>Executive Summary</span>
              <span className="cyber-tag-pill" style={{ color: '#5eead4', borderColor: 'rgba(45, 212, 191, 0.3)', background: 'rgba(45, 212, 191, 0.1)' }}>Growth Strategy</span>
              <span className="cyber-tag-pill" style={{ color: '#5eead4', borderColor: 'rgba(45, 212, 191, 0.3)', background: 'rgba(45, 212, 191, 0.1)' }}>Bank & Investor PDF</span>
            </div>
          </div>

          {/* Bottom Action Link */}
          <div>
            <span className="cyber-learn-more-link" style={{ color: '#2dd4bf' }}>
              <span>Generate Business Plan</span>
              <ArrowRight size={14} />
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
