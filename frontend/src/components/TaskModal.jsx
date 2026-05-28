import React, { useState, useEffect, useContext } from 'react';
import { X, Calendar, User, AlertTriangle, MessageSquare, Send, Trash2 } from 'lucide-react';
import { ProjectContext } from '../context/ProjectContext';
import { AuthContext } from '../context/AuthContext';

const TaskModal = ({ task, onClose }) => {
  const { user: currentUser } = useContext(AuthContext);
  const {
    currentProject,
    currentRole,
    createTask,
    updateTask,
    deleteTask,
    addTaskComment,
  } = useContext(ProjectContext);

  const isEditMode = !!task;
  const isAdmin = currentRole === 'Admin';

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Todo');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [assigneeId, setAssigneeId] = useState('');

  // Comment state
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setStatus(task.status || 'Todo');
      setPriority(task.priority || 'Medium');
      setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
      setAssigneeId(task.assignee?._id || task.assignee || '');
    } else {
      setTitle('');
      setDescription('');
      setStatus('Todo');
      setPriority('Medium');
      setDueDate('');
      setAssigneeId('');
    }
  }, [task]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    const taskData = {
      title,
      description,
      status,
      priority,
      dueDate: dueDate || null,
      assigneeId: assigneeId || null,
      projectId: currentProject._id,
    };

    if (isEditMode) {
      await updateTask(task._id, taskData);
    } else {
      await createTask(taskData);
    }
    onClose();
  };

  const handleStatusChangeOnly = async (newStatus) => {
    setStatus(newStatus);
    if (isEditMode) {
      await updateTask(task._id, { status: newStatus, projectId: currentProject._id });
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteTask(task._id);
      onClose();
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    await addTaskComment(task._id, newComment);
    setNewComment('');
  };

  // Format comments date
  const formatCommentDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel animate-scale-up" style={{ maxWidth: '650px' }}>
        
        {/* Header */}
        <div className="modal-header">
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>
            {isEditMode ? (isAdmin ? 'Edit Task' : 'Task Details') : 'Create New Task'}
          </h2>
          <button onClick={onClose} className="modal-close">
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <div style={{ display: 'grid', gridTemplateColumns: isEditMode ? '1.5fr 1fr' : '1fr', gap: '1.5rem' }}>
          
          {/* Main Form Fields */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label>Task Title</label>
              <input
                type="text"
                className="input-field"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isEditMode && !isAdmin}
                placeholder="Enter task title"
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                className="input-field"
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isEditMode && !isAdmin}
                placeholder="Describe the work to be done..."
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* If Admin or Creating: Submit. If Member and Editing: we update on status change only */}
            {(!isEditMode || isAdmin) && (
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {isEditMode ? 'Save Changes' : 'Create Task'}
                </button>
                {isEditMode && isAdmin && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="btn btn-danger"
                    title="Delete Task"
                    style={{ padding: '0.75rem' }}
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            )}
          </form>

          {/* Sidebar Metadata (Details Panel) */}
          {isEditMode && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              borderLeft: '1px solid var(--border-glass)',
              paddingLeft: '1.5rem',
            }}>
              {/* Status Selector */}
              <div className="form-group">
                <label>Status</label>
                <select
                  className="input-field"
                  value={status}
                  onChange={(e) => handleStatusChangeOnly(e.target.value)}
                  style={{ background: 'rgba(0, 0, 0, 0.2)' }}
                >
                  <option value="Todo">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="In Review">In Review</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              {/* Priority Selector */}
              <div className="form-group">
                <label>Priority</label>
                {isAdmin ? (
                  <select
                    className="input-field"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    style={{ background: 'rgba(0, 0, 0, 0.2)' }}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                ) : (
                  <div style={{ marginTop: '0.25rem' }}>
                    <span className={`badge badge-${priority.toLowerCase()}`}>
                      {priority}
                    </span>
                  </div>
                )}
              </div>

              {/* Due Date Selector */}
              <div className="form-group">
                <label>Due Date</label>
                {isAdmin ? (
                  <input
                    type="date"
                    className="input-field"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    style={{ background: 'rgba(0, 0, 0, 0.2)' }}
                  />
                ) : (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.9rem',
                    color: 'var(--text-primary)',
                    marginTop: '0.25rem',
                  }}>
                    <Calendar size={16} className="text-muted" />
                    {dueDate ? new Date(dueDate).toLocaleDateString() : 'No date set'}
                  </div>
                )}
              </div>

              {/* Assignee Selector */}
              <div className="form-group">
                <label>Assignee</label>
                {isAdmin ? (
                  <select
                    className="input-field"
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    style={{ background: 'rgba(0, 0, 0, 0.2)' }}
                  >
                    <option value="">Unassigned</option>
                    {currentProject?.members?.map((member) => (
                      <option key={member.user._id} value={member.user._id}>
                        {member.user.username}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.9rem',
                    color: 'var(--text-primary)',
                    marginTop: '0.25rem',
                  }}>
                    {task.assignee ? (
                      <>
                        <img
                          src={task.assignee.avatar}
                          alt={task.assignee.username}
                          style={{ width: '24px', height: '24px', borderRadius: '50%' }}
                        />
                        <span>{task.assignee.username}</span>
                      </>
                    ) : (
                      <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Unassigned</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* If creating a task, let Admins configure details directly in the main form column */}
        {!isEditMode && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Priority</label>
              <select
                className="input-field"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                className="input-field"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label>Assignee</label>
              <select
                className="input-field"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {currentProject?.members?.map((member) => (
                  <option key={member.user._id} value={member.user._id}>
                    {member.user.username}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ gridColumn: 'span 2', marginTop: '0.5rem' }}
              onClick={handleSubmit}
            >
              Create Task
            </button>
          </div>
        )}

        {/* Comments Section (Only when viewing/editing existing task) */}
        {isEditMode && (
          <div style={{
            borderTop: '1px solid var(--border-glass)',
            paddingTop: '1.5rem',
            marginTop: '0.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}>
            <h3 style={{
              fontSize: '0.95rem',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}>
              <MessageSquare size={16} />
              Comments ({task.comments?.length || 0})
            </h3>

            {/* Comments List */}
            <div style={{
              maxHeight: '180px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              paddingRight: '0.5rem',
            }}>
              {task.comments?.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '1.5rem',
                  color: 'var(--text-muted)',
                  fontSize: '0.85rem',
                  fontStyle: 'italic',
                }}>
                  No comments yet. Start the conversation!
                </div>
              ) : (
                task.comments.map((comment) => (
                  <div key={comment._id} style={{ display: 'flex', gap: '0.75rem', fontSize: '0.85rem' }}>
                    <img
                      src={comment.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.user?.username || '')}`}
                      alt={comment.user?.username}
                      style={{ width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0 }}
                    />
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      background: 'rgba(255, 255, 255, 0.02)',
                      padding: '0.6rem 0.85rem',
                      borderRadius: '12px',
                      border: '1px solid rgba(255, 255, 255, 0.03)',
                      flex: 1,
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                        <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>
                          {comment.user?.username || 'Unknown User'}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {formatCommentDate(comment.createdAt)}
                        </span>
                      </div>
                      <p style={{ color: 'var(--text-secondary)', lineHeight: '1.4' }}>{comment.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Comment Form */}
            <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
              <input
                type="text"
                className="input-field"
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem' }}>
                <Send size={16} />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskModal;
