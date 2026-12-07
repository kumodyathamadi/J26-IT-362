import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Layers,
  Award,
  Sliders,
  FileText,
  PanelLeftClose,
  PanelLeftOpen,
  LayoutDashboard,
  UserCheck
} from 'lucide-react';

export default function WorkspaceTabBar({
  businessId,
  collapsed = false,
  onToggleCollapse = null,
  onOpenProfile = null
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    {
      id: 'analysis',
      path: `/businesses/${businessId}`,
      label: 'Analysis',
      icon: Layers,
      match: (pathname) => {
        const p = pathname.replace(/\/+$/, '');
        const base = `/businesses/${businessId}`;
        return (
          p === base ||
          p === `${base}/analysis` ||
          p === `${base}/overview` ||
          p === `${base}/feasibility` ||
          p === `${base}/insights`
        );
      }
    },
    {
      id: 'strategies',
      path: `/businesses/${businessId}/strategies`,
      label: 'Strategies',
      icon: Award,
      match: (pathname) => {
        return (
          pathname.includes('/strategies') ||
          pathname.includes('/recommendations') ||
          pathname.includes('/options')
        );
      }
    },
    {
      id: 'scenarios',
      path: `/businesses/${businessId}/scenarios`,
      label: 'Scenarios',
      icon: Sliders,
      match: (pathname) => pathname.includes('/scenarios')
    },
    {
      id: 'plan',
      path: `/businesses/${businessId}/plan`,
      label: 'Business Plan',
      icon: FileText,
      match: (pathname) => pathname.includes('/plan')
    }
  ];

  const handleKeyDown = (e, index) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const nextIndex = (index + 1) % tabs.length;
      navigate(tabs[nextIndex].path);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevIndex = (index - 1 + tabs.length) % tabs.length;
      navigate(tabs[prevIndex].path);
    }
  };

  return (
    <nav className="workspace-sidebar-nav" aria-label="Business Analysis Modules">
      <div className="workspace-sidebar-top">
        <div className="workspace-sidebar-header">
          {!collapsed && (
            <span className="workspace-sidebar-heading">Modules</span>
          )}
          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="workspace-sidebar-collapse-btn"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand workspace sidebar' : 'Collapse workspace sidebar'}
            >
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
          )}
        </div>

        <div className="workspace-sidebar-list" role="tablist" aria-orientation="vertical">
          {tabs.map((tab, idx) => {
            const isActive = tab.match(location.pathname);
            const IconComponent = tab.icon;

            return (
              <Link
                key={tab.id}
                to={tab.path}
                role="tab"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                title={collapsed ? tab.label : undefined}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`workspace-nav-link ${isActive ? 'active' : ''}`}
              >
                {IconComponent && (
                  <IconComponent
                    size={17}
                    className="workspace-nav-icon"
                    aria-hidden="true"
                  />
                )}

                {!collapsed && (
                  <span className="workspace-nav-title">{tab.label}</span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="workspace-sidebar-footer">
        {!collapsed && (
          <div className="workspace-sidebar-section-label">Quick Links</div>
        )}

        {onOpenProfile && (
          <button
            type="button"
            onClick={onOpenProfile}
            className="workspace-nav-link workspace-nav-action-btn"
            title={collapsed ? 'Business Profile' : undefined}
          >
            <UserCheck size={17} className="workspace-nav-icon" aria-hidden="true" />
            {!collapsed && (
              <span className="workspace-nav-title">Business Profile</span>
            )}
          </button>
        )}

        <Link
          to="/dashboard"
          className="workspace-nav-link workspace-nav-action-btn"
          title={collapsed ? 'Back to Dashboard' : undefined}
        >
          <LayoutDashboard size={17} className="workspace-nav-icon" aria-hidden="true" />
          {!collapsed && (
            <span className="workspace-nav-title">Dashboard</span>
          )}
        </Link>
      </div>
    </nav>
  );
}
