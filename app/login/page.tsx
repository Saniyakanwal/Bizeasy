'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import supabase from '@/lib/supabase';
import Link from 'next/link';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data, error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (loginError) {
      setError(loginError.message);
    } else if (data?.user) {
      try {
        // Profile fetch karke check karenge business name aur logo
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .maybeSingle();

        if (profile) {
          const businessName = profile.bussiness_name || profile.business_name;
          const logo = profile.logo_url || profile.logo;

          // Logo aur Business Name dono mil gaye toh setup okay hai
          if (businessName && logo) {
            router.push('/dashboard');
          } else {
            router.push('/setup-initial');
          }
        } else {
          router.push('/setup-initial');
        }
      } catch (err) {
        router.push('/setup-initial');
      }
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div className="relative min-h-screen bg-[#F8FAFC] p-4 md:p-8 overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-blue-100/50 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-emerald-100/40 blur-[120px] pointer-events-none" />

      <div className="relative flex min-h-[90vh] items-center justify-center">
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-slate-100 bg-white p-8 shadow-lg">

          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] flex items-center justify-center gap-1">
              BizEasy<span className="text-[#059669]">.</span>
            </h2>
          </div>

          <div className="text-center">
            <h3 className="text-xl font-semibold text-[#0F172A]">Welcome Back</h3>
            <p className="text-sm text-[#64748B] mt-1">Login to your account</p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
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
              {loading ? 'Logging in...' : 'Sign In'}
            </button>
          </form>

          <div className="text-center pt-4">
            <p className="text-sm text-[#64748B]">
              Don't have an account?{' '}
              <Link href="/signup" className="font-medium text-blue-600 hover:text-blue-700 transition-colors">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}