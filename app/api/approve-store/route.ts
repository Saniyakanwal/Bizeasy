import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// 1. GET: Admin Confirm Screen Show Karega
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  const secret = searchParams.get('secret');

  const EXPECTED_SECRET = process.env.ADMIN_APPROVAL_SECRET || 'bizeasy_secret_123';

  if (secret !== EXPECTED_SECRET) {
    return NextResponse.json({ error: 'Unauthorized key' }, { status: 401 });
  }

  if (!userId) {
    return NextResponse.json({ error: 'Missing userId parameter' }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: 'Missing Supabase keys' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('business_name, status')
    .eq('id', userId)
    .single();

  if (error || !profile) {
    return NextResponse.json({ error: `Store profile not found for ID: ${userId}` }, { status: 404 });
  }

  const safeBusinessName = escapeHtml(profile.business_name || 'Store');
  const safeUserId = escapeHtml(userId);
  const isAlreadyApproved = profile.status === 'approved';

  const confirmationHtml = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Approve Store</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body class="bg-slate-950 text-white min-h-screen flex items-center justify-center p-4">
        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
          <div class="w-16 h-16 bg-blue-500/10 text-blue-400 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
            🏪
          </div>
          <h1 class="text-2xl font-bold mb-2">${safeBusinessName}</h1>
          <p class="text-slate-400 text-sm mb-6">
           Do you want to approve and activate this store?
          </p>

          ${
            isAlreadyApproved
              ? `<div class="bg-emerald-500/10 text-emerald-400 p-3 rounded-xl border border-emerald-500/20 text-sm mb-4">
                  ✅ This store is pre-approved.
                 </div>`
              : `<form action="" method="POST">
                  <input type="hidden" name="userId" value="${safeUserId}" />
                  <input type="hidden" name="secret" value="${escapeHtml(secret || '')}" />
                  <button type="submit" class="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 px-6 rounded-xl transition duration-200 shadow-lg shadow-emerald-500/20 mb-3 cursor-pointer">
                    🚀 Confirm & Approve Store
                  </button>
                 </form>`
          }

          <div class="bg-slate-800 p-3 rounded-lg text-xs font-mono text-slate-400 border border-slate-700 break-all">
            ID: ${safeUserId}
          </div>
        </div>
      </body>
    </html>
  `;

  return new NextResponse(confirmationHtml, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

// 2. POST: Store Approve Hoga Aur Direct Free WhatsApp Send Button Dikhayega
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const userId = formData.get('userId')?.toString();
    const secret = formData.get('secret')?.toString();

    const EXPECTED_SECRET = process.env.ADMIN_APPROVAL_SECRET || 'bizeasy_secret_123';

    if (secret !== EXPECTED_SECRET) {
      return NextResponse.json({ error: 'Unauthorized key' }, { status: 401 });
    }

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId parameter' }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: 'Missing Supabase keys' }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

    // Supabase DB update
    const { data, error } = await supabase
      .from('profiles')
      .update({ status: 'approved' })
      .eq('id', userId)
      .select();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    }

    const approvedStore = data[0];
    const rawPhone = approvedStore.whatsapp_number;
    const storeName = approvedStore.business_name || 'Store';
    const storeSlug = approvedStore.business_slug || approvedStore.bussiness_slug || '';

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const liveLink = storeSlug ? `${siteUrl}/${storeSlug}` : siteUrl;

    // Direct WhatsApp Link (No Third-Party API Needed)
    let whatsappUrl = '';
    if (rawPhone) {
      let formattedPhone = String(rawPhone).trim().replace(/[^0-9]/g, '');
      if (formattedPhone.startsWith('03')) {
        formattedPhone = '92' + formattedPhone.slice(1);
      }
      
      const textMessage = `🎉 Mubarak ho! Aapka store *${storeName}* approve ho gaya hai aur ab live hai! 🚀\n\n🔗 *Live Link:* ${liveLink}`;
      whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(textMessage)}`;
    }

    const safeBusinessName = escapeHtml(storeName);
    const safeUserId = escapeHtml(userId);

    const successHtml = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <title>Store Approved!</title>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="bg-slate-950 text-white min-h-screen flex items-center justify-center p-4">
          <div class="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
            <div class="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
              🎉
            </div>
            <h1 class="text-2xl font-bold mb-2">Store Approved & Live!</h1>
            <p class="text-slate-400 text-sm mb-6">
              <span class="font-semibold text-white">${safeBusinessName}</span> is now live.
            </p>

            ${
              whatsappUrl
                ? `<a href="${whatsappUrl}" target="_blank" class="block w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 px-6 rounded-xl transition duration-200 shadow-lg shadow-emerald-500/20 mb-4 text-center">
                    💬 Click to Send WhatsApp Message
                   </a>`
                : `<p class="text-amber-400 text-xs mb-4">⚠️ User ka whatsapp_number nahi mila.</p>`
            }

            <div class="bg-slate-800 p-3 rounded-lg text-xs font-mono text-emerald-400 border border-slate-700 break-all">
              ID: ${safeUserId}
            </div>
          </div>
        </body>
      </html>
    `;

    return new NextResponse(successHtml, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}