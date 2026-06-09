'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Scissors, Loader2, Lock, Mail } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        router.push('/admin/dashboard');
        router.refresh();
      } else {
        setError(data.error || 'Invalid email or password');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-zinc-950 overflow-hidden px-4">
      {/* Abstract background blobs for premium feel */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-rose-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-rose-600/5 rounded-full blur-3xl" />

      {/* Main glass card */}
      <div className="relative w-full max-w-md bg-zinc-900/30 border border-zinc-800/80 backdrop-blur-xl rounded-3xl p-8 sm:p-10 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-rose-500/10 p-3 rounded-2xl border border-rose-500/20 mb-4">
            <Scissors className="w-5 h-5 text-rose-450" />
          </div>
          <h2 className="text-lg font-bold text-white tracking-wider">YarnlyKnots</h2>
          <p className="text-zinc-550 text-[10px] mt-1 font-semibold uppercase tracking-widest">Admin Control Login</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-405 rounded-xl text-[11px] font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          {/* Email */}
          <div>
            <label className="block text-[9px] font-bold text-zinc-450 uppercase tracking-widest mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yarnlyknots.com"
                className="w-full bg-zinc-900/40 border border-zinc-800 rounded-xl py-3.5 pl-11 pr-4 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-rose-600 focus:ring-1 focus:ring-rose-600/30 transition-all font-medium"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[9px] font-bold text-zinc-450 uppercase tracking-widest mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-zinc-900/40 border border-zinc-800 rounded-xl py-3.5 pl-11 pr-4 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-rose-600 focus:ring-1 focus:ring-rose-600/30 transition-all font-medium"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-rose-600 hover:bg-rose-700 disabled:bg-rose-700/60 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-rose-600/10 hover:shadow-rose-600/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-widest mt-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-zinc-800/40 text-center">
          <p className="text-[9px] text-zinc-500 leading-relaxed font-semibold uppercase tracking-wider">
            Protected Admin Environment
          </p>
        </div>
      </div>
    </div>
  );
}
