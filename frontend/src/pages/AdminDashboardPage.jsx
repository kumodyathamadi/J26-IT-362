import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Activity,
  FileCheck2,
  Users,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  ExternalLink,
  Trash2,
  RotateCcw,
  Wrench,
  Lock,
  LogIn,
  Database,
  Cpu,
  History
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import {
  fetchAdminOverview,
  fetchAdminPlans,
  reviewAdminPlan,
  regenerateAdminPlan,
  deleteAdminPlan,
  restoreAdminPlan,
  fetchAdminUsers,
  fetchAdminAuditLogs
} from '../services/api';
import { formatCurrency } from '../utils/formatters';

export default function AdminDashboardPage() {
  const { isAuthenticated, isAdmin, authLoading, user } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('plans'); // 'plans' | 'diagnostics' | 'users'
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [plans, setPlans] = useState([]);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const [busyPlanId, setBusyPlanId] = useState(null);
  const [noteEditorPlanId, setNoteEditorPlanId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');

  const loadAllAdminData = useCallback(async () => {
    if (!isAuthenticated || !isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [ov, pl, us, logs] = await Promise.all([
        fetchAdminOverview(),
        fetchAdminPlans({ search: searchQuery, review_status: statusFilter, include_deleted: includeDeleted }),
        fetchAdminUsers(),
        fetchAdminAuditLogs(100),
      ]);
      setOverview(ov);
      setPlans(pl?.items || []);
      setUsers(us?.items || []);
      setAuditLogs(logs?.items || []);
    } catch (err) {
      console.error('Admin load error:', err);
      if (toast?.error) {
        toast.error(err?.response?.data?.detail || err?.message || 'Failed to load admin console data.');
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isAdmin, searchQuery, statusFilter, includeDeleted, toast]);

  useEffect(() => {
    if (!authLoading) {
      loadAllAdminData();
    }
  }, [authLoading, loadAllAdminData]);

  const handleReviewPlan = async (planId, nextStatus, notesText = '') => {
    setBusyPlanId(planId);
    try {
      const updated = await reviewAdminPlan(planId, {
        review_status: nextStatus,
        review_notes: notesText,
      });
      setPlans((prev) => prev.map((p) => (p.id === planId ? updated : p)));
      setNoteEditorPlanId(null);
      setNoteDraft('');
      const ov = await fetchAdminOverview();
      setOverview(ov);
      if (toast?.success) {
        toast.success(`Plan marked as "${nextStatus.replace('_', ' ')}".`);
      }
    } catch (err) {
      if (toast?.error) toast.error(err?.response?.data?.detail || 'Failed to update plan review.');
    } finally {
      setBusyPlanId(null);
    }
  };

  const handleRegeneratePlan = async (planId) => {
    setBusyPlanId(planId);
    try {
      const updated = await regenerateAdminPlan(planId);
      setPlans((prev) => prev.map((p) => (p.id === planId ? updated : p)));
      const ov = await fetchAdminOverview();
      setOverview(ov);
      if (toast?.success) toast.success('Business plan successfully regenerated & repaired.');
    } catch (err) {
      if (toast?.error) toast.error(err?.response?.data?.detail || 'Failed to regenerate plan.');
    } finally {
      setBusyPlanId(null);
    }
  };

  const handleDeleteRestore = async (plan) => {
    setBusyPlanId(plan.id);
    try {
      if (plan.is_deleted) {
        await restoreAdminPlan(plan.id);
        if (toast?.success) toast.success('Business plan record restored.');
      } else {
        await deleteAdminPlan(plan.id);
        if (toast?.success) toast.success('Business plan record moved to trash.');
      }
      await loadAllAdminData();
    } catch (err) {
      if (toast?.error) toast.error(err?.response?.data?.detail || 'Operation failed.');
    } finally {
      setBusyPlanId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="admin-page-container">
        <div className="admin-access-card">Verifying administrator session...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="admin-page-container">
        <div className="admin-access-card">
          <div className="admin-access-icon">
            <Lock size={26} />
          </div>
          <h2>Administrator Sign In Required</h2>
          <p>
            Please sign in with your administrator credentials (<code>admin@rp.com</code>) to manage the system, diagnose issues, and review generated business plans.
          </p>
          <div className="admin-access-actions">
            <Link to="/login?redirect=/admin" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <LogIn size={16} />
              <span>Sign In as Admin</span>
            </Link>
            <Link to="/dashboard" className="btn btn-secondary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="admin-page-container">
        <div className="admin-access-card">
          <div className="admin-access-icon warn">
            <AlertTriangle size={26} />
          </div>
          <h2>Administrator Privileges Required</h2>
          <p>
            Signed in as <strong>{user?.email}</strong> (`user`). Only an administrator account can access system management and plan quality controls.
          </p>
          <div className="admin-access-actions">
            <Link to="/dashboard" className="btn btn-primary">
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sys = overview?.system_health || {};
  const counts = overview?.counts || {};
  const attentionPlans = plans.filter(
    (p) => !p.plan_health?.is_healthy || p.review_status === 'needs_revision'
  );

  return (
    <div className="admin-page-container">
      {/* Admin Top Header */}
      <div className="admin-hero-bar">
        <div>
          <div className="admin-eyebrow">
            <ShieldCheck size={14} />
            <span>SYSTEM ADMINISTRATION &amp; PLAN QUALITY GOVERNANCE</span>
          </div>
          <h1 className="admin-title">SME360 AI Administrator Console</h1>
          <p className="admin-subtitle">
            Monitor ML &amp; report services, repair broken analyses, and verify that generated business plans are suitable for users.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAllAdminData}
          disabled={loading}
          className="btn btn-secondary admin-refresh-btn"
        >
          <RefreshCw size={15} className={loading ? 'spin' : ''} />
          <span>Refresh Diagnostics</span>
        </button>
      </div>

      {/* KPI & System Summary Cards */}
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>System Status</span>
            <Activity size={16} style={{ color: sys.overall_status === 'healthy' ? '#34d399' : '#fbbf24' }} />
          </div>
          <div className="admin-kpi-value" style={{ color: sys.overall_status === 'healthy' ? '#34d399' : '#fbbf24' }}>
            {sys.overall_status === 'healthy' ? 'Healthy' : 'Degraded'}
          </div>
          <div className="admin-kpi-sub">
            RF Model: {sys.random_forest_loaded ? 'Loaded' : 'Missing'} • DB: Connected
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>Generated Plans</span>
            <FileCheck2 size={16} style={{ color: '#60a5fa' }} />
          </div>
          <div className="admin-kpi-value">{counts.active_plans ?? plans.length}</div>
          <div className="admin-kpi-sub">
            {counts.approved_plans ?? 0} approved • {counts.pending_plans ?? 0} pending review
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>Issues / Needs Review</span>
            <AlertTriangle size={16} style={{ color: (counts.needs_revision_plans || 0) + (counts.incomplete_plans || 0) > 0 ? '#fbbf24' : '#34d399' }} />
          </div>
          <div className="admin-kpi-value">{(counts.needs_revision_plans ?? 0) + (counts.incomplete_plans ?? 0)}</div>
          <div className="admin-kpi-sub">
            {counts.incomplete_plans ?? 0} incomplete • {counts.needs_revision_plans ?? 0} flagged
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>Registered Accounts</span>
            <Users size={16} style={{ color: '#c084fc' }} />
          </div>
          <div className="admin-kpi-value">{counts.total_users ?? users.length}</div>
          <div className="admin-kpi-sub">
            {counts.admin_users ?? 1} admin • {counts.audit_logs ?? auditLogs.length} audit events
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="admin-tabs-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'plans'}
          onClick={() => setActiveTab('plans')}
          className={`admin-tab-btn ${activeTab === 'plans' ? 'active' : ''}`}
        >
          <FileCheck2 size={15} />
          <span>Business Plan Suitability ({plans.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'diagnostics'}
          onClick={() => setActiveTab('diagnostics')}
          className={`admin-tab-btn ${activeTab === 'diagnostics' ? 'active' : ''}`}
        >
          <Wrench size={15} />
          <span>System Diagnostics &amp; Repairs ({attentionPlans.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'users'}
          onClick={() => setActiveTab('users')}
          className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
        >
          <Users size={15} />
          <span>Users &amp; Audit Logs</span>
        </button>
      </div>

      {/* TAB 1: Business Plan Suitability Review */}
      {activeTab === 'plans' && (
        <div className="admin-panel-card">
          <div className="admin-filters-row">
            <div className="admin-search-wrap">
              <Search size={15} className="admin-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search business name, category, or district..."
                className="admin-search-input"
              />
            </div>

            <div className="admin-filter-controls">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="admin-select"
                aria-label="Filter by suitability status"
              >
                <option value="all">All Review Statuses</option>
                <option value="pending">Pending Review</option>
                <option value="approved">Approved / Suitable</option>
                <option value="needs_revision">Needs Revision</option>
              </select>

              <label className="admin-checkbox-label">
                <input
                  type="checkbox"
                  checked={includeDeleted}
                  onChange={(e) => setIncludeDeleted(e.target.checked)}
                />
                <span>Include deleted</span>
              </label>
            </div>
          </div>

          <div className="admin-plans-list">
            {plans.length === 0 ? (
              <div className="admin-empty-state">No business plan records match your current filter.</div>
            ) : (
              plans.map((plan) => {
                const isBusy = busyPlanId === plan.id;
                const isEditingNote = noteEditorPlanId === plan.id;
                const health = plan.plan_health || {};

                return (
                  <div key={plan.id} className={`admin-plan-row ${plan.is_deleted ? 'deleted' : ''}`}>
                    <div className="admin-plan-main">
                      <div className="admin-plan-title-row">
                        <strong className="admin-plan-name">{plan.business_name}</strong>
                        <span className={`admin-status-pill status-${plan.review_status}`}>
                          {plan.review_status === 'approved' && <CheckCircle2 size={12} />}
                          {plan.review_status === 'needs_revision' && <AlertTriangle size={12} />}
                          {plan.review_status === 'pending' && <Clock size={12} />}
                          <span>
                            {plan.review_status === 'approved'
                              ? 'Approved Suitable'
                              : plan.review_status === 'needs_revision'
                              ? 'Needs Revision'
                              : 'Pending Review'}
                          </span>
                        </span>
                        <span className={`admin-health-pill ${health.is_healthy ? 'ok' : 'warn'}`}>
                          Structure: {health.completeness_pct ?? 100}%
                        </span>
                        {plan.is_deleted && <span className="admin-health-pill deleted">Deleted</span>}
                      </div>

                      <div className="admin-plan-meta">
                        <span>{plan.business_category}</span>
                        <span>•</span>
                        <span>{plan.district}</span>
                        <span>•</span>
                        <span>{plan.feasibility_label} ({plan.confidence_percent})</span>
                        <span>•</span>
                        <span>Capital: {formatCurrency(plan.available_capital_lkr)}</span>
                      </div>

                      {plan.review_notes && (
                        <div className="admin-review-note-display">
                          <strong>Admin Note:</strong> {plan.review_notes}
                          {plan.reviewed_by && <span className="admin-note-by"> — {plan.reviewed_by}</span>}
                        </div>
                      )}

                      {!health.is_healthy && health.missing_sections?.length > 0 && (
                        <div className="admin-missing-warning">
                          Missing plan blocks: {health.missing_sections.join(', ')} — try Regenerate Plan to repair.
                        </div>
                      )}

                      {isEditingNote && (
                        <div className="admin-note-editor">
                          <input
                            type="text"
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Add suitability note or revision instructions..."
                            className="admin-note-input"
                          />
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleReviewPlan(plan.id, 'needs_revision', noteDraft)}
                            className="admin-action-btn warn"
                          >
                            Save Revision Flag
                          </button>
                          <button
                            type="button"
                            onClick={() => { setNoteEditorPlanId(null); setNoteDraft(''); }}
                            className="admin-action-btn"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="admin-plan-actions">
                      <Link
                        to={`/businesses/${plan.id}/plan`}
                        className="admin-action-btn"
                        title="Open full business plan page"
                      >
                        <ExternalLink size={14} />
                        <span>Inspect Plan</span>
                      </Link>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReviewPlan(plan.id, 'approved', plan.review_notes || 'Verified suitable for export')}
                        className="admin-action-btn approve"
                        title="Mark business plan as suitable for users"
                      >
                        <CheckCircle2 size={14} />
                        <span>Approve</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setNoteEditorPlanId(isEditingNote ? null : plan.id);
                          setNoteDraft(plan.review_notes || '');
                        }}
                        className="admin-action-btn warn"
                        title="Flag plan for revision or quality check"
                      >
                        <AlertTriangle size={14} />
                        <span>Flag</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRegeneratePlan(plan.id)}
                        className="admin-action-btn"
                        title="Regenerate plan outputs from stored inputs"
                      >
                        <RefreshCw size={14} className={isBusy ? 'spin' : ''} />
                        <span>Regenerate</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeleteRestore(plan)}
                        className={`admin-action-btn ${plan.is_deleted ? '' : 'danger'}`}
                        title={plan.is_deleted ? 'Restore deleted record' : 'Move record to trash'}
                      >
                        {plan.is_deleted ? <RotateCcw size={14} /> : <Trash2 size={14} />}
                        <span>{plan.is_deleted ? 'Restore' : 'Delete'}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: System Diagnostics & Repairs */}
      {activeTab === 'diagnostics' && (
        <div className="admin-diagnostics-grid">
          <div className="admin-panel-card">
            <h2 className="admin-section-heading">
              <Cpu size={17} />
              <span>Core Service &amp; Model Checks</span>
            </h2>
            <div className="admin-checks-list">
              <div className="admin-check-row">
                <div className="admin-check-label">
                  <Database size={16} />
                  <span>Database Connection</span>
                </div>
                <span className={`admin-health-pill ${sys.database_connected ? 'ok' : 'warn'}`}>
                  {sys.database_connected ? 'Connected' : 'Error'}
                </span>
              </div>
              <div className="admin-check-row">
                <div className="admin-check-label">
                  <Cpu size={16} />
                  <span>Random Forest Feasibility Model</span>
                </div>
                <span className={`admin-health-pill ${sys.random_forest_loaded ? 'ok' : 'warn'}`}>
                  {sys.random_forest_loaded ? 'Loaded' : 'Missing'}
                </span>
              </div>
              <div className="admin-check-row">
                <div className="admin-check-label">
                  <Wrench size={16} />
                  <span>Feature Preprocessor Pipeline</span>
                </div>
                <span className={`admin-health-pill ${sys.preprocessor_loaded ? 'ok' : 'warn'}`}>
                  {sys.preprocessor_loaded ? 'Loaded' : 'Missing'}
                </span>
              </div>
              <div className="admin-check-row">
                <div className="admin-check-label">
                  <FileCheck2 size={16} />
                  <span>Feature Metadata Schema</span>
                </div>
                <span className={`admin-health-pill ${sys.feature_metadata_loaded ? 'ok' : 'warn'}`}>
                  {sys.feature_metadata_loaded ? 'Present' : 'Missing'}
                </span>
              </div>
            </div>
          </div>

          <div className="admin-panel-card">
            <h2 className="admin-section-heading">
              <AlertTriangle size={17} />
              <span>Plans Requiring Admin Attention ({attentionPlans.length})</span>
            </h2>
            {attentionPlans.length === 0 ? (
              <div className="admin-empty-state">
                All active business plans are 100% structurally complete and have no revision flags.
              </div>
            ) : (
              <div className="admin-plans-list">
                {attentionPlans.map((plan) => (
                  <div key={plan.id} className="admin-plan-row">
                    <div className="admin-plan-main">
                      <strong className="admin-plan-name">{plan.business_name}</strong>
                      <div className="admin-plan-meta">
                        <span>Completeness: {plan.plan_health?.completeness_pct ?? 0}%</span>
                        <span>•</span>
                        <span>Status: {plan.review_status}</span>
                      </div>
                    </div>
                    <div className="admin-plan-actions">
                      <button
                        type="button"
                        disabled={busyPlanId === plan.id}
                        onClick={() => handleRegeneratePlan(plan.id)}
                        className="admin-action-btn approve"
                      >
                        <RefreshCw size={14} className={busyPlanId === plan.id ? 'spin' : ''} />
                        <span>Repair &amp; Regenerate</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Registered Users & Audit Trail */}
      {activeTab === 'users' && (
        <div className="admin-diagnostics-grid">
          <div className="admin-panel-card">
            <h2 className="admin-section-heading">
              <Users size={17} />
              <span>Registered Accounts ({users.length})</span>
            </h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.full_name || '—'}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`admin-role-tag ${u.role === 'admin' ? 'admin' : 'user'}`}>
                          {u.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-panel-card">
            <h2 className="admin-section-heading">
              <History size={17} />
              <span>System Audit Log ({auditLogs.length})</span>
            </h2>
            <div className="admin-table-wrap" style={{ maxHeight: '420px', overflowY: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Actor</th>
                    <th>Business</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td><code>{log.action}</code></td>
                      <td>{log.user_email || 'guest'}</td>
                      <td>{log.business_name || log.business_category || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
