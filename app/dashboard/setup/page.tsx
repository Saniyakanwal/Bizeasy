'use client';

import React, { useState, useEffect } from 'react';
import supabase from '@/lib/supabase';
import ConfigureForm, { Profile, ProductItem } from '@/components/ConfigureForm';
import PhoneSimulator from '@/components/PhoneSimulator';
import ActionModals from '@/components/ActionModals';

export default function SetupEngine() {
  const [themeParams, setThemeParams] = useState<Profile>({
    id: '',
    business_name: '',
    logo_url: null,
    bg_color_hex: '#FDF2F8',
    text_color_hex: '#18181B',
    card_color_hex: '#FFFFFF',
    payment_terms_policy: '',
    business_slug: '',
    tagline: '',
    status: 'draft',
  });

  const [item, setItem] = useState<ProductItem>({
    title: 'Zinger Burger',
    price: '450',
    description: 'Crispy fried chicken thigh with spicy mayo and lettuce.',
    image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
  });

  const [uploadingItemPic, setUploadingItemPic] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);
  const [successPanel, setSuccessPanel] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadInitialProfile() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (profileData) {
          setThemeParams((prev) => ({
            ...prev,
            id: profileData.id || prev.id,
            business_name: profileData.business_name || prev.business_name,
            logo_url: profileData.logo_url ?? prev.logo_url,
            business_slug: profileData.business_slug || prev.business_slug,
            tagline: profileData.tagline || prev.tagline,
            status: profileData.status || prev.status,
            bg_color_hex: profileData.bg_color_hex || prev.bg_color_hex,
            text_color_hex: profileData.text_color_hex || prev.text_color_hex,
            card_color_hex: profileData.card_color_hex || prev.card_color_hex,
            payment_terms_policy: profileData.payment_terms_policy || prev.payment_terms_policy,
          }));
        } else {
          setThemeParams((prev) => ({ ...prev, id: user.id }));
        }
      } catch (err) {
        console.error('Failed to load initial profile:', err);
      }
    }

    loadInitialProfile();
  }, []);

  const generatedLink = typeof window !== 'undefined' 
    ? `${window.location.origin}/${themeParams.business_slug || 'my-store'}`
    : `https://yourdomain.com/${themeParams.business_slug || 'my-store'}`;

  useEffect(() => {
    if (!themeParams.id) return;

    const channel = supabase
      .channel(`profile-approval-${themeParams.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${themeParams.id}`,
        },
        (payload: any) => {
          const updatedProfile = payload.new as Profile;
          if (updatedProfile.status === 'approved' || updatedProfile.status) {
            setVerificationPending(false);
            setSuccessPanel(true);
            setThemeParams((prev) => ({ ...prev, status: 'approved' }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [themeParams.id]);

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingLogo(true);
      const fileExt = file.name.split('.').pop();
      const filePath = `logos/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('logos')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('logos')
        .getPublicUrl(filePath);

      const freshLogoUrl = publicUrlData.publicUrl;

      setThemeParams((prev) => ({
        ...prev,
        logo_url: freshLogoUrl,
      }));

      if (themeParams.id) {
        await supabase
          .from('profiles')
          .update({ logo_url: freshLogoUrl })
          .eq('id', themeParams.id);
      }

    } catch (err: any) {
      console.error('Logo upload failed:', err.message);
      alert(`Failed to upload logo: ${err.message}`);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingItemPic(true);
      const fileExt = file.name.split('.').pop();
      const filePath = `product-images/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('products')
        .getPublicUrl(filePath);

      setItem((prev) => ({ ...prev, image_url: publicUrlData.publicUrl }));
    } catch (err: any) {
      console.error('Image upload failed:', err.message);
      alert(`Failed to upload product image: ${err.message}`);
    } finally {
      setUploadingItemPic(false);
    }
  };

  const handleItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const handleSaveAndRequestApproval = async () => {
    try {
      setIsSubmitting(true);

      let activeUserId = themeParams.id;
      if (!activeUserId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          activeUserId = user.id;
        } else {
          alert('User session not found. Please log in again.');
          return;
        }
      }

      const fallbackSlug = (themeParams.business_name || 'store')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');

      const computedSlug = themeParams.business_slug || fallbackSlug;

      const profilePayload = {
        id: activeUserId,
        business_name: themeParams.business_name || null,
        whatsapp_number: themeParams.whatsapp_number || null,
        logo_url: themeParams.logo_url || null,
        business_slug: computedSlug,
        tagline: themeParams.tagline || null,
        payment_terms_policy: themeParams.payment_terms_policy || null,
        bg_color_hex: themeParams.bg_color_hex || '#FDF2F8',
        text_color_hex: themeParams.text_color_hex || '#18181B',
        card_color_hex: themeParams.card_color_hex || '#FFFFFF',
        status: 'pending',
      };

      const { error: profileError } = await supabase
        .from('profiles')
        .upsert(profilePayload);

      if (profileError) {
        throw new Error(`Profile Save Error: ${profileError.message}`);
      }

      if (item.title && item.title.trim() !== '') {
        const productPayload = {
          profile_id: activeUserId,
          item_name: item.title,
          price: item.price ? item.price.toString() : '0',
          description: item.description || '',
          image_url: item.image_url || '',
        };

        const { error: productError } = await supabase
          .from('products')
          .upsert(productPayload);

        if (productError) {
          throw new Error(`Product Save Error: ${productError.message}`);
        }
      }

      await fetch('/api/send-admin-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile_id: activeUserId,
          business_name: themeParams.business_name,
          whatsapp_number: themeParams.whatsapp_number,
          business_slug: computedSlug,
          logo_url: themeParams.logo_url,
        }),
      }).catch((err) => console.log('Admin alert route pending integration'));

      setThemeParams((prev) => ({ 
        ...prev, 
        id: activeUserId,
        business_slug: computedSlug, 
        status: 'pending' 
      }));
      setVerificationPending(true);

    } catch (err: any) {
      console.error('Error deploying store:', err);
      alert(`Error saving store details: ${err.message || 'Check console logs'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    // Responsive outer wrapper (Desktop par fixed height, Mobile par scrollable stack)
    <div className="flex flex-col lg:flex-row min-h-screen lg:h-screen w-full bg-slate-100 overflow-y-auto lg:overflow-hidden">
      
      {/* 1. Form Section (Mobile: Order-1 / Top, Desktop: Left 50% scrollable panel) */}
      <div className="w-full lg:w-1/2 h-auto lg:h-full lg:overflow-y-auto p-4 md:p-6 lg:p-8 order-1">
        <ConfigureForm
          themeParams={themeParams}
          setThemeParams={setThemeParams}
          item={item}
          setItem={setItem}
          handleLogoFileChange={handleLogoFileChange}
          uploadingLogoProp={uploadingLogo}
          handleImageFileChange={handleImageFileChange}
          uploadingItemPic={uploadingItemPic}
          handleItemSubmit={handleItemSubmit}
          onSaveAndRequestApproval={handleSaveAndRequestApproval}
          isSubmitting={isSubmitting}
        />
      </div>

      {/* 2. Live Simulator Section (Mobile: Order-2 / Bottom with min-height, Desktop: Right 50% fixed panel) */}
      <div className="w-full lg:w-1/2 min-h-[550px] lg:h-full flex items-center justify-center p-4 md:p-6 bg-slate-900/5 backdrop-blur-xs relative order-2">
        <div className="absolute top-4 right-4 bg-slate-900 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-xs tracking-wider uppercase z-10">
          Live Store Preview 📱
        </div>

        <PhoneSimulator
          themeParams={themeParams}
          item={item}
        />
      </div>

      <ActionModals
        verificationPending={verificationPending}
        successPanel={successPanel}
        setSuccessPanel={setSuccessPanel}
        generatedLink={generatedLink}
        handleCopyLink={handleCopyLink}
        copied={copied}
        onConfirmSent={() => setVerificationPending(false)}
      />
    </div>
  );
}