'use client';

import { useState, useEffect } from 'react';
import { User, Lock, Mail, Loader2, Save } from 'lucide-react';

export default function ProfilePage() {
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch('/api/auth/profile');
        const data = await res.json();
        if (res.ok && data.success) {
          setEmail(data.admin.email);
        } else {
          setError(data.error || 'Failed to fetch profile settings');
        }
      } catch (err) {
        console.error(err);
        setError('An error occurred while loading profile details');
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // If attempting to change password
    if (currentPassword || newPassword || confirmPassword) {
      if (!currentPassword || !newPassword || !confirmPassword) {
        setError('Please fill in all password fields to update your password');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('New password and confirm password do not match');
        return;
      }
    }

    setSaving(true);

    try {
      const payload = { email };
      if (currentPassword && newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess('Profile updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setError(data.error || 'Failed to update profile');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during submission');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
        <span className="text-xs text-zinc-600 font-medium">Loading profile settings...</span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-650 rounded-xl text-xs font-semibold animate-pulse">
          {error}
        </div>
      )}
      {success && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-600 rounded-xl text-xs font-semibold">
          {success}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6 sm:p-8">
        <h3 className="text-xs font-bold text-zinc-900 mb-6 flex items-center gap-2">
          <User className="w-4 h-4 text-rose-500" />
          Account Credentials
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Address */}
          <div>
            <label className="block text-[9px] font-extrabold text-zinc-700 mb-2 uppercase tracking-widest">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yarnlyknots.com"
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl py-2.5 pl-10 pr-4 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-500/20 focus:bg-white transition-all font-medium"
              />
            </div>
          </div>

          <hr className="border-zinc-100" />

          {/* Password Change Sub-section */}
          <div className="space-y-4">
            <div>
              <h4 className="text-[10px] font-bold text-zinc-800 uppercase tracking-wider mb-1">Change Account Password</h4>
              <p className="text-zinc-400 text-[10px]">Leave these fields blank if you do not wish to update your password.</p>
            </div>

            {/* Current Password */}
            <div>
              <label className="block text-[9px] font-extrabold text-zinc-700 mb-2 uppercase tracking-widest">Current Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-50 border border-zinc-300 rounded-xl py-2.5 pl-10 pr-4 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-500/20 focus:bg-white transition-all font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* New Password */}
              <div>
                <label className="block text-[9px] font-extrabold text-zinc-700 mb-2 uppercase tracking-widest">New Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-zinc-50 border border-zinc-300 rounded-xl py-2.5 pl-10 pr-4 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-500/20 focus:bg-white transition-all font-medium"
                  />
                </div>
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-[9px] font-extrabold text-zinc-700 mb-2 uppercase tracking-widest">Confirm New Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-zinc-50 border border-zinc-300 rounded-xl py-2.5 pl-10 pr-4 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-500/20 focus:bg-white transition-all font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Footer */}
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white rounded-xl font-bold shadow-md shadow-rose-600/10 hover:shadow-rose-600/15 transition-all text-xs flex items-center gap-1.5 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
