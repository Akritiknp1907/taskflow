import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, FolderKanban, LogOut, Activity } from 'lucide-react';

const Sidebar = () => {
  const { logout, user } = useContext(AuthContext);

  return (
    <div className="glass-panel" style={{
      width: '260px',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      borderRadius: '0',
      borderLeft: 'none',
      borderTop: 'none',
      borderBottom: 'none',
      zIndex: 100,
    }}>
      {/* Brand Header */}
      <div style={{
        padding: '2.5rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        borderBottom: '1px solid var(--border-glass)',
      }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
          padding: '0.5rem',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifycontent: 'center',
          color: '#fff',
        }}>
          <Activity size={22} />
        </div>
        <span style={{
          fontSize: '1.25rem',
          fontWeight: '800',
          letterSpacing: '0.5px',
          background: 'linear-gradient(135deg, #fff, #94a3b8)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          TaskFlow
        </span>
      </div>

      {/* Navigation */}
      <nav style={{
        flex: 1,
        padding: '2rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
      }}>
        <NavLink
          to="/"
          end
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '0.85rem 1.25rem',
            borderRadius: '10px',
            color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
            textDecoration: 'none',
            fontSize: '0.95rem',
            fontWeight: '600',
            background: isActive ? 'var(--primary-light)' : 'transparent',
            border: isActive ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid transparent',
            transition: 'var(--transition-fast)',
          })}
        >
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>

        <NavLink
          to="/projects"
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '0.85rem 1.25rem',
            borderRadius: '10px',
            color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
            textDecoration: 'none',
            fontSize: '0.95rem',
            fontWeight: '600',
            background: isActive ? 'var(--primary-light)' : 'transparent',
            border: isActive ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid transparent',
            transition: 'var(--transition-fast)',
          })}
        >
          <FolderKanban size={18} />
          Projects
        </NavLink>
      </nav>

      {/* User Footer */}
      {user && (
        <div style={{
          padding: '1.25rem',
          borderTop: '1px solid var(--border-glass)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}>
            <img
              src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}`}
              alt={user.username}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: '2px solid rgba(255, 255, 255, 0.1)',
                objectFit: 'cover',
              }}
            />
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
            }}>
              <span style={{
                fontSize: '0.9rem',
                fontWeight: '700',
                color: 'var(--text-primary)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {user.username}
              </span>
              <span style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {user.email}
              </span>
            </div>
          </div>

          <button
            onClick={logout}
            className="btn btn-secondary"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.6rem',
              fontSize: '0.875rem',
            }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
