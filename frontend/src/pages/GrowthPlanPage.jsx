import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  TrendingUp,
  FileText,
  Sparkles
} from 'lucide-react';
import ExistingBusinessGrowthForm from '../components/ExistingBusinessGrowthForm';
import AiIntakeAssistant from '../components/AiIntakeAssistant';
import { analyzeBusiness } from '../services/api';
import { useToast } from '../components/common/Toast';

export default function GrowthPlanPage({ onAnalysisComplete }) {
  const navigate = useNavigate();
  const toast = useToast();

  const [intakeMode, setIntakeMode] = useState('ai'); // 'ai' | 'manual'
  const [extractedData, setExtractedData] = useState(null);
  const [aiFilledKeys, setAiFilledKeys] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const profileResult = await analyzeBusiness(formData);
      const recordId = profileResult?.metadata?.record_id || profileResult?.id;

      if (onAnalysisComplete) {
        onAnalysisComplete(profileResult);
      }

      toast.success('Business growth feasibility analysis completed successfully!');

      if (recordId) {
        navigate(`/businesses/${recordId}/feasibility`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Growth plan analysis error:', err);
      const msg = typeof err === 'string' ? err : (err?.message || 'Unknown error occurred');
      toast.error(`Analysis failed: ${msg}`);
      alert(`Error running AI Business Analysis: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

    const handleBack = useCallback(() => {
      navigate('/dashboard');
    }, [navigate]);

    const mergeNonEmptyFields = (prev, incoming) => {
      const next = { ...(prev || {}) };
      if (!incoming || typeof incoming !== 'object') return next;
      Object.entries(incoming).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
          next[k] = v;
        }
      });
      return next;
    };

      const handleExtractedChange = useCallback((data, filledKeys) => {
        if (data && typeof data === 'object') {
          setExtractedData((prev) => mergeNonEmptyFields(prev, data));
        }
        if (filledKeys) {
          setAiFilledKeys(new Set(filledKeys));
        }
      }, []);

      const handleSwitchToManual = useCallback((data, filledKeys) => {
        if (data && typeof data === 'object') {
          setExtractedData((prev) => mergeNonEmptyFields(prev, data));
        }
        if (filledKeys) {
          setAiFilledKeys(new Set(filledKeys));
        }
        setIntakeMode('manual');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const handleFormChange = useCallback((updated) => {
      if (updated && typeof updated === 'object') {
        setExtractedData(updated);
      }
    }, []);

    return (
      <div className="plan-page-container">
        {/* Top Header Mode Switcher Bar */}
        <div className="plan-mode-switcher-bar">
          <div className="plan-mode-switcher-left">
            <button
              type="button"
              onClick={handleBack}
              className="fullscreen-back-btn"
              title="Return to Dashboard"
            >
              <ArrowLeft size={14} />
              <span>Dashboard</span>
            </button>

            <span className="plan-mode-page-title">
              <TrendingUp size={16} style={{ color: '#c084fc' }} />
              <span>Existing Business Growth Plan</span>
            </span>
          </div>

          {/* Mode Selector Tabs: AI Assistant (Step 1) -> Manual Form (Step 2) */}
          <div className="plan-mode-toggle-group">
            <button
              type="button"
              className={`plan-mode-toggle-btn ${intakeMode === 'ai' ? 'active' : ''}`}
              onClick={() => setIntakeMode('ai')}
            >
              <Sparkles size={14} />
              <span>Use AI Assistant</span>
              <span className="plan-mode-chip">Guided</span>
            </button>
            <button
              type="button"
              className={`plan-mode-toggle-btn ${intakeMode === 'manual' ? 'active' : ''}`}
              onClick={() => setIntakeMode('manual')}
            >
              <FileText size={14} />
              <span>Fill Form Manually</span>
            </button>
          </div>
        </div>

          {/* Mode Body View: Keep AI Conversation mounted so context is preserved */ }
          < div
        className="plan-ai-assistant-wrapper"
        style={{ display: intakeMode === 'ai' ? 'block' : 'none' }}
      >
        <AiIntakeAssistant
          initialStage="Existing"
          initialGoal="Personalized Strategic Growth & Expansion"
          onCompleteIntake={handleSubmit}
          onSwitchToManual={handleSwitchToManual}
          onExtractedChange={handleExtractedChange}
          onBack={handleBack}
          loading={loading}
        />
      </div>

      {
      intakeMode === 'manual' && (
        <ExistingBusinessGrowthForm
          onSubmit={handleSubmit}
          onBack={handleBack}
          onClose={handleBack}
          onSwitchToAi={() => setIntakeMode('ai')}
          onFormChange={handleFormChange}
          initialValues={extractedData}
          aiFilledKeys={aiFilledKeys}
          loading={loading}
        />
      )
    }
    </div >
  );
}
