import { NextResponse } from 'next/server';
import webPush from 'web-push';

webPush.setVapidDetails(
  process.env.NEXT_PUBLIC_VAPID_SUBJECT!,
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
);

export async function POST(req: Request) {
  try {
    const { subscription, payload } = await req.json();
    await webPush.sendNotification(subscription, JSON.stringify(payload));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending push:', error);
    return NextResponse.json({ error: 'Push failed' }, { status: 500 });
  }
}