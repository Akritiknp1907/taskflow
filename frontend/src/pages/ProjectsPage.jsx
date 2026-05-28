import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { ProjectContext } from '../context/ProjectContext';
import { AuthContext } from '../context/AuthContext';
import { Plus, FolderKanban, Users, ShieldAlert, ChevronRight, X } from 'lucide-react';

const ProjectsPage = () => {
  const { user } = useContext(AuthContext);
  const { projects, fetchProjects, createProject, loading } = useContext(ProjectContext);
  const navigate = useNavigate();

  // Create Project form states
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Project name is required');
      return;
    }

    const created = await createProject(name, description);
    if (created) {
      setName('');
      setDescription('');
      setShowCreateForm(false);
    }
  };

  const getMyRole = (project) => {
    const isCreator = project.creator?._id === user?.id || project.creator === user?.id;
    if (isCreator) return 'Admin';
    const member = project.members?.find((m) => (m.user?._id || m.user) === user?.id);
    return member ? member.role : 'Member';
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Navbar
          title="Projects Workspace"
          subtitle="Manage your collaborative projects and team spaces."
        />
        
        {!showCreateForm && (
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn btn-primary animate-slide-in"
            style={{ height: 'fit-content' }}
          >
            <Plus size={18} />
            Create Project
          </button>
        )}
      </div>

      {/* Create Project card form */}
      {showCreateForm && (
        <div className="glass-panel animate-scale-up" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '600px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Create New Project</h3>
            <button onClick={() => setShowCreateForm(false)} className="btn-icon">
              <X size={18} />
            </button>
          </div>

          {formError && (
            <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.85rem' }}>
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label>Project Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Website Redesign"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                className="input-field"
                placeholder="Brief summary of the project goals..."
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ resize: 'vertical' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowCreateForm(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Create Project
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading state */}
      {loading && projects.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Loading your workspaces...
        </div>
      ) : (
        <>
          {projects.length === 0 ? (
            <div className="glass-panel" style={{
              padding: '4rem 2rem',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1.5rem',
              background: 'rgba(18, 20, 29, 0.3)',
            }}>
              <FolderKanban size={48} style={{ color: 'var(--text-muted)' }} />
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem' }}>No projects yet</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '380px' }}>
                  Workspaces store task boards, conversations, and document flows. Click Create Project to begin.
                </p>
              </div>
              <button onClick={() => setShowCreateForm(true)} className="btn btn-primary">
                <Plus size={18} />
                Create First Project
              </button>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '1.5rem',
            }}>
              {projects.map((project) => {
                const userRole = getMyRole(project);
                return (
                  <div
                    key={project._id}
                    onClick={() => navigate(`/projects/${project._id}`)}
                    className="glass-panel"
                    style={{
                      padding: '2rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1.25rem',
                      cursor: 'pointer',
                      transition: 'var(--transition-smooth)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                      e.currentTarget.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = 'var(--border-glass)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-premium)';
                    }}
                  >
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{
                        background: 'rgba(255, 255, 255, 0.04)',
                        padding: '0.6rem',
                        borderRadius: '10px',
                        color: 'var(--primary)',
                      }}>
                        <FolderKanban size={20} />
                      </div>
                      <span className={`badge badge-role-${userRole.toLowerCase()}`}>
                        {userRole}
                      </span>
                    </div>

                    {/* Details */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                        {project.name}
                      </h3>
                      {project.description ? (
                        <p style={{
                          fontSize: '0.85rem',
                          color: 'var(--text-secondary)',
                          lineHeight: '1.5',
                          display: '-webkit-box',
                          WebkitLineClamp: '2',
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}>
                          {project.description}
                        </p>
                      ) : (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          No description provided.
                        </p>
                      )}
                    </div>

                    {/* Footer */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTop: '1px solid rgba(255, 255, 255, 0.04)',
                      paddingTop: '1rem',
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Users size={14} className="text-muted" />
                        <span>{project.members?.length || 1} Members</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: 'var(--primary)', fontWeight: '700' }}>
                        Open Board
                        <ChevronRight size={14} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ProjectsPage;
