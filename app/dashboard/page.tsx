'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import supabase from '@/lib/supabase';
import AddProductModal from '@/components/AddProduct';

function Counter({ label, value }: { label: string; value: number }) {
  return (
    <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm text-center">
      <p className="text-sm text-[#475569]">{label}</p>
      <p className="text-2xl font-bold text-[#0F172A]">{value}</p>
    </div>
  );
}

// TypeScript V5 BufferSource Type Safe Converter
function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> | null {
  try {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    
    // Direct ArrayBuffer instance to satisfy TS strict typing
    const buffer = new ArrayBuffer(rawData.length);
    const outputArray = new Uint8Array(buffer);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  } catch (err) {
    console.error('Invalid VAPID key encoding:', err);
    return null;
  }
}

interface Profile {
  id: string;
  business_name: string;
  logo_url: string | null;
}

interface Order {
  id: string;
  product_id: string;
  customer_name: string;
  phone_number: string;
  address: string;
  status: string;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ownerId, setOwnerId] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showAddItem, setShowAddItem] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Notification Permission State
  const [pushStatus, setPushStatus] = useState<NotificationPermission | 'unsupported'>('default');

  // Audio Playback
  const playOrderSound = useCallback(() => {
    try {
      const audio = new Audio('/sounds/notification.mp3');
      audio.play().catch(() => {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      });
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }, []);

  const playSoundRef = useRef(playOrderSound);
  useEffect(() => {
    playSoundRef.current = playOrderSound;
  }, [playOrderSound]);

  // Sync Push Notification State
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPushStatus(Notification.permission);
    } else {
      setPushStatus('unsupported');
    }
  }, []);

  // Keyboard Shortcuts (Escape Key)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedOrder(null);
        setShowProfileMenu(false);
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fetch Initial Data
  useEffect(() => {
    async function init() {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
          router.push('/login');
          return;
        }

        setOwnerId(user.id);
        const [profRes, ordRes] = await Promise.all([
          supabase.from('profiles').select('id, business_name, logo_url').eq('id', user.id).maybeSingle(),
          supabase.from('orders').select('id, product_id, customer_name, phone_number, address, status, created_at, updated_at, user_id').eq('user_id', user.id).order('created_at', { ascending: false }),
        ]);

        if (profRes.error) throw profRes.error;
        if (ordRes.error) throw ordRes.error;

        if (profRes.data) {
          setProfile({
            id: profRes.data.id,
            business_name: profRes.data.business_name || 'My Business',
            logo_url: profRes.data.logo_url || null,
          });
        }

        setOrders((ordRes.data as Order[]) || []);
      } catch (e) {
        console.error('Initialization error:', e);
        setErrorMsg('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [router]);

  // Realtime Supabase Subscription: listen only to this business's orders.
  useEffect(() => {
    if (!ownerId) return;

    const channel = supabase
      .channel(`orders:${ownerId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders', filter: `user_id=eq.${ownerId}` }, (payload) => {
        const newOrder = payload.new as Order;
        if (!newOrder || newOrder.user_id !== ownerId) return;

        if (payload.eventType === 'INSERT') {
          playSoundRef.current();

          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Naya Order Aaya! 🛒', {
              body: `Customer: ${newOrder.customer_name || 'Customer'}`,
              icon: '/icon.png',
            });
          }
        }

        setOrders((prev) => {
          const idx = prev.findIndex((o) => o.id === newOrder.id);
          if (idx !== -1) {
            const updated = [...prev];
            updated[idx] = newOrder;
            return updated;
          }
          return [newOrder, ...prev];
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [ownerId]);

  // Web Push Subscription Logic
  const handlePushToggle = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      alert('Aap ke browser mein Web Push Notifications supported nahi hain.');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setPushStatus(permission);

      if (permission === 'granted') {
        const reg = await navigator.serviceWorker.register('/sw.js');
        const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
        if (!vapidPublicKey) {
          console.error('NEXT_PUBLIC_VAPID_PUBLIC_KEY missing in environment variables.');
          return;
        }

        const applicationServerKey = urlBase64ToUint8Array(vapidPublicKey);
        if (!applicationServerKey) return;

        const subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          // Explicit BufferSource casting prevents TS generic mismatch
          applicationServerKey: applicationServerKey as BufferSource,
        });

        if (profile?.id) {
          await supabase.from('push_subscriptions').upsert(
            { user_id: profile.id, subscription: JSON.stringify(subscription) },
            { onConflict: 'user_id' }
          );
          alert('Notifications enable ho gaye hain!');
        }
      } else if (permission === 'denied') {
        alert('Notifications Blocked hain! Browser settings se is site ke permissions allow karein.');
      }
    } catch (err) {
      console.error('Push Subscription Error:', err);
    }
  };

  const handleMarkDelivered = async (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'Delivered' } : o))
    );

    try {
      if (!profile?.id) throw new Error('Business profile not loaded.');
      const { error } = await supabase.from('orders').update({ status: 'Delivered' }).eq('id', orderId).eq('user_id', profile.id);
      if (error) throw error;
    } catch (e) {
      console.error('Mark as delivered failed:', e);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'Pending' } : o))
      );
    }
  };

  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
  const totalCount = orders.length;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const getCleanAddress = (rawAddress: string) => {
    if (!rawAddress) return 'N/A';
    return rawAddress.split('|')[0].trim();
  };

  const getItemNameFromAddress = (rawAddress: string) => {
    if (!rawAddress || !rawAddress.includes('|')) return 'Order Item Details N/A';
    const parts = rawAddress.split('|');
    return parts.length > 1 ? parts[1].replace(/Order Items:/i, '').trim() : 'Order Item Details N/A';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="w-12 h-12 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A] relative overflow-x-hidden">
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-sm transition-opacity"
        />
      )}

      {/* Sidebar Navigation */}
      <nav className={`
        fixed lg:static top-0 left-0 bottom-0 z-50
        w-64 bg-white border-r border-slate-200 p-6 flex flex-col
        transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            {profile?.logo_url ? (
              <img
                src={profile.logo_url}
                alt="Logo"
                className="w-10 h-10 rounded-xl border border-slate-100 object-cover shadow-sm"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            ) : (
              <div className="w-10 h-10 bg-gradient-to-br from-slate-800 to-slate-900 text-white rounded-xl flex items-center justify-center text-sm font-black shadow-sm">
                {profile?.business_name ? profile.business_name[0].toUpperCase() : 'B'}
              </div>
            )}
            <span className="font-bold text-[#0F172A] truncate max-w-[130px]">
              {profile?.business_name}
            </span>
          </div>

          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-slate-600 font-bold text-xl">
            ✕
          </button>
        </div>

        <a href="/dashboard" className="mb-4 text-[#0F172A] font-semibold text-sm bg-slate-50 p-2.5 rounded-xl">Dashboard</a>
        <a href="/dashboard/setup" className="mb-4 text-[#475569] hover:text-[#0F172A] font-medium text-sm p-2.5">Setup</a>

        {/* Dynamic Notification Controller */}
        <div className="mb-4 p-2.5 rounded-xl border border-slate-100 bg-slate-50">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-slate-600">Notifications</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
              pushStatus === 'granted' ? 'bg-emerald-100 text-emerald-700' :
              pushStatus === 'denied' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {pushStatus === 'granted' ? 'Allowed' : pushStatus === 'denied' ? 'Blocked' : 'Off'}
            </span>
          </div>
          <button
            onClick={handlePushToggle}
            className="w-full text-left text-xs font-semibold text-blue-600 hover:underline pt-1"
          >
            {pushStatus === 'granted' ? '🔔 Re-sync Alerts' : pushStatus === 'denied' ? '⚙️ How to Unblock' : '🔔 Allow Notifications'}
          </button>
        </div>

        <button onClick={handleLogout} className="mt-auto text-sm text-red-600 text-left font-medium p-2.5">Logout</button>
      </nav>

      {/* Main Content Workspace */}
      <main className="flex-1 p-4 md:p-8 w-full max-w-full overflow-x-hidden">
        <div className="flex justify-between items-center mb-6 relative bg-white lg:bg-transparent p-4 lg:p-0 rounded-2xl border border-slate-100 lg:border-none shadow-sm lg:shadow-none">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-[#0F172A] p-1.5 focus:outline-none">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="hidden lg:flex items-center space-x-3">
            {profile?.logo_url ? (
              <img src={profile.logo_url} alt="Logo" className="w-8 h-8 rounded-lg border border-slate-100 object-cover shadow-sm" />
            ) : (
              <div className="w-8 h-8 bg-gradient-to-br from-slate-800 to-slate-900 text-white rounded-lg flex items-center justify-center text-xs font-black shadow-sm">
                {profile?.business_name ? profile.business_name[0].toUpperCase() : 'B'}
              </div>
            )}
            <span className="font-medium text-[#0F172A] text-sm">{profile?.business_name}</span>
          </div>

          <div className="relative">
            <button onClick={() => setShowProfileMenu(!showProfileMenu)} className="text-sm font-medium text-[#475569] hover:text-[#0F172A] flex items-center gap-1">
              Profile ▼
            </button>
            {showProfileMenu && (
              <div className="absolute right-0 top-8 w-36 bg-white border border-slate-200 rounded-xl shadow-lg z-30 p-1">
                <a href="/dashboard/setup" className="block px-4 py-2 text-sm text-[#475569] hover:bg-[#F8FAFC] rounded-lg">Setup</a>
                <a href="/dashboard" className="block px-4 py-2 text-sm text-[#475569] hover:bg-[#F8FAFC] rounded-lg">Dashboard</a>
              </div>
            )}
          </div>
        </div>

        <header className="flex flex-row justify-between items-center mb-6 gap-4">
          <h1 className="text-2xl md:text-3xl font-bold text-[#0F172A]">Dashboard</h1>
          <button onClick={() => setShowAddItem(true)} className="px-3.5 py-2 md:px-4 md:py-2 bg-[#0F172A] text-white rounded-xl hover:bg-[#1E293B] transition font-semibold text-xs md:text-sm shadow-sm whitespace-nowrap">
            Add Item +
          </button>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <Counter label="Pending Orders" value={pendingCount} />
          <Counter label="Delivered Orders" value={deliveredCount} />
          <Counter label="Total Orders" value={totalCount} />
        </div>

        <section>
          <h2 className="text-lg md:text-xl font-semibold text-[#0F172A] mb-4">Recent Orders</h2>
          {orders.length === 0 ? (
            <p className="text-[#475569] text-sm">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-100 shadow-sm bg-white">
              <table className="min-w-full text-left">
                <thead className="bg-[#F8FAFC] border-b border-slate-100">
                  <tr>
                    <th className="px-4 py-3 md:px-6 md:py-3 text-xs font-semibold uppercase tracking-wider text-[#475569]">ID</th>
                    <th className="px-4 py-3 md:px-6 md:py-3 text-xs font-semibold uppercase tracking-wider text-[#475569]">Customer</th>
                    <th className="px-4 py-3 md:px-6 md:py-3 text-xs font-semibold uppercase tracking-wider text-[#475569]">Status</th>
                    <th className="px-4 py-3 md:px-6 md:py-3 text-xs font-semibold uppercase tracking-wider text-[#475569]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/50 transition">
                      <td className="px-4 py-4 md:px-6 md:py-4 text-xs md:text-sm font-medium text-[#0F172A] whitespace-nowrap">{order.id.slice(0, 8)}…</td>
                      <td className="px-4 py-4 md:px-6 md:py-4 text-xs md:text-sm text-[#475569] whitespace-nowrap">{order.customer_name}</td>
                      <td className="px-4 py-4 md:px-6 md:py-4 text-xs md:text-sm whitespace-nowrap">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${order.status === 'Delivered' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 md:px-6 md:py-4 text-xs md:text-sm whitespace-nowrap space-x-2">
                        <button onClick={() => setSelectedOrder(order)} className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition shadow-sm">
                          View Details
                        </button>
                        {order.status !== 'Delivered' && (
                          <button onClick={() => handleMarkDelivered(order.id)} className="px-3 py-1 bg-[#059669] hover:bg-[#047857] text-white rounded-lg text-xs font-semibold transition shadow-sm">
                            Mark as Delivered
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {errorMsg && <p className="text-red-600 mt-4 text-sm font-medium">⚠️ {errorMsg}</p>}
      </main>

      {/* Order Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4 border border-slate-100">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Order Information</h3>
                <p className="text-xs text-slate-400 font-mono">ID: {selectedOrder.id}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-slate-600 font-bold text-lg p-1">
                ✕
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl text-sm space-y-1.5 border border-slate-100">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Customer Details</p>
              <div className="space-y-1 text-slate-700">
                <p><strong>Customer:</strong> {selectedOrder.customer_name}</p>
                <p><strong>Phone:</strong> {selectedOrder.phone_number || 'N/A'}</p>
                <p><strong>Address:</strong> {getCleanAddress(selectedOrder.address)}</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Order Items</p>
              <div className="border border-slate-200 rounded-xl p-3 bg-white space-y-1">
                <div className="flex justify-between items-center text-sm">
                  <p className="font-semibold text-slate-800">{getItemNameFromAddress(selectedOrder.address)}</p>
                </div>
              </div>
            </div>

            <button onClick={() => setSelectedOrder(null)} className="w-full bg-[#0F172A] hover:bg-[#1E293B] text-white py-2.5 rounded-xl font-medium transition text-sm shadow-sm">
              Close
            </button>
          </div>
        </div>
      )}

      <AddProductModal isOpen={showAddItem} onClose={() => setShowAddItem(false)} />
    </div>
  );
}