import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    // Never trust business identity or contact details supplied by the browser.
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, business_name, business_slug, whatsapp_number')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) {
      return NextResponse.json({ error: 'Could not load business profile.' }, { status: 500 });
    }
    if (!profile) {
      return NextResponse.json({ error: 'Business profile not found.' }, { status: 404 });
    }

    const secret = process.env.ADMIN_APPROVAL_SECRET;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (!secret || secret.length < 32 || !siteUrl) {
      return NextResponse.json(
        { error: 'Admin approval is not configured. Set a strong ADMIN_APPROVAL_SECRET (32+ characters) and NEXT_PUBLIC_SITE_URL.' },
        { status: 503 }
      );
    }

    const userId = encodeURIComponent(profile.id);
    const approvalLink = new URL('/api/approve-store', siteUrl);
    approvalLink.searchParams.set('userId', profile.id);
    approvalLink.searchParams.set('secret', secret);

    const adminPhone = process.env.ADMIN_WHATSAPP_NUMBER;
    const phoneId = process.env.WA_PHONE_NUMBER_ID;
    const token = process.env.WA_ACCESS_TOKEN;
    const businessName = profile.business_name || 'Store';
    const slug = profile.business_slug || 'store';
    const merchantPhone = profile.whatsapp_number || 'N/A';

    if (!adminPhone || !phoneId || !token) {
      return NextResponse.json({ success: true, notificationSent: false, message: 'Store saved. Admin WhatsApp credentials are not configured.' });
    }

    const customMessage =
      `👋 *NEW STORE REQUEST*\\n\\n` +
      `🏪 Store: ${businessName}\\n` +
      `📞 Phone: ${merchantPhone}\\n` +
      `🔗 Slug: /${slug}\\n\\n` +
      `⚡ APPROVE LINK:\\n${approvalLink.toString()}`;

    const response = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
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

    if (!response.ok) {
      const details = await response.text();
      console.error('[Meta WA API] Admin alert failed:', details);
      return NextResponse.json({ success: true, notificationSent: false, message: 'Store saved, but admin WhatsApp alert failed.' });
    }

    return NextResponse.json({ success: true, notificationSent: true });
  } catch (err) {
    console.error('Admin alert error:', err);
    return NextResponse.json({ error: 'Unable to send admin alert.' }, { status: 500 });
  }
}
