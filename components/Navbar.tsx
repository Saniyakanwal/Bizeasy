'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Smooth scroll handler function
  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>, targetId: string) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);

    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    } else {
      // Agar kisi doosre page par hain toh home page par id ke sath redirect hoga
      window.location.href = `/#${targetId}`;
    }
  };

  return (
    <nav className="w-full absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 md:px-8 py-6 max-w-7xl mx-auto">
      {/* Top Header Logo */}
      <Link href="/" className="text-2xl font-black tracking-tight text-[#0F172A] flex items-center gap-1">
        BizEasy<span className="text-[#059669]">.</span>
      </Link>

      {/* Desktop Navigation Links */}
      <div className="hidden md:flex items-center space-x-8 text-sm font-semibold text-[#475569]">
        <a 
          href="#home" 
          onClick={(e) => handleScroll(e, 'home')} 
          className="hover:text-[#0F172A] transition"
        >
          Home
        </a>
        <a 
          href="#about" 
          onClick={(e) => handleScroll(e, 'about')} 
          className="hover:text-[#0F172A] transition"
        >
          About
        </a>
        <a 
          href="#setup" 
          onClick={(e) => handleScroll(e, 'setup')} 
          className="hover:text-[#0F172A] transition"
        >
          Setup Guide
        </a>
        <a 
          href="#contact" 
          onClick={(e) => handleScroll(e, 'contact')} 
          className="hover:text-[#0F172A] transition"
        >
          Contact
        </a>
      </div>

      {/* Action Button */}
      <div className="hidden md:block">
        <Link 
          href="/login" 
          className="px-5 py-2.5 bg-[#0F172A] text-white rounded-xl text-sm font-semibold hover:bg-[#1E293B] transition shadow-sm"
        >
          Get Started
        </Link>
      </div>

      {/* Mobile Hamburger Button */}
      <button 
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="md:hidden text-[#0F172A] p-2 focus:outline-none"
        aria-label="Toggle Menu"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          {isMobileMenuOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      {/* Mobile Dropdown Overlay */}
      {isMobileMenuOpen && (
        <div className="absolute top-full left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-slate-100 flex flex-col space-y-4 md:hidden z-50">
          <a 
            href="#home" 
            onClick={(e) => handleScroll(e, 'home')}
            className="text-sm font-semibold text-[#475569] hover:text-[#0F172A]"
          >
            Home
          </a>
          <a 
            href="#about" 
            onClick={(e) => handleScroll(e, 'about')}
            className="text-sm font-semibold text-[#475569] hover:text-[#0F172A]"
          >
            About
          </a>
          <a 
            href="#setup" 
            onClick={(e) => handleScroll(e, 'setup')}
            className="text-sm font-semibold text-[#475569] hover:text-[#0F172A]"
          >
            Setup Guide
          </a>
          <a 
            href="#contact" 
            onClick={(e) => handleScroll(e, 'contact')}
            className="text-sm font-semibold text-[#475569] hover:text-[#0F172A]"
          >
            Contact
          </a>
          <Link 
            href="/login" 
            onClick={() => setIsMobileMenuOpen(false)}
            className="w-full text-center py-2.5 bg-[#0F172A] text-white rounded-xl text-sm font-semibold shadow-sm"
          >
            Get Started
          </Link>
        </div>
      )}
    </nav>
  );
}