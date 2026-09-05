'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import supabase from '@/lib/supabase';
import Link from 'next/link';

export default function Signup() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const { data, error: signupError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/setup-initial`,
        },
      });

      if (signupError) {
        setError(signupError.message);
      } else {
        setSuccess(true);
        setTimeout(() => {
          router.push('/setup-initial');
          router.refresh();
        }, 1500);
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      setError(err.message || 'Registration failed');
    }
    setLoading(false);
  }

  return (
    <div className="relative min-h-screen bg-[#F8FAFC] p-4 md:p-8 overflow-hidden">
      {/* Background decorative gradients for premium feel */}
      <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-blue-100/50 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-emerald-100/40 blur-[120px] pointer-events-none" />

      <div className="relative flex min-h-[90vh] items-center justify-center">
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-slate-100 bg-white p-8 shadow-lg">

          {/* Branding */}
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] flex items-center justify-center gap-1">
              BizEasy<span className="text-[#059669]">.</span>
            </h2>
          </div>

          <div className="text-center">
            <h3 className="text-xl font-semibold text-[#0F172A]">Create Your Account</h3>
            <p className="text-sm text-[#64748B] mt-1">Start building your digital shop today</p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
              Account created successfully! Proceeding to setup...
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-[#0F172A]">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="chef@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-[#0F172A] placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-[#0F172A]">Password</label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-[#0F172A] placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#0F172A] hover:bg-[#1E293B] py-3 font-semibold text-white shadow-sm transition-all duration-200 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#0F172A] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="text-center pt-4">
            <p className="text-sm text-[#64748B]">
              Already have an account?{' '}
              <Link href="/login" className="font-medium text-blue-600 hover:text-blue-700 transition-colors">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}