import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { TriangleAlert, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const CustomerLogin = () => {
  const { login, isCustomer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: location.state?.email || '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const registered = Boolean(location.state?.registered);

  if (isCustomer) { navigate('/'); return null; }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(form.email, form.password);
    setLoading(false);
    if (result.success) navigate('/');
    else setError(result.error);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center px-6 pt-[100px] pb-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="w-full max-w-[420px] bg-white rounded-2xl shadow-[0_4px_24px_rgba(44,44,44,0.07)] border border-[#F4E1D2]/40 p-10"
      >
        <div className="text-center mb-8">
          <div className="font-['Cormorant_Garamond'] text-2xl font-bold text-[#2C2C2C] mb-1">
            Nuur <span className="text-[#D4A373]">Beauty</span>
          </div>
          <h1 className="font-['Cormorant_Garamond'] text-3xl font-semibold text-[#2C2C2C] mt-4 mb-1">Welcome back</h1>
          <p className="text-sm text-[#2C2C2C]/50">Sign in to manage your bookings</p>
        </div>

        {registered && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-2 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3 text-emerald-700 text-sm mb-5">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
            <span>Account created successfully. Please sign in with your email and password.</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#2C2C2C]/60 uppercase tracking-widest mb-2">Email</label>
            <input
              type="email" required autoComplete="email"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="you@example.com"
              className="w-full px-5 py-3.5 bg-[#FAF8F5] border border-[#F4E1D2] rounded-xl text-sm outline-none focus:border-[#D4A373] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2C2C2C]/60 uppercase tracking-widest mb-2">Password</label>
            <input
              type="password" required autoComplete="current-password"
              value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              placeholder="••••••••"
              className="w-full px-5 py-3.5 bg-[#FAF8F5] border border-[#F4E1D2] rounded-xl text-sm outline-none focus:border-[#D4A373] transition-all"
            />
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-red-500 text-sm">
              <TriangleAlert className="w-4 h-4 shrink-0" strokeWidth={2} /> {error}
            </motion.div>
          )}

          <button type="submit" disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#2C2C2C] text-white font-medium text-sm border-none cursor-pointer hover:bg-[#D4A373] transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-2">
            {loading ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" /> Signing in...</>
            ) : (
              <>Sign In <ArrowRight className="w-4 h-4" strokeWidth={2.5} /></>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-[#2C2C2C]/50 mt-6">
          New here?{' '}
          <Link to="/register" className="text-[#D4A373] font-medium hover:underline">Create an account</Link>
        </p>

        <div className="mt-6 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-[#2C2C2C]/40 hover:text-[#2C2C2C]/70 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} /> Back to home
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default CustomerLogin;
