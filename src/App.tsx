import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { PostList } from './components/PostList';
import { PostDetail } from './components/PostDetail';
import { Login } from './components/Login';
import { AdminPanel } from './components/AdminPanel';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col dark:bg-stone-950">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<PostList />} />
              <Route path="/post/:slug" element={<PostDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/analytics" element={<AnalyticsDashboard />} />
            </Routes>
          </main>
          <footer className="py-12 border-t border-stone-100 dark:border-stone-900 bg-stone-50/50 dark:bg-stone-950">
            <div className="max-w-5xl mx-auto px-4 text-center">
              <p className="text-stone-400 text-xs font-serif italic">
                © {new Date().getFullYear()} Chronicle Journal. Crafted with care.
              </p>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}
