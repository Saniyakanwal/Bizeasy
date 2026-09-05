'use client';

import React from 'react';
import Link from 'next/link';

export default function Footer() {
  // Smooth scroll handler function for internal section links
  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>, targetId: string) => {
    e.preventDefault();
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', `#${targetId}`);
    } else {
      window.location.href = `/#${targetId}`;
    }
  };

  return (
    <footer className="bg-[#0F172A] text-slate-300 pt-16 pb-10 border-t border-slate-800 relative z-10">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        {/* Top Footer Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-slate-800/80">
          
          {/* Brand & Tagline Info (Spans 2 columns on Desktop) */}
          <div className="lg:col-span-2 space-y-4">
            <Link 
              href="/" 
              className="text-2xl font-black tracking-tight text-white inline-flex items-center gap-1"
            >
              BizEasy<span className="text-[#059669]">.</span>
            </Link>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Empowering local businesses, creators, and online stores to set up, manage, and scale their digital storefronts effortlessly.
            </p>

            {/* Quick Status Badge */}
            <div className="pt-2 inline-flex items-center gap-2 text-xs font-medium text-emerald-400 bg-emerald-950/50 px-3 py-1.5 rounded-full border border-emerald-800/50">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              All systems operational
            </div>
          </div>

          {/* Column 1: Navigation Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Navigation
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a 
                  href="#home" 
                  onClick={(e) => handleScroll(e, 'home')} 
                  className="hover:text-emerald-400 transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a 
                  href="#about" 
                  onClick={(e) => handleScroll(e, 'about')} 
                  className="hover:text-emerald-400 transition-colors"
                >
                  About Us
                </a>
              </li>
              <li>
                <a 
                  href="#setup" 
                  onClick={(e) => handleScroll(e, 'setup')} 
                  className="hover:text-emerald-400 transition-colors"
                >
                  Setup Guide
                </a>
              </li>
              <li>
                <a 
                  href="#contact" 
                  onClick={(e) => handleScroll(e, 'contact')} 
                  className="hover:text-emerald-400 transition-colors"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Platform Features */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="hover:text-white transition-colors cursor-pointer">Storefront Builder</li>
              <li className="hover:text-white transition-colors cursor-pointer">WhatsApp Orders</li>
              <li className="hover:text-white transition-colors cursor-pointer">Inventory Manager</li>
              <li className="hover:text-white transition-colors cursor-pointer">Analytics Dashboard</li>
            </ul>
          </div>

          {/* Column 3: Contact & Legal */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Support
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a 
                  href="mailto:support@bizeasy.com" 
                  className="text-slate-400 hover:text-emerald-400 transition-colors"
                >
                  Help Center
                </a>
              </li>
              <li>
                <Link 
                  href="/privacy" 
                  className="text-slate-400 hover:text-emerald-400 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link 
                  href="/terms" 
                  className="text-slate-400 hover:text-emerald-400 transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Credit */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} BizEasy. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Built with <span className="text-[#059669]"> Next.js & Tailwind CSS</span>
          </p>
        </div>

      </div>
    </footer>
  );
}