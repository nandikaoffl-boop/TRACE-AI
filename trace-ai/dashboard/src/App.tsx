
import { useState } from 'react';
import './App.css';

const navigation = [
  { icon: '▦', name: 'Overview' },
  { icon: '◈', name: 'Trust Passports' },
  { icon: '⌁', name: 'Code Drift' },
  { icon: '◷', name: 'AI Code Replay' },
  { icon: '▤', name: 'Analytics' },
];

const activities = [
  { name: 'calculate_discount()', event: 'Code drift detected', time: 'Just now', status: 'Needs review' },
  { name: 'calculate_total()', event: 'Verification completed', time: '2 hours ago', status: 'Verified' },
  { name: 'calculate_discount()', event: 'Trust Passport created', time: '3 hours ago', status: 'Captured' },
];

function App() {
  const [activePage, setActivePage] = useState('Overview');

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">T</div>
          <div>
            <h2>TRACE-AI</h2>
            <span>CODE INTELLIGENCE</span>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? 'active' : ''}`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot"></span>
            System operational
          </div>
          <div className="profile">
            <div className="avatar">TA</div>
            <div>
              <strong>TRACE-AI User</strong>
              <span>Developer workspace</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <strong>{activePage}</strong>
          </div>
          <div className="topbar-right">
            <span className="live-indicator">
              <span className="status-dot"></span>
              Live workspace
            </span>
            <div className="avatar">TA</div>
          </div>
        </header>

        <section className="dashboard-content">
          <div className="welcome-section">
            <div>
              <div className="eyebrow">AI CODE LIFECYCLE INTELLIGENCE</div>
              <h1>{activePage === 'Overview' ? 'Welcome to TRACE-AI' : activePage}</h1>
              <p>
                Monitor, verify and understand the lifecycle of your AI-generated code.
              </p>
            </div>
            <div className="date-label">PROJECT OVERVIEW · DEMO DATA</div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total Trust Passports</span>
                <span className="stat-icon purple">◈</span>
              </div>
              <h2>2</h2>
              <p>Code sections captured</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Verified Code</span>
                <span className="stat-icon green">✓</span>
              </div>
              <h2>1</h2>
              <p>Successfully verified</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Drift Alerts</span>
                <span className="stat-icon orange">⌁</span>
              </div>
              <h2>1</h2>
              <p>Changes requiring review</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Replay Events</span>
                <span className="stat-icon blue">◷</span>
              </div>
              <h2>4</h2>
              <p>Lifecycle events recorded</p>
            </div>
          </div>

          <div className="content-grid">
            <section className="panel trust-panel">
              <div className="panel-heading">
                <div>
                  <h3>Code Trust Overview</h3>
                  <p>Current verification distribution</p>
                </div>
                <span className="panel-menu">•••</span>
              </div>

              <div className="trust-visual">
                <div className="trust-circle">
                  <div>
                    <strong>50%</strong>
                    <span>Verified</span>
                  </div>
                </div>
                <div className="legend">
                  <div><span className="legend-dot green-bg"></span> Verified <strong>1</strong></div>
                  <div><span className="legend-dot orange-bg"></span> Needs review <strong>1</strong></div>
                  <div><span className="legend-dot grey-bg"></span> Not verified <strong>0</strong></div>
                </div>
              </div>
            </section>

            <section className="panel activity-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent Activity</h3>
                  <p>Latest code lifecycle events</p>
                </div>
                <span className="activity-count">3 EVENTS</span>
              </div>

              <div className="activity-list">
                {activities.map((activity, index) => (
                  <div className="activity-item" key={index}>
                    <div className={`activity-marker marker-${index}`}></div>
                    <div className="activity-details">
                      <strong>{activity.name}</strong>
                      <span>{activity.event}</span>
                      <small>{activity.time}</small>
                    </div>
                    <span className={`status-pill ${activity.status === 'Verified' ? 'verified' : activity.status === 'Needs review' ? 'review' : 'captured'}`}>
                      {activity.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="panel passport-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Trust Passports</h3>
                <p>AI-generated code tracked by TRACE-AI</p>
              </div>
              <button className="view-button" onClick={() => setActivePage('Trust Passports')}>
                View all →
              </button>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>FUNCTION</th>
                    <th>FILE</th>
                    <th>ORIGIN</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>calculate_total()</td>
                    <td>test.py</td>
                    <td>AI-generated</td>
                    <td><span className="status-pill verified">Verified</span></td>
                  </tr>
                  <tr>
                    <td>calculate_discount()</td>
                    <td>test.py</td>
                    <td>AI-generated</td>
                    <td><span className="status-pill review">Needs review</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <footer>
            TRACE-AI <span>·</span> AI Code Lifecycle Intelligence Platform
            <span className="footer-right">Built for responsible AI-assisted development</span>
          </footer>
        </section>
      </main>
    </div>
  );
}

export default App;
