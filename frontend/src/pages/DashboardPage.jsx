import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { FolderKanban, CheckSquare, AlertTriangle, Clock, Calendar, ArrowRight } from 'lucide-react';

const DashboardPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      setData(res.data);
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading your dashboard...</p>
      </div>
    );
  }

  const { stats, myTasks, overdueTasks } = data || {
    stats: { totalProjects: 0, totalTasks: 0, todoTasks: 0, inProgressTasks: 0, inReviewTasks: 0, completedTasks: 0, overdueTasksCount: 0, highPriorityTasksCount: 0 },
    myTasks: [],
    overdueTasks: []
  };

  // Completion Percentage
  const completionRate = stats.totalTasks > 0
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
    : 0;

  const formatDate = (dateStr) => {
    if (!dateStr) return 'No due date';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', width: '100%' }}>
      <Navbar
        title={`Welcome, ${user?.username}!`}
        subtitle="Here is an overview of your team's workspace and tasks."
      />

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.5rem',
      }}>
        {/* Projects Card */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            background: 'rgba(99, 102, 241, 0.12)',
            padding: '0.85rem',
            borderRadius: '12px',
            color: 'var(--primary)',
          }}>
            <FolderKanban size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Projects</p>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '800' }}>{stats.totalProjects}</h3>
          </div>
        </div>

        {/* Tasks Card */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            background: 'rgba(168, 85, 247, 0.12)',
            padding: '0.85rem',
            borderRadius: '12px',
            color: 'var(--secondary)',
          }}>
            <CheckSquare size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Total Tasks</p>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '800' }}>{stats.totalTasks}</h3>
          </div>
        </div>

        {/* High Priority Card */}
        <div className="glass-panel" style={{
          padding: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem',
          border: stats.highPriorityTasksCount > 0 ? '1px solid rgba(239, 68, 68, 0.15)' : '1px solid var(--border-glass)'
        }}>
          <div style={{
            background: stats.highPriorityTasksCount > 0 ? 'rgba(239, 68, 68, 0.12)' : 'rgba(255, 255, 255, 0.05)',
            padding: '0.85rem',
            borderRadius: '12px',
            color: stats.highPriorityTasksCount > 0 ? 'var(--danger)' : 'var(--text-muted)',
          }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>High Priority</p>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '800' }}>{stats.highPriorityTasksCount}</h3>
          </div>
        </div>

        {/* Overdue Card */}
        <div className="glass-panel" style={{
          padding: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem',
          border: stats.overdueTasksCount > 0 ? '1px solid rgba(245, 158, 11, 0.2)' : '1px solid var(--border-glass)'
        }}>
          <div style={{
            background: stats.overdueTasksCount > 0 ? 'rgba(245, 158, 11, 0.12)' : 'rgba(255, 255, 255, 0.05)',
            padding: '0.85rem',
            borderRadius: '12px',
            color: stats.overdueTasksCount > 0 ? 'var(--warning)' : 'var(--text-muted)',
          }}>
            <Clock size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Overdue Tasks</p>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '800' }}>{stats.overdueTasksCount}</h3>
          </div>
        </div>
      </div>

      {/* Analytics and Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
        
        {/* Completion Progress Panel */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', justifyContent: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.5rem' }}>Task Completion Rate</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Overall percentage of resolved tasks across all your teams.</p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ flex: 1 }}>
              {/* Progress Bar Container */}
              <div style={{
                height: '14px',
                width: '100%',
                background: 'rgba(255, 255, 255, 0.04)',
                borderRadius: '100px',
                overflow: 'hidden',
                border: '1px solid var(--border-glass)',
              }}>
                <div style={{
                  height: '100%',
                  width: `${completionRate}%`,
                  background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
                  borderRadius: '100px',
                  boxShadow: '0 0 12px rgba(99, 102, 241, 0.4)',
                  transition: 'width 0.8s ease-out',
                }} />
              </div>
            </div>
            <span style={{ fontSize: '2rem', fontWeight: '800', background: 'linear-gradient(135deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {completionRate}%
            </span>
          </div>
        </div>

        {/* Task Distribution Status */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Task Distribution</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* Todo row */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>To Do</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: '700' }}>{stats.todoTasks}</span>
              </div>
              <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${stats.totalTasks > 0 ? (stats.todoTasks / stats.totalTasks) * 100 : 0}%`, background: 'var(--primary)' }}></div>
              </div>
            </div>

            {/* In Progress row */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>In Progress</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: '700' }}>{stats.inProgressTasks}</span>
              </div>
              <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${stats.totalTasks > 0 ? (stats.inProgressTasks / stats.totalTasks) * 100 : 0}%`, background: 'var(--secondary)' }}></div>
              </div>
            </div>

            {/* In Review row */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>In Review</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: '700' }}>{stats.inReviewTasks}</span>
              </div>
              <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${stats.totalTasks > 0 ? (stats.inReviewTasks / stats.totalTasks) * 100 : 0}%`, background: 'var(--warning)' }}></div>
              </div>
            </div>

            {/* Completed row */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>Completed</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: '700' }}>{stats.completedTasks}</span>
              </div>
              <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${stats.totalTasks > 0 ? (stats.completedTasks / stats.totalTasks) * 100 : 0}%`, background: 'var(--success)' }}></div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Assigned Tasks & Overdue Lists */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
        
        {/* Assigned to Me list */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Assigned To Me ({myTasks.length})</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '300px', overflowY: 'auto', paddingRight: '0.25rem' }}>
            {myTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>
                No tasks assigned to you.
              </div>
            ) : (
              myTasks.map((task) => (
                <div
                  key={task._id}
                  onClick={() => navigate(`/projects/${task.project._id || task.project}`)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.85rem 1.1rem',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.04)',
                    cursor: 'pointer',
                    transition: 'var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.04)';
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, gap: '0.2rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {task.title}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Project: {task.project?.name || 'Project'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {task.dueDate && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Calendar size={12} />
                        {formatDate(task.dueDate)}
                      </span>
                    )}
                    <span className={`badge badge-${task.priority.toLowerCase()}`} style={{ fontSize: '0.65rem' }}>
                      {task.priority}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Overdue Tasks list */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: overdueTasks.length > 0 ? '#f87171' : 'inherit' }}>
            Overdue Warning ({overdueTasks.length})
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '300px', overflowY: 'auto', paddingRight: '0.25rem' }}>
            {overdueTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>
                No overdue tasks. Nice job!
              </div>
            ) : (
              overdueTasks.map((task) => (
                <div
                  key={task._id}
                  onClick={() => navigate(`/projects/${task.project._id || task.project}`)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.85rem 1.1rem',
                    borderRadius: '12px',
                    background: 'rgba(239, 68, 68, 0.02)',
                    border: '1px solid rgba(239, 68, 68, 0.15)',
                    cursor: 'pointer',
                    transition: 'var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)';
                    e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.25)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.02)';
                    e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.15)';
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, gap: '0.2rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {task.title}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Project: {task.project?.name || 'Project'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: '600' }}>
                      <Calendar size={12} />
                      {formatDate(task.dueDate)}
                    </span>
                    <span className={`badge badge-${task.priority.toLowerCase()}`} style={{ fontSize: '0.65rem' }}>
                      {task.priority}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
