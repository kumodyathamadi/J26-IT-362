import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';
export const AUTH_TOKEN_STORAGE_KEY = 'sme360_auth_token';
export const AUTH_USER_STORAGE_KEY = 'sme360_auth_user';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 90000,
});

apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (e) {
    // Ignore storage read errors
  }
  return config;
});

function extractApiErrorMessage(error, fallback) {
  const detail = error?.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => `${d.loc?.slice(-1)[0] || 'Field'}: ${d.msg}`).join(', ');
  }
  if (error?.response?.data?.message) return error.response.data.message;
  return error?.message || fallback;
}

async function parseBlobError(error, fallback) {
  const err = new Error(fallback);
  err.status = error?.response?.status || 500;
  err.isAuthError = err.status === 401;

  try {
    const data = error?.response?.data;
    if (data instanceof Blob) {
      const text = await data.text();
      const parsed = JSON.parse(text);
      if (parsed?.detail) err.message = parsed.detail;
    } else if (typeof data?.detail === 'string') {
      err.message = data.detail;
    }
  } catch {
    if (err.isAuthError) {
      err.message = 'Please sign in or sign up to download your business plan report.';
    }
  }
  return err;
}

export const registerUser = async ({ full_name, email, password }) => {
  try {
    const response = await apiClient.post('/auth/register', { full_name, email, password });
    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Registration failed. Please check your details.'));
  }
};

export const loginUser = async ({ email, password }) => {
  try {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Invalid email or password.'));
  }
};

export const fetchCurrentUser = async () => {
  const response = await apiClient.get('/auth/me');
  return response.data;
};

/**
 * Checks API server health and model status
 */
export const checkHealth = async () => {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    console.error('API Health Check Error:', error);
    return { status: 'offline', model_loaded: false, error: error.message };
  }
};

/**
 * Retrieves available Business Stages and Context-Specific Business Goals
 */
export const getStagesAndGoals = async () => {
  try {
    const response = await apiClient.get('/business/intake/stages-and-goals');
    return response.data;
  } catch (error) {
    console.error('Fetch Stages & Goals Error:', error);
    return { stages: [], goals: {} };
  }
};

/**
 * Retrieves Dynamic Context-Aware Field Requirements (Required, Optional, Hidden)
 */
export const getFieldConfiguration = async (stage, goal, category) => {
  try {
    const response = await apiClient.post('/business/intake/config', {
      business_stage: stage,
      business_goal: goal,
      business_category: category
    });
    return response.data;
  } catch (error) {
    console.error('Fetch Field Config Error:', error);
    return { field_config: {} };
  }
};

/**
 * Calls AI Business Intake Assistant NLP Extraction API
 * Parses free text (English, Singlish) and returns mapped context-aware schema fields and states
 */
export const extractIntakeInformation = async (text, stage = '', goal = '') => {
  try {
    const response = await apiClient.post('/business/intake/extract', { 
      text, 
      business_stage: stage, 
      business_goal: goal 
    });
    return response.data;
  } catch (error) {
    console.error('AI Intake Extraction Error:', error);
    const errorMessage = error.response?.data?.detail || error.message || 'Information extraction failed';
    throw new Error(errorMessage);
  }
};

/**
 * Sends a message in the conversational intake flow and receives incremental extractions,
 * conversational reply, and missing field updates.
 */
export const sendIntakeChatMessage = async ({
  message,
  history = [],
  business_stage = 'New',
  business_goal = null,
  current_extracted_fields = null,
}) => {
  try {
    const response = await apiClient.post('/business/intake/chat', {
      message,
      history,
      business_stage,
      business_goal,
      current_extracted_fields,
    });
    return response.data;
  } catch (error) {
    console.error('AI Intake Chat Error:', error);
    const errorMessage = error.response?.data?.detail || error.message || 'Conversational intake failed';
    throw new Error(errorMessage);
  }
};


/**
 * Executes complete Component 1 End-to-End Business Analysis
 * @param {Object} businessInput Raw SME parameters dictionary
 */
export const analyzeBusiness = async (businessInput) => {
  try {
    const response = await apiClient.post('/business/analyze', businessInput);
    return response.data;
  } catch (error) {
    console.error('API Business Analysis Error:', error);
    let errorMessage = 'Analysis failed';
    if (typeof error.response?.data?.detail === 'string') {
      errorMessage = error.response.data.detail;
    } else if (Array.isArray(error.response?.data?.detail)) {
      errorMessage = error.response.data.detail
        .map(d => `${d.loc?.slice(-1)[0] || 'Field'}: ${d.msg}`)
        .join(', ');
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    throw new Error(errorMessage);
  }
};

/**
 * Dedicated What-If Scenario Simulation (Non-Persistent)
 * Evaluates modified parameters through Random Forest inference without creating database records.
 * @param {Object} businessInput Raw SME parameters dictionary
 * @param {string} [baselineRecordId] Optional baseline record ID to compute delta shifts against
 */
export const simulateBusinessScenario = async (businessInput, baselineRecordId = null) => {
  try {
    const url = baselineRecordId 
      ? `/business/simulate?baseline_record_id=${encodeURIComponent(baselineRecordId)}` 
      : '/business/simulate';
    const response = await apiClient.post(url, businessInput);
    return response.data;
  } catch (error) {
    console.error('API Scenario Simulation Error:', error);
    let errorMessage = 'Simulation failed';
    if (typeof error.response?.data?.detail === 'string') {
      errorMessage = error.response.data.detail;
    } else if (Array.isArray(error.response?.data?.detail)) {
      errorMessage = error.response.data.detail
        .map(d => `${d.loc?.slice(-1)[0] || 'Field'}: ${d.msg}`)
        .join(', ');
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    throw new Error(errorMessage);
  }
};

/**
 * Retrieves paginated SME business analysis runs with total counts and numeric attributes
 */
export const fetchAnalysisRecords = async (params = 10) => {
  try {
    const queryParams = typeof params === 'number' ? { limit: params } : params;
    const response = await apiClient.get('/business/records', { params: queryParams });
    return response.data;
  } catch (error) {
    console.error('Fetch Records Error:', error);
    return { total_count: 0, items: [], page: 1, page_size: 10 };
  }
};

/**
 * Retrieves Dashboard aggregate summary metrics (total analyses, feasible rate, avg capital, etc.)
 */
export const fetchDashboardSummary = async () => {
  try {
    const response = await apiClient.get('/business/summary');
    return response.data;
  } catch (error) {
    console.error('Fetch Dashboard Summary Error:', error);
    return null;
  }
};

/**
 * Fetches single full structured profile by record ID
 */
export const fetchAnalysisRecordById = async (recordId) => {
  try {
    const response = await apiClient.get(`/business/record/${recordId}`);
    return response.data;
  } catch (error) {
    console.error(`Fetch Record ${recordId} Error:`, error);
    throw error;
  }
};

/**
 * Triggers PDF Business Plan document generation & download from backend
 */
export const downloadBusinessPlanPdf = async (profile) => {
  try {
    const response = await apiClient.post('/business/plan/generate-pdf', profile, {
      responseType: 'blob',
    });
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const bizName = profile.business_input?.business_name || profile.business_name || profile.business_input?.business_category || 'Business';
    const cleanName = bizName.replace(/[^a-zA-Z0-9_\-]/g, '_');
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `SME360_AI_Business_Plan_${cleanName}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (error) {
    console.error('PDF Business Plan Generation Error:', error);
    throw await parseBlobError(error, 'PDF generation failed');
  }
};

/**
 * Triggers Word (.docx) Business Plan document generation & download from backend
 */
export const downloadBusinessPlanDocx = async (profile) => {
  try {
    const response = await apiClient.post('/business/plan/generate-docx', profile, {
      responseType: 'blob',
    });
    const blob = new Blob([response.data], { 
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
    });
    const bizName = profile.business_input?.business_name || profile.business_name || profile.business_input?.business_category || 'Business';
    const cleanName = bizName.replace(/[^a-zA-Z0-9_\-]/g, '_');
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `SME360_AI_Business_Plan_${cleanName}.docx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (error) {
    console.error('DOCX Business Plan Generation Error:', error);
    throw await parseBlobError(error, 'DOCX generation failed');
  }
};

/**
 * Soft deletes an analysis record
 */
export const deleteAnalysisRecord = async (recordId) => {
  const response = await apiClient.delete(`/business/record/${recordId}`);
  return response.data;
};

/**
 * Restores a soft-deleted analysis record
 */
export const restoreAnalysisRecord = async (recordId) => {
  const response = await apiClient.post(`/business/record/${recordId}/restore`);
  return response.data;
};

/**
 * Retrieves chronological audit trail logs
 */
export const fetchAuditLogs = async (limit = 50) => {
  try {
    const response = await apiClient.get('/business/audit-logs', { params: { limit } });
    return response.data;
  } catch (error) {
    console.error('Fetch Audit Logs Error:', error);
    return [];
  }
};

/**
 * Adopts a strategic recommendation (HITL Decision Override),
 * recalculating the business plan and action roadmap around the chosen strategy.
 */
export const adoptStrategy = async (recordId, strategyId) => {
  const response = await apiClient.patch(`/business/record/${recordId}/strategy`, {
    strategy_id: strategyId
  });
  return response.data;
};

/**
 * Commits a What-If scenario to the official business record,
 * updating baseline parameters, re-executing ML feasibility & TOPSIS,
 * and regenerating the personalized business plan.
 */
export const applyScenarioToBusiness = async (recordId, scenarioParameters) => {
  const response = await apiClient.post(`/business/record/${recordId}/apply-scenario`, scenarioParameters);
  return response.data;
};

/* ========================================================================= */
/* Administrator System & Business Plan Quality Management Endpoints         */
/* ========================================================================= */
export const fetchAdminOverview = async () => {
  const response = await apiClient.get('/admin/overview');
  return response.data;
};

export const fetchAdminPlans = async (params = {}) => {
  const response = await apiClient.get('/admin/plans', { params });
  return response.data;
};

export const reviewAdminPlan = async (recordId, { review_status, review_notes }) => {
  const response = await apiClient.patch(`/admin/plans/${recordId}/review`, {
    review_status,
    review_notes,
  });
  return response.data;
};

export const regenerateAdminPlan = async (recordId) => {
  const response = await apiClient.post(`/admin/plans/${recordId}/regenerate`);
  return response.data;
};

export const deleteAdminPlan = async (recordId) => {
  const response = await apiClient.delete(`/admin/plans/${recordId}`);
  return response.data;
};

export const restoreAdminPlan = async (recordId) => {
  const response = await apiClient.post(`/admin/plans/${recordId}/restore`);
  return response.data;
};

export const fetchAdminUsers = async () => {
  const response = await apiClient.get('/admin/users');
  return response.data;
};

export const fetchAdminAuditLogs = async (limit = 100) => {
  const response = await apiClient.get('/admin/audit-logs', { params: { limit } });
  return response.data;
};



