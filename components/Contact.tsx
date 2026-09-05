'use client';

import React, { useState } from 'react';

export default function ContactSection() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    const form = e.currentTarget;
    const formData = new FormData(form);

    // .env.local se Access Key add kar rahe hain
    formData.append(
      'access_key',
      process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || ''
    );

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setSubmitted(true);
        form.reset();
        setTimeout(() => setSubmitted(false), 6000);
      } else {
        setErrorMessage(data.message || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      setErrorMessage('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-white relative border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold tracking-widest text-[#059669] uppercase bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100">
            Get In Touch
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] tracking-tight mt-4">
            Have Questions? We're Here to Help
          </h2>
          <p className="mt-4 text-slate-600 text-base leading-relaxed">
            Whether you need help setting up your store or want a custom enterprise feature, drop us a message!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Direct Support Info Card */}
          <div className="lg:col-span-5 bg-[#F8FAFC] p-8 md:p-10 rounded-3xl border border-slate-200/80 space-y-8">
            <div>
              <h3 className="text-2xl font-bold text-[#0F172A] mb-2">
                Let's talk about your business
              </h3>
              <p className="text-slate-600 text-sm">
                Prefer direct contact? Reach out through any of these channels for quick support.
              </p>
            </div>

            <div className="space-y-6">
              {/* WhatsApp Support */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#059669] flex items-center justify-center text-xl shrink-0 font-bold">
                  💬
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#0F172A]">WhatsApp Instant Chat</h4>
                  <p className="text-xs text-slate-500 mb-1">Mon - Sat (9am - 9pm PKT)</p>
                  <a 
                    href="https://wa.me/923477212290" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-[#059669] hover:underline"
                  >
                    Chat with Support →
                  </a>
                </div>
              </div>

              {/* Email Support */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center text-xl shrink-0 font-bold">
                  ✉️
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#0F172A]">Email Us</h4>
                  <p className="text-xs text-slate-500 mb-1">For general inquiries & assistance</p>
                  <a 
                    href="mailto:kanwal0155@gmail.com" 
                    className="text-sm font-semibold text-[#0F172A] hover:underline"
                  >
                    kanwal0155@gmail.com
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200 text-xs text-slate-500">
              ⚡ Typical response time: <span className="font-semibold text-slate-700">Under 15 minutes</span>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white p-8 md:p-10 rounded-3xl border border-slate-200/80 shadow-sm">
            {submitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-[#059669] rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
                  ✓
                </div>
                <h3 className="text-2xl font-bold text-[#0F172A]">Message Sent!</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Thank you for reaching out. Our team will review your message and get back to you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {errorMessage && (
                  <div className="p-4 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-xs font-medium">
                    {errorMessage}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Your Name
                    </label>
                    <input 
                      type="text" 
                      name="name"
                      required 
                      placeholder="Saniya Kanwal" 
                      className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:border-[#059669] focus:bg-white transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Business Name
                    </label>
                    <input 
                      type="text" 
                      name="business_name"
                      required 
                      placeholder="My Store Name" 
                      className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:border-[#059669] focus:bg-white transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Email / WhatsApp
                  </label>
                  <input 
                    type="text" 
                    name="contact_info"
                    required 
                    placeholder="you@example.com or +92 3..." 
                    className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:border-[#059669] focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    How can we help?
                  </label>
                  <textarea 
                    name="message"
                    rows={4} 
                    required 
                    placeholder="Tell us about your business or question..." 
                    className="w-full px-4 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:border-[#059669] focus:bg-white transition resize-none"
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-3.5 bg-[#0F172A] text-white font-semibold rounded-xl text-sm hover:bg-[#1E293B] transition shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Send Message'
                  )}
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}