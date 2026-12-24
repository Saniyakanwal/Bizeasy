import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export default async function PlatformAdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const adminIds = (process.env.PLATFORM_ADMIN_USER_IDS || '')
    .split(',').map((id) => id.trim()).filter(Boolean);
  if (!adminIds.includes(user.id)) redirect('/dashboard');

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return <main className="min-h-screen bg-slate-950 p-8 text-white"><h1 className="text-2xl font-bold">Platform Admin</h1><p className="mt-4 text-amber-300">Configure SUPABASE_SERVICE_ROLE_KEY to load platform metrics.</p></main>;
  }

  const admin = createAdminClient(url, serviceKey, { auth: { persistSession: false } });
  const [profiles, orders, pending, recent] = await Promise.all([
    admin.from('profiles').select('*', { count: 'exact', head: true }),
    admin.from('orders').select('*', { count: 'exact', head: true }),
    admin.from('profiles').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    admin.from('profiles').select('id, business_name, business_slug, status').order('created_at', { ascending: false }).limit(10),
  ]);

  const metricsError = profiles.error || orders.error || pending.error || recent.error;
  if (metricsError) {
    return <main className="min-h-screen bg-slate-950 p-8 text-white"><h1 className="text-2xl font-bold">Platform Admin</h1><p className="mt-4 text-rose-300">Could not load metrics. Check database table columns and service-role access.</p></main>;
  }

  const stats = [
    { label: 'Registered businesses', value: profiles.count ?? 0 },
    { label: 'Total orders', value: orders.count ?? 0 },
    { label: 'Pending approvals', value: pending.count ?? 0 },
  ];

  return (
    <main className="min-h-screen bg-slate-950 p-6 md:p-10 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div><p className="text-sm text-emerald-400 font-semibold">BIZEASY CONTROL CENTER</p><h1 className="text-3xl font-bold mt-1">Platform Admin</h1><p className="text-slate-400 text-sm mt-2">Signed in as {user.email}</p></div>
          <a href="/dashboard" className="rounded-xl bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700">Business dashboard</a>
        </div>
        <section className="grid gap-4 md:grid-cols-3">
          {stats.map((stat) => <div key={stat.label} className="rounded-2xl border border-slate-800 bg-slate-900 p-6"><p className="text-sm text-slate-400">{stat.label}</p><p className="text-3xl font-bold mt-3">{stat.value}</p></div>)}
        </section>
        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold mb-4">Recently registered businesses</h2>
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-slate-400 border-b border-slate-800"><tr><th className="py-3 pr-4">Business</th><th className="py-3 pr-4">Store link</th><th className="py-3">Status</th></tr></thead><tbody>
            {(recent.data || []).map((profile) => <tr key={profile.id} className="border-b border-slate-800/70"><td className="py-3 pr-4">{profile.business_name || 'Unnamed business'}</td><td className="py-3 pr-4">{profile.business_slug ? <a className="text-emerald-400 hover:underline" href={`/${profile.business_slug}`}>/{profile.business_slug}</a> : '—'}</td><td className="py-3">{profile.status || 'unknown'}</td></tr>)}
          </tbody></table></div>
        </section>
      </div>
    </main>
  );
}
