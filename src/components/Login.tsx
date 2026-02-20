import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn } from 'lucide-react';

export function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    if (res.ok) {
      login(data.token, data.user);
      navigate('/admin');
    } else {
      setError(data.error);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white dark:bg-stone-900 p-8 rounded-3xl shadow-xl shadow-stone-200/50 dark:shadow-none border border-stone-100 dark:border-stone-800"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif font-bold mb-2 dark:text-stone-100">Welcome Back</h1>
          <p className="text-stone-500 text-sm">Sign in to manage your journal</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-1 ml-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-stone-200 dark:focus:ring-stone-700 transition-all dark:text-stone-100"
              placeholder="admin"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-1 ml-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-stone-200 dark:focus:ring-stone-700 transition-all dark:text-stone-100"
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p className="text-red-500 text-xs text-center">{error}</p>}

          <button
            type="submit"
            className="w-full bg-stone-900 dark:bg-stone-100 dark:text-stone-900 text-white rounded-xl py-3 font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-stone-900/10"
          >
            <LogIn size={18} />
            Sign In
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-stone-100 dark:border-stone-800 text-center">
          <p className="text-xs text-stone-400 italic">
            Demo credentials: admin / admin123
          </p>
        </div>
      </motion.div>
    </div>
  );
}
