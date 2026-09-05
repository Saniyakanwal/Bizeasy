'use client';
import { useRouter } from 'next/navigation';

export default function Hero() {
  const router = useRouter();

  const handleCTA = () => {
    // Direct public user ko signup pipeline main bhejein bina kisi delay k
    router.push('/signup');
  };

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] overflow-hidden p-6 text-[#0F172A]">
      {/* Decorative gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-100/50 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-100/40 blur-[120px] pointer-events-none" />

      {/* Hero Section */}
      <div className="flex flex-col items-center gap-6 text-center max-w-4xl z-10 mt-12">
        <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200/60 px-4 py-1.5 rounded-full text-xs font-semibold text-[#059669] mb-2 shadow-sm">
          🚀 Powered by Automation for Local Businesses
        </div>
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-[#0F172A] leading-[1.15]">
          Run Your Business, <br />
          <span className="bg-gradient-to-r from-[#2563EB] to-[#059669] text-transparent bg-clip-text">
            On Auto-Pilot.
          </span>
        </h1>
        <p className="max-w-2xl text-base sm:text-lg text-[#475569] font-medium leading-relaxed">
          Create a unique digital catalog, automate your customer ordering flow, and track sales instantly. The ultimate toolkit built for modern brands.
        </p>
        <button
          onClick={handleCTA}
          className="px-10 py-4 bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-base rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
        >
          Digital Shop
        </button>
      </div>

      <div className="absolute bottom-6 text-xs text-[#94A3B8] font-medium z-10">
        No coding required • Setup in less than 5 minutes
      </div>
    </section>
  );
}