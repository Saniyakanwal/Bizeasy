'use client';

import React from 'react';

export default function SetupGuideSection() {
  const steps = [
    {
      number: '01',
      title: 'Create Store Profile',
      description: 'Sign up, set your business name, logo, brand colors, and claim your custom store link URL.',
      accent: 'border-emerald-500 text-[#059669]',
    },
    {
      number: '02',
      title: 'Add Your Products',
      description: 'Upload high-quality images, set prices, write descriptions, and organize items into categories.',
      accent: 'border-blue-500 text-blue-600',
    },
    {
      number: '03',
      title: 'Share & Receive Orders',
      description: 'Share your link on Instagram, WhatsApp, or Facebook. Receive instant, structured order alerts directly on WhatsApp!',
      accent: 'border-purple-500 text-purple-600',
    },
  ];

  return (
    <section id="setup" className="py-24 bg-[#F8FAFC] relative">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold tracking-widest text-[#059669] uppercase bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100">
            Easy Setup
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] tracking-tight mt-4">
            Get Your Store Live in 3 Simple Steps
          </h2>
          <p className="mt-4 text-slate-600 text-base leading-relaxed">
            No technical knowledge needed. Set up your storefront in minutes and start taking orders right away.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div 
              key={index}
              className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className={`text-3xl font-black tracking-tight ${step.accent}`}>
                    {step.number}
                  </span>
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                </div>
                
                <h3 className="text-xl font-bold text-[#0F172A] mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-100 text-xs font-semibold text-slate-400 flex items-center justify-between">
                <span>Step {index + 1} of 3</span>
                <span className="text-[#059669]">Quick Setup →</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}