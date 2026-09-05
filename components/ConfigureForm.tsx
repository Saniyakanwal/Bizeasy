'use client';

import React, { useState } from 'react';
import supabase from '@/lib/supabase';

export interface Profile {
  id: string;
  business_name: string;
  whatsapp_number?: string; // 👈 Contact Number
  logo_url: string | null;
  bg_color_hex: string;
  text_color_hex: string;
  card_color_hex: string;
  payment_terms_policy: string;
  business_slug?: string;
  tagline?: string;
  status?: string;
}

export interface ProductItem {
  image_url: string;
  title: string;
  description: string;
  price: string;
}

interface ConfiguratorFormProps {
  themeParams: Profile;
  setThemeParams: React.Dispatch<React.SetStateAction<Profile>>;
  item: ProductItem;
  setItem: React.Dispatch<React.SetStateAction<ProductItem>>;
  handleLogoFileChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  uploadingLogoProp?: boolean;
  handleImageFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  uploadingItemPic: boolean;
  handleItemSubmit?: (e: React.FormEvent) => void;
  onSaveAndRequestApproval: () => void;
  isSubmitting?: boolean;
}

export default function ConfiguratorForm({
  themeParams,
  setThemeParams,
  item,
  setItem,
  handleLogoFileChange,
  uploadingLogoProp,
  handleImageFileChange,
  uploadingItemPic,
  handleItemSubmit,
  onSaveAndRequestApproval,
  isSubmitting = false,
}: ConfiguratorFormProps) {
  const [internalUploadingLogo, setInternalUploadingLogo] = useState(false);

  const handleInternalLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setInternalUploadingLogo(true);
      const fileExt = file.name.split('.').pop();
      const filePath = `logos/${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('logos')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('logos')
        .getPublicUrl(filePath);

      setThemeParams((prev) => ({
        ...prev,
        logo_url: data.publicUrl,
      }));
    } catch (err: any) {
      console.error('Logo upload error:', err.message);
      alert('Failed to upload logo.');
    } finally {
      setInternalUploadingLogo(false);
    }
  };

  const isUploadingLogo = uploadingLogoProp ?? internalUploadingLogo;
  const activeLogoHandler = handleLogoFileChange || handleInternalLogoUpload;

  return (
    <div className="w-full lg:w-1/2 h-full overflow-y-auto p-6 bg-white border-r border-slate-200 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Store Setup Engine</h1>
        <p className="text-xs text-slate-500 mt-1">
          Apne store ki details, contact, aur first product add karke store live karein.
        </p>
      </div>

      {/* Business Details */}
      <div className="space-y-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
        <h2 className="text-sm font-bold text-slate-800">Store Details 🏪</h2>

        {/* Logo File Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Store Logo 🖼️
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={activeLogoHandler}
            disabled={isUploadingLogo}
            className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100 cursor-pointer disabled:opacity-50"
          />
          {isUploadingLogo && (
            <span className="text-[10px] text-purple-600 font-medium mt-1 block">
              Uploading logo... ⏳
            </span>
          )}
        </div>

        {/* Business Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Business Name
          </label>
          <input
            type="text"
            value={themeParams.business_name || ''}
            onChange={(e) =>
              setThemeParams((prev) => ({ ...prev, business_name: e.target.value }))
            }
            placeholder="e.g. Crispy Crate"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Contact / WhatsApp Number (For Admin Alerts) */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Owner Contact / WhatsApp Number 📱
          </label>
          <input
            type="text"
            value={themeParams.whatsapp_number || ''}
            onChange={(e) =>
              setThemeParams((prev) => ({ ...prev, whatsapp_number: e.target.value }))
            }
            placeholder="e.g. 923001234567"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500 font-mono"
          />
          <p className="text-[10px] text-slate-400 mt-1">
            Yeh number store verification notifications aur admin alerts ke liye istemal hoga.
          </p>
        </div>

        {/* Tagline */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Tagline
          </label>
          <input
            type="text"
            value={themeParams.tagline || ''}
            onChange={(e) =>
              setThemeParams((prev) => ({ ...prev, tagline: e.target.value }))
            }
            placeholder="e.g. FRESHLY HOME MADE"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Payment Policy */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Payment Policy
          </label>
          <input
            type="text"
            value={themeParams.payment_terms_policy || ''}
            onChange={(e) =>
              setThemeParams((prev) => ({ ...prev, payment_terms_policy: e.target.value }))
            }
            placeholder="e.g. 50% advance payment required"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* Theme Colors */}
      <div className="space-y-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
        <h2 className="text-sm font-bold text-slate-800">Theme Colors 🎨</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1.5 p-3 bg-white rounded-xl border border-slate-200">
            <label className="text-xs font-bold text-slate-700">Background Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={themeParams.bg_color_hex || '#FDF2F8'}
                onChange={(e) =>
                  setThemeParams((prev) => ({ ...prev, bg_color_hex: e.target.value }))
                }
                className="w-9 h-9 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
              />
              <input
                type="text"
                value={themeParams.bg_color_hex || '#FDF2F8'}
                onChange={(e) =>
                  setThemeParams((prev) => ({ ...prev, bg_color_hex: e.target.value }))
                }
                className="w-full text-xs font-mono uppercase px-2 py-1.5 border rounded-lg"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 p-3 bg-white rounded-xl border border-slate-200">
            <label className="text-xs font-bold text-slate-700">Text Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={themeParams.text_color_hex || '#18181B'}
                onChange={(e) =>
                  setThemeParams((prev) => ({ ...prev, text_color_hex: e.target.value }))
                }
                className="w-9 h-9 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
              />
              <input
                type="text"
                value={themeParams.text_color_hex || '#18181B'}
                onChange={(e) =>
                  setThemeParams((prev) => ({ ...prev, text_color_hex: e.target.value }))
                }
                className="w-full text-xs font-mono uppercase px-2 py-1.5 border rounded-lg"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 p-3 bg-white rounded-xl border border-slate-200">
            <label className="text-xs font-bold text-slate-700">Card Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={themeParams.card_color_hex || '#FFFFFF'}
                onChange={(e) =>
                  setThemeParams((prev) => ({ ...prev, card_color_hex: e.target.value }))
                }
                className="w-9 h-9 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
              />
              <input
                type="text"
                value={themeParams.card_color_hex || '#FFFFFF'}
                onChange={(e) =>
                  setThemeParams((prev) => ({ ...prev, card_color_hex: e.target.value }))
                }
                className="w-full text-xs font-mono uppercase px-2 py-1.5 border rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Product Item Form */}
      <div className="space-y-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
        <h2 className="text-sm font-bold text-slate-800">First Product Details 🍔</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Item Title</label>
            <input
              type="text"
              value={item.title}
              onChange={(e) => setItem((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="e.g. Zinger Burger"
              className="w-full px-3 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Price (PKR)</label>
              <input
                type="text"
                value={item.price}
                onChange={(e) => setItem((prev) => ({ ...prev, price: e.target.value }))}
                placeholder="e.g. 450"
                className="w-full px-3 py-2 text-sm bg-white border rounded-xl font-mono focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Item Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                disabled={uploadingItemPic}
                className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100 cursor-pointer disabled:opacity-50"
              />
              {uploadingItemPic && (
                <span className="text-[10px] text-purple-600 font-medium mt-1 block">
                  Uploading image... ⏳
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={item.description}
              onChange={(e) => setItem((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Crispy fried chicken thigh with spicy mayo..."
              className="w-full px-3 py-2 text-sm bg-white border rounded-xl focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onSaveAndRequestApproval}
          disabled={isSubmitting || uploadingItemPic || isUploadingLogo}
          className="w-full py-3.5 px-4 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <span>Deploying Store... ⏳</span>
          ) : (
            <span>Deploy Store & Request Approval 🚀</span>
          )}
        </button>
      </div>
    </div>
  );
}