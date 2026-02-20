import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, User as UserIcon, PenSquare, BarChart2 } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="border-b border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-stone-950/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-2xl font-serif font-bold tracking-tighter dark:text-stone-100">
          Chronicle<span className="text-stone-400">.</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/" className="text-sm font-medium hover:text-stone-600 dark:text-stone-400 dark:hover:text-stone-100 transition-colors">
            Articles
          </Link>
          
          <ThemeToggle />
          
          {user ? (
            <div className="flex items-center gap-4">
              {['admin', 'editor'].includes(user.role) && (
                <Link to="/analytics" className="text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 transition-colors">
                  <BarChart2 size={20} />
                </Link>
              )}
              {['admin', 'editor', 'author'].includes(user.role) && (
                <Link 
                  to="/admin" 
                  className="flex items-center gap-2 text-sm font-medium bg-stone-900 dark:bg-stone-100 dark:text-stone-900 text-white px-3 py-1.5 rounded-full hover:opacity-90 transition-colors"
                >
                  <PenSquare size={16} />
                  Write
                </Link>
              )}
              <button 
                onClick={() => { logout(); navigate('/'); }}
                className="text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <Link 
              to="/login" 
              className="text-sm font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
