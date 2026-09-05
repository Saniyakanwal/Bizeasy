'use client';

import React from 'react';
import { Profile, ProductItem } from '@/components/ConfigureForm';

interface PhoneSimulatorProps {
  themeParams: Profile;
  item: ProductItem;
  savedProduct?: any;
  isPublishing?: boolean;
  handlePublish?: () => void;
}

export default function PhoneSimulator({
  themeParams,
  item,
}: PhoneSimulatorProps) {
  return (
    <div className="w-[320px] h-[640px] bg-slate-900 rounded-[40px] p-3 shadow-2xl border-4 border-slate-700 flex flex-col relative overflow-hidden">
      {/* Notch */}
      <div className="w-28 h-4 bg-slate-800 rounded-full mx-auto mb-2 z-10"></div>

      {/* Screen */}
      <div
        className="w-full h-full rounded-[28px] overflow-y-auto p-4 flex flex-col justify-between transition-colors duration-200"
        style={{
          backgroundColor: themeParams.bg_color_hex || '#FDF2F8',
          color: themeParams.text_color_hex || '#18181B',
        }}
      >
        {/* Header */}
        <div className="text-center space-y-2 pt-2 flex flex-col items-center">
          {/* Logo Display */}
          {themeParams.logo_url ? (
            <img
              key={themeParams.logo_url}
              src={themeParams.logo_url}
              alt={themeParams.business_name || 'Store Logo'}
              className="w-16 h-16 rounded-2xl object-cover shadow-xs border border-white/50"
            />
          ) : (
            <div className="w-16 h-16 bg-gradient-to-tr from-purple-500 to-indigo-500 text-white rounded-2xl flex items-center justify-center font-black text-xl shadow-xs">
              {themeParams.business_name ? themeParams.business_name[0]?.toUpperCase() : 'B'}
            </div>
          )}

          {/* Business Name */}
          <h2 className="text-lg font-bold tracking-tight">
            {themeParams.business_name || 'Your Store Name'}
          </h2>

          {/* Tagline */}
          {themeParams.tagline && (
            <p className="text-[10px] font-semibold opacity-70 uppercase tracking-wider">
              {themeParams.tagline}
            </p>
          )}
        </div>

        {/* Product Card */}
        <div className="my-auto my-3">
          <div
            className="rounded-2xl p-3 shadow-sm border border-black/5 transition-all"
            style={{
              backgroundColor: themeParams.card_color_hex || '#FFFFFF',
            }}
          >
            {item.image_url && (
              <img
                src={item.image_url}
                alt={item.title || 'Product Image'}
                className="w-full h-36 object-cover rounded-xl mb-2.5"
              />
            )}
            <div className="flex items-center justify-between gap-2 mb-1">
              <h3 className="text-xs font-bold truncate">
                {item.title || 'Product Title'}
              </h3>
              <span className="text-xs font-black bg-purple-100 text-purple-700 px-2 py-0.5 rounded-md font-mono">
                Rs. {item.price || '0'}
              </span>
            </div>
            <p className="text-[11px] opacity-75 line-clamp-2 leading-relaxed">
              {item.description || 'Product description preview will show here.'}
            </p>
          </div>
        </div>

        {/* Order Button */}
        <div className="pt-2">
          
          {themeParams.payment_terms_policy && (
            <p className="text-[9px] text-center mt-1.5 opacity-60">
              {themeParams.payment_terms_policy}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}