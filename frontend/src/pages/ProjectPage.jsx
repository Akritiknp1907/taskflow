import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ProjectContext } from '../context/ProjectContext';
import { AuthContext } from '../context/AuthContext';
import KanbanBoard from '../components/KanbanBoard';
import TaskModal from '../components/TaskModal';
import AddMemberModal from '../components/AddMemberModal';
import Navbar from '../components/Navbar';
import { Users, Plus, UserPlus, Shield, UserMinus, ShieldAlert, ArrowLeft } from 'lucide-react';

const ProjectPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useContext(AuthContext);
  const {
    currentProject,
    currentRole,
    fetchProjectDetails,
    updateMemberRole,
    removeMemberFromProject,
    loading,
  } = useContext(ProjectContext);

  // Modal open states
  const [selectedTask, setSelectedTask] = useState(null);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showMemberSettings, setShowMemberSettings] = useState(false);

  useEffect(() => {
    if (projectId) {
      fetchProjectDetails(projectId);
    }
  }, [projectId]);

  if (loading && !currentProject) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading project details...</p>
      </div>
    );
  }

  if (!currentProject) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h3 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>Project not found</h3>
        <button onClick={() => navigate('/projects')} className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Projects
        </button>
      </div>
    );
  }

  const isAdmin = currentRole === 'Admin';

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'Admin' ? 'Member' : 'Admin';
    if (userId === currentProject.creator._id || userId === currentProject.creator) {
      alert('Cannot change the role of the project creator');
      return;
    }
    await updateMemberRole(currentProject._id, userId, newRole);
  };

  const handleRemoveMember = async (userId) => {
    if (userId === currentProject.creator._id || userId === currentProject.creator) {
      alert('Cannot remove the project creator');
      return;
    }
    if (window.confirm('Are you sure you want to remove this member from the project?')) {
      await removeMemberFromProject(currentProject._id, userId);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', height: '100%' }}>
      {/* Back button and title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={() => navigate('/projects')}
          className="btn-icon"
          title="Back to Projects"
          style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-glass)', padding: '0.5rem' }}
        >
          <ArrowLeft size={18} />
        </button>

        <Navbar
          title={currentProject.name}
          subtitle={currentProject.description || 'Collaborative team board'}
        />
      </div>

      {/* Board Controls & Member bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        padding: '0.75rem 1.25rem',
        background: 'rgba(18, 20, 29, 0.3)',
        borderRadius: '12px',
        border: '1px solid var(--border-glass)',
      }}>
        {/* Left Side: Members list */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            onClick={() => setShowMemberSettings(!showMemberSettings)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              cursor: 'pointer',
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              fontWeight: '600',
              padding: '0.3rem 0.6rem',
              borderRadius: '8px',
              background: showMemberSettings ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
              transition: 'var(--transition-fast)',
            }}
          >
            <Users size={16} />
            <span>{currentProject.members?.length || 1} Team Members</span>
          </div>

          {/* Member avatars horizontal overlap */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {currentProject.members?.slice(0, 5).map((member, idx) => (
              <img
                key={member.user._id}
                src={member.user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.user.username)}`}
                alt={member.user.username}
                title={`${member.user.username} (${member.role})`}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  border: '2px solid #12141d',
                  marginLeft: idx === 0 ? '0' : '-8px',
                  zIndex: 5 - idx,
                }}
              />
            ))}
            {currentProject.members?.length > 5 && (
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '2px solid #12141d',
                color: 'var(--text-secondary)',
                fontSize: '0.75rem',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: '-8px',
                zIndex: 0,
              }}>
                +{currentProject.members.length - 5}
              </div>
            )}
          </div>

          {/* Invite Member link */}
          {isAdmin && (
            <button
              onClick={() => setShowAddMemberModal(true)}
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', borderRadius: '8px' }}
            >
              <UserPlus size={14} />
              Invite Member
            </button>
          )}
        </div>

        {/* Right Side: Action buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {isAdmin && (
            <button
              onClick={() => setShowAddTaskModal(true)}
              className="btn btn-primary"
              style={{ padding: '0.5rem 1.1rem', fontSize: '0.85rem', borderRadius: '8px' }}
            >
              <Plus size={16} />
              Add Task
            </button>
          )}
        </div>
      </div>

      {/* Member management panel (toggled by clicking the members tab) */}
      {showMemberSettings && (
        <div className="glass-panel animate-scale-up" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'rgba(18, 20, 29, 0.6)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: '700' }}>Team Directory & Roles Management</h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '1rem',
          }}>
            {currentProject.members?.map((member) => {
              const isMemCreator = member.user._id === currentProject.creator._id || member.user._id === currentProject.creator;
              return (
                <div
                  key={member.user._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.01)',
                    border: '1px solid rgba(255, 255, 255, 0.03)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    <img
                      src={member.user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.user.username)}`}
                      alt={member.user.username}
                      style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {member.user.username} {member.user._id === currentUser.id && '(You)'}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {member.user.email}
                      </span>
                    </div>
                  </div>

                  {/* Role actions for admins */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    {isAdmin && !isMemCreator && member.user._id !== currentUser.id ? (
                      <>
                        <button
                          onClick={() => handleRoleToggle(member.user._id, member.role)}
                          className="btn btn-secondary"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', borderRadius: '6px', display: 'flex', gap: '0.2rem' }}
                          title={`Toggle role to ${member.role === 'Admin' ? 'Member' : 'Admin'}`}
                        >
                          <Shield size={12} />
                          {member.role}
                        </button>
                        <button
                          onClick={() => handleRemoveMember(member.user._id)}
                          className="btn-icon"
                          style={{ color: 'var(--danger)', padding: '0.25rem' }}
                          title="Remove Member"
                        >
                          <UserMinus size={14} />
                        </button>
                      </>
                    ) : (
                      <span className={`badge badge-role-${member.role.toLowerCase()}`} style={{ fontSize: '0.7rem' }}>
                        {member.role}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Kanban Board */}
      <KanbanBoard
        onTaskClick={(task) => setSelectedTask(task)}
        onAddTaskClick={() => setShowAddTaskModal(true)}
      />

      {/* Add Task Modal */}
      {showAddTaskModal && (
        <TaskModal
          onClose={() => setShowAddTaskModal(false)}
        />
      )}

      {/* View/Edit Task Modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}

      {/* Add Member Modal */}
      {showAddMemberModal && (
        <AddMemberModal
          onClose={() => setShowAddMemberModal(false)}
        />
      )}
    </div>
  );
};

export default ProjectPage;
