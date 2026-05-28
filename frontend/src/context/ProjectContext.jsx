import React, { createContext, useState, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from './AuthContext';

export const ProjectContext = createContext();

export const ProjectProvider = ({ children }) => {
  const { showToast } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [currentRole, setCurrentRole] = useState('Member');
  const [loading, setLoading] = useState(false);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects');
      setProjects(res.data.projects);
    } catch (err) {
      console.error('Error fetching projects:', err);
      showToast('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectDetails = async (projectId) => {
    setLoading(true);
    try {
      const res = await api.get(`/projects/${projectId}`);
      setCurrentProject(res.data.project);
      setTasks(res.data.tasks);
      setCurrentRole(res.data.role);
      return res.data;
    } catch (err) {
      console.error('Error fetching project details:', err);
      showToast(err.response?.data?.message || 'Failed to load project details', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createProject = async (name, description) => {
    try {
      const res = await api.post('/projects', { name, description });
      setProjects((prev) => [res.data.project, ...prev]);
      showToast('Project created successfully!', 'success');
      return res.data.project;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create project';
      showToast(msg, 'error');
      return null;
    }
  };

  const addMemberToProject = async (projectId, email) => {
    try {
      const res = await api.post(`/projects/${projectId}/members`, { email });
      setCurrentProject(res.data.project);
      showToast('Member added successfully!', 'success');
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add member';
      showToast(msg, 'error');
      return false;
    }
  };

  const updateMemberRole = async (projectId, userId, role) => {
    try {
      const res = await api.put(`/projects/${projectId}/members/${userId}`, { role });
      setCurrentProject(res.data.project);
      showToast('Member role updated successfully!', 'success');
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update role';
      showToast(msg, 'error');
      return false;
    }
  };

  const removeMemberFromProject = async (projectId, userId) => {
    try {
      const res = await api.delete(`/projects/${projectId}/members/${userId}`);
      setCurrentProject(res.data.project);
      // Update tasks if any were unassigned from this member
      setTasks((prev) =>
        prev.map((t) =>
          t.assignee?._id === userId ? { ...t, assignee: null } : t
        )
      );
      showToast('Member removed from project', 'success');
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to remove member';
      showToast(msg, 'error');
      return false;
    }
  };

  const createTask = async (taskData) => {
    try {
      const res = await api.post('/tasks', taskData);
      setTasks((prev) => [...prev, res.data.task]);
      showToast('Task created successfully!', 'success');
      return res.data.task;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create task';
      showToast(msg, 'error');
      return null;
    }
  };

  const updateTask = async (taskId, taskData) => {
    try {
      const res = await api.put(`/tasks/${taskId}`, taskData);
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? res.data.task : t))
      );
      showToast('Task updated successfully!', 'success');
      return res.data.task;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update task';
      showToast(msg, 'error');
      return null;
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      showToast('Task deleted successfully', 'success');
      return true;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete task';
      showToast(msg, 'error');
      return false;
    }
  };

  const addTaskComment = async (taskId, text) => {
    try {
      const res = await api.post(`/tasks/${taskId}/comments`, { text });
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? res.data.task : t))
      );
      showToast('Comment added', 'success');
      return res.data.task;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add comment';
      showToast(msg, 'error');
      return null;
    }
  };

  return (
    <ProjectContext.Provider
      value={{
        projects,
        currentProject,
        tasks,
        currentRole,
        loading,
        fetchProjects,
        fetchProjectDetails,
        createProject,
        addMemberToProject,
        updateMemberRole,
        removeMemberFromProject,
        createTask,
        updateTask,
        deleteTask,
        addTaskComment,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};
