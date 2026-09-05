import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const userId = body.userId || body.profile_id;
    const bussinessName = body.bussinessName || body.business_name || 'Store';
    const slug = body.slug || body.business_slug || 'store';
    const merchantPhone = body.merchantPhone || body.whatsapp_number || 'N/A';

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const secret = process.env.ADMIN_APPROVAL_SECRET || 'bizeasy_secret_123';
    const approvalLink = `${siteUrl}/api/approve-store?userId=${userId}&secret=${secret}`;

    const adminPhone = process.env.ADMIN_WHATSAPP_NUMBER || '923477212290';
    const phoneId = process.env.WA_PHONE_NUMBER_ID || '1291492514036460';
    const token = process.env.WA_ACCESS_TOKEN;

    const customMessage = 
      `👋 *NEW STORE REQUEST*\n\n` +
      `🏪 Store: ${bussinessName}\n` +
      `📞 Phone: ${merchantPhone}\n` +
      `🔗 Slug: /${slug}\n\n` +
      `⚡ APPROVE LINK:\n${approvalLink}`;

    if (phoneId && token) {
      console.log(`[Meta WA API] Dispatching alert to ${adminPhone}...`);

      // 1. First try: Text Message (Works if 24h window is open)
      const res = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: adminPhone,
          type: 'text',
          text: { preview_url: true, body: customMessage },
        }),
      });

      const responseData = await res.json();

      // 2. Fallback: Send 'hello_world' template if text message was blocked by Meta window rule
      if (!res.ok) {
        console.warn('[Meta WA API] Text dispatch blocked. Falling back to Meta Template...');
        
        await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: adminPhone,
            type: 'template',
            template: {
              name: 'hello_world',
              language: { code: 'en_US' }
            }
          }),
        });
      } else {
        console.log('✅ Custom WhatsApp alert delivered!');
      }
    }

    return NextResponse.json({ success: true, approvalLink });
  } catch (err: any) {
    console.error('Admin alert error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}