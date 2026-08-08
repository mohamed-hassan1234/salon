import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, TriangleAlert, Lightbulb, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminLogin = () => {
  const { login, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // Already logged in → redirect
  if (isAdmin) { navigate('/admin'); return null; }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(form.username, form.password);
    setLoading(false);
    if (result.success) navigate('/admin');
    else setError(result.error);
  };

  return (
    <div className="min-h-screen bg-[#2C2C2C] flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-gradient-to-br from-[#D4A373] to-[#b58555] p-14 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 70% 30%, white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <div className="relative z-10">
          <div className="font-['Cormorant_Garamond'] text-4xl font-bold text-white mb-2">Nuur Beauty</div>
          <div className="text-white/70 text-sm">Admin Control Center</div>
        </div>
        <div className="relative z-10">
          <div className="font-['Cormorant_Garamond'] text-2xl text-white/90 mb-4 italic leading-relaxed">
            "Manage your salon with elegance and precision."
          </div>
          <div className="flex gap-4">
            {['Bookings', 'Services', 'Discounts', 'Analytics'].map(f => (
              <span key={f} className="text-xs text-white/60 bg-white/10 px-3 py-1.5 rounded-full">{f}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Right login panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="w-full max-w-[400px]"
        >
          {/* Logo (mobile) */}
          <div className="lg:hidden mb-10 text-center">
            <div className="font-['Cormorant_Garamond'] text-3xl font-bold text-white mb-1">Nuur <span className="text-[#D4A373]">Beauty</span></div>
            <div className="text-white/40 text-sm">Admin Portal</div>
          </div>

          <h1 className="font-['Cormorant_Garamond'] text-3xl text-white font-semibold mb-2">Welcome back</h1>
          <p className="text-white/40 text-sm mb-10">Sign in to your admin dashboard</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div>
              <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2">Username</label>
              <input
                type="text" required autoComplete="username"
                value={form.username} onChange={e => setForm(f => ({...f, username: e.target.value}))}
                placeholder="admin"
                className="w-full px-5 py-4 bg-white/[0.06] border border-white/10 rounded-xl text-white text-sm placeholder-white/20 outline-none focus:border-[#D4A373] focus:bg-white/10 transition-all"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'} required autoComplete="current-password"
                  value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))}
                  placeholder="••••••••"
                  className="w-full px-5 py-4 bg-white/[0.06] border border-white/10 rounded-xl text-white text-sm placeholder-white/20 outline-none focus:border-[#D4A373] focus:bg-white/10 transition-all pr-12"
                />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors cursor-pointer bg-transparent border-none">
                  {showPass ? <EyeOff className="w-4 h-4" strokeWidth={2} /> : <Eye className="w-4 h-4" strokeWidth={2} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
                <TriangleAlert className="w-4 h-4 shrink-0" strokeWidth={2} /> {error}
              </motion.div>
            )}

            {/* Hint */}
            <div className="flex items-center gap-2 bg-[#D4A373]/10 border border-[#D4A373]/20 rounded-xl px-4 py-3 text-xs text-[#D4A373]/70">
              <Lightbulb className="w-4 h-4 shrink-0" strokeWidth={2} /> Demo credentials: <strong className="text-[#D4A373]">admin</strong> / <strong className="text-[#D4A373]">nuur2026</strong>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading}
              className="w-full py-4 rounded-xl bg-[#D4A373] text-white font-semibold text-sm border-none cursor-pointer hover:bg-[#b58555] transition-all disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" /> Signing in...</>
              ) : (
                <>Sign In to Dashboard <ArrowRight className="w-4 h-4" strokeWidth={2.5} /></>
              )}
            </button>
          </form>

          {/* Back to site */}
          <div className="mt-8 text-center">
            <a href="/" className="inline-flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60 transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} /> Back to customer site
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLogin;
