'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import supabase from '@/lib/supabase';

// Global reference level variable to hold the dynamic link securely across asynchronous updates
let directLogoLink: string | null = null;

export default function InitialSetup() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [businessName, setBusinessName] = useState('');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const verify = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setLoading(false);
    };
    verify();
  }, [router]);

  // Handle image upload and generate public storage asset path link
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    // Dynamic timestamp appending to ensure absolute unique naming constraints
    const fileName = `${Date.now()}-${file.name}`;
    
    const { data, error: uploadError } = await supabase.storage
      .from('logos')
      .upload(fileName, file);
    
    if (uploadError) {
      setError(`Upload Failed: ${uploadError.message}`);
      return;
    }

    if (data) {
      const { data: publicUrlData } = supabase.storage
        .from('logos')
        .getPublicUrl(data.path);
      
      // BULLETPROOF FIX: State updates synchronous nahi hoti, is liye data direct storage key index par capture karein
      directLogoLink = publicUrlData.publicUrl;
      setLogoUrl(publicUrlData.publicUrl); // React reactive preview component wrapper update ke liye
    }
  };

  // Process data directly from runtime snapshot into database rows
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push('/login');
      return;
    }

    // Capture precise url identity even if react rendering pipeline cycles late
    const finalLogoPath = directLogoLink || logoUrl;

    const payload = {
      id: user.id,
      business_name: businessName, // Match specified exact spelling on table constraints
      logo_url: finalLogoPath,      // Standard textual string url mapping instead of NULL
    };

    const { error: insertError } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' });

    if (insertError) {
      setError(`Database Sync Error: ${insertError.message}`);
      setSubmitting(false);
      return;
    }

    // Reset runtime buffer reference upon successful execution tree completion
    directLogoLink = null;
    router.push('/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="w-12 h-12 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-[#F8FAFC] p-6 flex items-center justify-center text-[#0F172A]">
      <div className="max-w-xl w-full bg-white rounded-2xl border border-slate-100 p-8 shadow-lg">
        <h2 className="text-2xl font-bold text-[#0F172A] mb-2">Setup Your Business</h2>
        <p className="text-sm text-[#475569] mb-6">Create your initial digital brand identity details.</p>
        
        {error && (
          <div className="mb-4 text-sm text-red-600 font-medium bg-red-50 p-3 rounded-lg border border-red-100">
            ⚠️ {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Logo Field */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-[#0F172A]" htmlFor="logo">Brand Logo</label>
            <input 
              id="logo" 
              type="file" 
              accept="image/*" 
              onChange={handleLogoUpload} 
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm text-[#475569] file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-[#0F172A] hover:file:bg-slate-200 transition-all cursor-pointer" 
            />
            {logoUrl && (
              <div className="mt-2 flex items-center gap-3 bg-emerald-50 border border-emerald-100 p-2 rounded-xl">
                <img src={logoUrl} alt="Preview" className="w-12 h-12 rounded-lg object-contain bg-white border border-slate-100" />
                <span className="text-xs text-emerald-700 font-semibold">✓ Logo successfully uploaded & verified!</span>
              </div>
            )}
          </div>
          
          {/* Business Name Field */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-[#0F172A]" htmlFor="businessName">Business Name</label>
            <input 
              id="businessName" 
              type="text" 
              value={businessName} 
              onChange={e => setBusinessName(e.target.value)} 
              required 
              placeholder="e.g. Crispy Crate"
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-[#0F172A] text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
            />
          </div>
          
          {/* Submit Action Button */}
          <button 
            type="submit" 
            disabled={submitting} 
            className="w-full rounded-xl bg-[#0F172A] hover:bg-[#1E293B] py-3 text-sm font-semibold text-white transition-all duration-200 shadow-md active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
          >
            {submitting ? 'Creating Workspace...' : 'Create Workspace'}
          </button>
        </form>
      </div>
    </section>
  );
}