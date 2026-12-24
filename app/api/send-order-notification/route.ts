import { NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    const { orderId } = await request.json();
    if (typeof orderId !== 'string' || !orderId) {
      return NextResponse.json({ error: 'A valid orderId is required.' }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const instanceId = process.env.ULTRAMSG_INSTANCE_ID;
    const token = process.env.ULTRAMSG_TOKEN;
    if (!supabaseUrl || !serviceRoleKey || !instanceId || !token) {
      return NextResponse.json({ success: false, notificationSent: false, message: 'Order saved; WhatsApp notification is not configured.' });
    }

    const admin = createSupabaseClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: order, error: orderError } = await admin
      .from('orders')
      .select('id, user_id, customer_name, phone_number, address, product_id, created_at')
      .eq('id', orderId)
      .maybeSingle();

    if (orderError || !order) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    // Only notify for a freshly placed order; this endpoint is intentionally public
    // because customers are not signed in at checkout.
    const createdAt = new Date(order.created_at).getTime();
    if (!Number.isFinite(createdAt) || Date.now() - createdAt > 10 * 60 * 1000) {
      return NextResponse.json({ error: 'Order notification window expired.' }, { status: 410 });
    }

    const { error: claimError } = await admin
      .from('order_notification_logs')
      .insert({ order_id: String(order.id), status: 'sending' });
    if (claimError) {
      if (claimError.code === '23505') {
        return NextResponse.json({ success: true, notificationSent: false, message: 'Notification already processed.' });
      }
      console.error('[Order notification] Could not claim notification:', claimError.message);
      return NextResponse.json({ error: 'Notification service is not ready. Apply the database migration.' }, { status: 503 });
    }

    const { data: profile, error: profileError } = await admin
      .from('profiles')
      .select('business_name, phone_number, whatsapp_number')
      .eq('id', order.user_id)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json({ error: 'Store contact details not found.' }, { status: 404 });
    }

    const phone = String(profile.whatsapp_number || profile.phone_number || '').replace(/[^0-9]/g, '');
    if (!phone) {
      return NextResponse.json({ success: false, notificationSent: false, message: 'Store WhatsApp number is missing.' });
    }

    const message = [
      '*New Order Received!*',
      '',
      `Store: ${profile.business_name || 'Store'}`,
      `Customer: ${order.customer_name || 'Customer'}`,
      `Phone: ${order.phone_number || 'N/A'}`,
      `Address: ${order.address || 'N/A'}`,
      `Order ID: ${order.id}`,
    ].join('\\n');

    const response = await fetch(`https://api.ultramsg.com/${encodeURIComponent(instanceId)}/messages/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ token, to: phone, body: message }),
    });

    if (!response.ok) {
      console.error('[UltraMsg] Notification failed:', await response.text());
      await admin.from('order_notification_logs').update({ status: 'failed' }).eq('order_id', String(order.id));
      return NextResponse.json({ success: true, notificationSent: false, message: 'Order saved; WhatsApp notification failed.' });
    }

    await admin.from('order_notification_logs').update({ status: 'sent' }).eq('order_id', String(order.id));
    return NextResponse.json({ success: true, notificationSent: true });
  } catch (error) {
    console.error('[Order notification] Error:', error);
    return NextResponse.json({ error: 'Unable to send order notification.' }, { status: 500 });
  }
}
