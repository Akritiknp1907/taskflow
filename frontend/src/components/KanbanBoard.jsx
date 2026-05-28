import React, { useContext } from 'react';
import { Calendar, Plus, Clock, MessageSquare } from 'lucide-react';
import { ProjectContext } from '../context/ProjectContext';

const COLUMNS = [
  { id: 'Todo', title: 'To Do', color: 'var(--primary)' },
  { id: 'In Progress', title: 'In Progress', color: 'var(--secondary)' },
  { id: 'In Review', title: 'In Review', color: 'var(--warning)' },
  { id: 'Completed', title: 'Completed', color: 'var(--success)' },
];

const KanbanBoard = ({ onTaskClick, onAddTaskClick }) => {
  const { tasks, updateTask, currentRole } = useContext(ProjectContext);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (!taskId) return;

    // Find the task
    const task = tasks.find((t) => t._id === taskId);
    if (!task) return;

    // If status is unchanged, do nothing
    if (task.status === targetStatus) return;

    // Update status
    await updateTask(taskId, { status: targetStatus });
  };

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const isOverdue = (task) => {
    if (task.status === 'Completed' || !task.dueDate) return false;
    return new Date(task.dueDate) < new Date();
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
      gap: '1.5rem',
      flex: 1,
      minHeight: '400px',
    }}>
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((t) => t.status === column.id);

        return (
          <div
            key={column.id}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id)}
            className="glass-panel"
            style={{
              display: 'flex',
              flexDirection: 'column',
              padding: '1.25rem',
              background: 'rgba(18, 20, 29, 0.4)',
              minHeight: '500px',
              border: '1px solid rgba(255, 255, 255, 0.04)',
            }}
          >
            {/* Column Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.25rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: column.color,
                  boxShadow: `0 0 8px ${column.color}`,
                }}></span>
                <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {column.title}
                </h3>
                <span style={{
                  fontSize: '0.75rem',
                  padding: '0.1rem 0.4rem',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: 'var(--text-secondary)',
                  fontWeight: '600',
                }}>
                  {columnTasks.length}
                </span>
              </div>

              {column.id === 'Todo' && currentRole === 'Admin' && (
                <button
                  onClick={onAddTaskClick}
                  className="btn-icon"
                  title="Create Task"
                  style={{ padding: '0.2rem' }}
                >
                  <Plus size={18} />
                </button>
              )}
            </div>

            {/* Tasks Container */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              flex: 1,
              overflowY: 'auto',
            }}>
              {columnTasks.length === 0 ? (
                <div style={{
                  border: '1px dashed rgba(255, 255, 255, 0.05)',
                  borderRadius: '10px',
                  padding: '2rem 1rem',
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                  fontSize: '0.85rem',
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  Drop tasks here
                </div>
              ) : (
                columnTasks.map((task) => {
                  const overdue = isOverdue(task);
                  return (
                    <div
                      key={task._id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task._id)}
                      onClick={() => onTaskClick(task)}
                      className="glass-panel"
                      style={{
                        padding: '1.25rem',
                        cursor: 'grab',
                        transition: 'var(--transition-smooth)',
                        border: overdue 
                          ? '1px solid rgba(239, 68, 68, 0.3)' 
                          : '1px solid var(--border-glass)',
                        background: 'var(--bg-card)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                        e.currentTarget.style.backgroundColor = 'var(--bg-card-hover)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.borderColor = overdue ? 'rgba(239, 68, 68, 0.3)' : 'var(--border-glass)';
                        e.currentTarget.style.backgroundColor = 'var(--bg-card)';
                      }}
                    >
                      {/* Priority and overdue alert */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '0.75rem',
                      }}>
                        <span className={`badge badge-${task.priority.toLowerCase()}`}>
                          {task.priority}
                        </span>

                        {overdue && (
                          <span style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            color: 'var(--danger)',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                          }}>
                            <Clock size={12} />
                            Overdue
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h4 style={{
                        fontSize: '0.925rem',
                        fontWeight: '600',
                        color: 'var(--text-primary)',
                        marginBottom: '0.5rem',
                        lineHeight: '1.4',
                      }}>
                        {task.title}
                      </h4>

                      {/* Description preview */}
                      {task.description && (
                        <p style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)',
                          marginBottom: '1rem',
                          display: '-webkit-box',
                          WebkitLineClamp: '2',
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}>
                          {task.description}
                        </p>
                      )}

                      {/* Footer Info */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderTop: '1px solid rgba(255, 255, 255, 0.04)',
                        paddingTop: '0.75rem',
                        fontSize: '0.75rem',
                        color: 'var(--text-secondary)',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {task.dueDate && (
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              color: overdue ? 'var(--danger)' : 'var(--text-muted)',
                            }}>
                              <Calendar size={12} />
                              {formatDate(task.dueDate)}
                            </div>
                          )}
                          
                          {task.comments?.length > 0 && (
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              color: 'var(--text-muted)',
                            }}>
                              <MessageSquare size={12} />
                              {task.comments.length}
                            </div>
                          )}
                        </div>

                        {/* Assignee */}
                        {task.assignee ? (
                          <img
                            src={task.assignee.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(task.assignee.username)}`}
                            alt={task.assignee.username}
                            title={`Assigned to ${task.assignee.username}`}
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              border: '1px solid rgba(255, 255, 255, 0.2)',
                            }}
                          />
                        ) : (
                          <span style={{
                            fontSize: '0.7rem',
                            color: 'var(--text-muted)',
                            fontStyle: 'italic',
                          }}>
                            Unassigned
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KanbanBoard;
