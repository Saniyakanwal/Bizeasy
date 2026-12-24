import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    // 1. Webhook Security Authorization Check
    const webhookSecret = process.env.SUPABASE_WEBHOOK_SECRET;
    const authHeader = request.headers.get('x-webhook-secret') || request.headers.get('authorization');

    // Fail closed: never accept unsigned webhook calls when the secret is missing.
    if (!webhookSecret || authHeader !== webhookSecret && authHeader !== `Bearer ${webhookSecret}`) {
      console.warn('[Webhook] Unauthorized webhook call attempt blocked.');
      return NextResponse.json({ error: 'Unauthorized webhook call' }, { status: 401 });
    }

    const body = await request.json();

    // Supabase Webhook passes current row in 'record' and previous row state in 'old_record'
    const record = body.record || body;
    const oldRecord = body.old_record || {};

    // 2. Guard Check: Status must transition to 'approved' freshly
    const isNowApproved = record && record.status?.toLowerCase() === 'approved';
    const wasAlreadyApproved = oldRecord && oldRecord.status?.toLowerCase() === 'approved';

    if (isNowApproved && !wasAlreadyApproved && record.whatsapp_number) {
      
      // 3. Fallbacks for column typos (bussiness vs business)
      const storeName = record.business_name || record.bussiness_name || 'Store';
      const storeSlug = record.business_slug || record.bussiness_slug || 'my-store';

      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
      const liveLink = `${siteUrl}/${storeSlug}`;

      // 4. Robust Phone Number Formatting (Handles 03xx, 3xx, and +92xx)
      let rawPhone = String(record.whatsapp_number).trim().replace(/[^0-9]/g, '');
      
      if (rawPhone.startsWith('03')) {
        rawPhone = '92' + rawPhone.slice(1);
      } else if (rawPhone.startsWith('3') && rawPhone.length === 10) {
        rawPhone = '92' + rawPhone;
      }

      const whatsappMessage = 
        `🎉 *CONGRATULATIONS! YOUR STORE IS NOW LIVE!*\n\n` +
        `🏪 *Store Name:* ${storeName}\n` +
        `🔗 *Your Live Link:* ${liveLink}\n\n` +
        `You can share this link with your customers. Best of luck with your business! 🚀`;

      const openclawUrl = process.env.OPENCLAW_API_URL || 'http://localhost:18789';
      const openclawToken = process.env.OPENCLAW_API_TOKEN;

      console.log(`[Webhook] Dispatching OpenClaw notification to ${rawPhone}...`);

      // 5. Send WhatsApp message via OpenClaw API
      const res = await fetch(`${openclawUrl}/api/v1/messages/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(openclawToken ? { 'Authorization': `Bearer ${openclawToken}` } : {})
        },
        body: JSON.stringify({
          to: rawPhone,
          message: whatsappMessage
        })
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error("[Webhook] OpenClaw message dispatch failed:", errorText);
        return NextResponse.json({ error: 'OpenClaw API dispatch failed', details: errorText }, { status: 502 });
      }

      console.log(`[Webhook] WhatsApp approval sent successfully to ${rawPhone}!`);
    } else {
      console.log("[Webhook] Ignored: Record is not freshly approved.");
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('[Webhook Error] Approval notification error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}