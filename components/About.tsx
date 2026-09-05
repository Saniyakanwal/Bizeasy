'use client';

import React from 'react';

export default function AboutSection() {
  const features = [
    {
      icon: '📱',
      title: 'Mobile-First Experience',
      description: 'Your digital storefront looks crisp, loads blazingly fast, and is optimized for seamless customer ordering on mobile devices.',
      badgeBg: 'bg-emerald-50 text-[#059669]',
    },
    {
      icon: '💬',
      title: 'Instant WhatsApp Alerts',
      description: 'No complicated dashboards needed for orders. Get direct, formatted order notifications on WhatsApp as soon as customers buy.',
      badgeBg: 'bg-blue-50 text-blue-600',
    },
    {
      icon: '⚡',
      title: 'Zero-Code Setup',
      description: 'Customize colors, upload logos, list products, and get your live shareable link in less than 5 minutes without writing a line of code.',
      badgeBg: 'bg-purple-50 text-purple-600',
    },
  ];

  return (
    <section id="about" className="py-24 bg-white border-y border-slate-100 relative">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold tracking-widest text-[#059669] uppercase bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100">
            Why Choose BizEasy
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] tracking-tight mt-4">
            Designed to Help Small Businesses Grow
          </h2>
          <p className="mt-4 text-slate-600 text-base leading-relaxed">
            BizEasy bridges the gap between manual selling and expensive e-commerce stores. We give you a powerful micro-store without the tech headache.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="p-8 bg-[#F8FAFC] rounded-3xl border border-slate-100 hover:border-slate-200 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                <div className={`w-14 h-14 ${feature.badgeBg} rounded-2xl flex items-center justify-center text-2xl font-bold mb-6`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-[#0F172A] mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}