'use client';

import { useEffect, useState, use } from 'react';
import supabase from '@/lib/supabase';

interface Profile {
  id: string;
  business_name?: string;
  bussiness_name?: string;
  business_slug?: string;
  bussiness_slug?: string;
  tagline?: string;
  logo_url?: string | null;
  payment_terms_policy?: string;
  phone_number?: string;
  bg_color_hex: string;
  text_color_hex: string;
  card_color_hex: string;
  is_approved?: boolean | string;
  status?: string;
}

interface ProductItem {
  id: string;
  item_name?: string;
  title?: string;
  description: string;
  price: string;
  image_url: string;
}

interface CartItem {
  product: ProductItem;
  quantity: number;
}

interface PageProps {
  params: Promise<{ slug: string }> | { slug: string };
}

export default function BusinessCatalog({ params }: PageProps) {
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const slug = resolvedParams?.slug;

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [errorStatus, setErrorStatus] = useState<'NOT_FOUND' | 'PENDING' | null>(null);

  // 🛒 Multi-Item Cart State
  const [cart, setCart] = useState<{ [productId: string]: CartItem }>({});
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrderSuccess, setIsOrderSuccess] = useState(false);

  // 📝 Customer Info State
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentYear = new Date().getFullYear();

  useEffect(() => {
    async function loadStorefront() {
      if (!slug) {
        setErrorStatus('NOT_FOUND');
        setLoading(false);
        return;
      }

      try {
        const { data: profData, error: profErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('business_slug', slug)
          .maybeSingle();

        if (profErr || !profData) {
          setErrorStatus('NOT_FOUND');
          setLoading(false);
          return;
        }

        const isPending = 
          profData.is_approved === false || 
          profData.is_approved === 'FALSE' || 
          profData.status?.toLowerCase() === 'pending';

        if (isPending) {
          setErrorStatus('PENDING');
          setProfile(profData as Profile);
          setLoading(false);
          return;
        }

        setProfile(profData as Profile);

        const { data: prodData, error: prodErr } = await supabase
          .from('products')
          .select('*')
          .eq('profile_id', profData.id);

        if (!prodErr && prodData) {
          setProducts(prodData as ProductItem[]);
        }

        setLoading(false);
      } catch (err) {
        console.error('Error loading storefront:', err);
        setErrorStatus('NOT_FOUND');
        setLoading(false);
      }
    }

    loadStorefront();
  }, [slug]);

  // ➕ ➖ Cart Helpers
  const addToCart = (product: ProductItem) => {
    setCart((prev) => {
      const existing = prev[product.id];
      const newQty = existing ? existing.quantity + 1 : 1;
      return {
        ...prev,
        [product.id]: { product, quantity: newQty },
      };
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const existing = prev[productId];
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        const updated = { ...prev };
        delete updated[productId];
        return updated;
      }
      return {
        ...prev,
        [productId]: { ...existing, quantity: existing.quantity - 1 },
      };
    });
  };

  const cartList = Object.values(cart);
  const totalItemsCount = cartList.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartList.reduce((sum, item) => {
    const p = parseFloat(item.product.price) || 0;
    return sum + p * item.quantity;
  }, 0);

  const storeName = profile?.business_name || profile?.bussiness_name || 'Store';

  // 🚀 Place Order with Direct API Call (No Page/Tab Redirect)
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartList.length === 0 || !profile) return;

    setIsSubmitting(true);

    try {
      const orderSummaryText = cartList
        .map((ci) => `${ci.product.item_name || ci.product.title} (x${ci.quantity})`)
        .join(', ');

      // 1. Save Order to Supabase
      const { error } = await supabase.from('orders').insert([
        {
          product_id: cartList[0].product.id,
          customer_name: customerName,
          phone_number: phoneNumber,
          address: `${address} | Order Items: ${orderSummaryText}`,
          status: 'Pending',
          ...(profile.id && { user_id: profile.id }),
        },
      ]);

      if (error) {
        console.error('Supabase Error Details:', error);
        throw error;
      }

      // 2. Format Message Text
      const itemsListFormatted = cartList
        .map((ci) => {
          const name = ci.product.item_name || ci.product.title || 'Item';
          const lineTotal = (parseFloat(ci.product.price) || 0) * ci.quantity;
          return `• *${name}* x ${ci.quantity} = PKR ${lineTotal}`;
        })
        .join('\n');

      const whatsappMsg = `*New Order Received! 🛍️*\n\n` +
        `*Store:* ${storeName}\n\n` +
        `*Items Ordered:*\n${itemsListFormatted}\n\n` +
        `*Total Amount:* PKR ${totalPrice}\n\n` +
        `*Customer Details:*\n` +
        `• Name: ${customerName}\n` +
        `• Phone: ${phoneNumber}\n` +
        `• Delivery Address: ${address}`;

      const storePhone = profile.phone_number || '';
      const formattedPhone = storePhone.replace(/[^0-9]/g, '');

      // 3. Send Direct Background Request to WhatsApp Provider (Without Redirect)
      if (formattedPhone) {
        // Apni UltraMsg/Whapi instance credentials yahan replace karein
        const instanceId = process.env.NEXT_PUBLIC_ULTRAMSG_INSTANCE_ID || 'instanceXXXXX';
        const token = process.env.NEXT_PUBLIC_ULTRAMSG_TOKEN || 'your_token';

        fetch(`https://api.ultramsg.com/${instanceId}/messages/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            token: token,
            to: formattedPhone,
            body: whatsappMsg,
          }),
        }).catch((err) => console.error('Silent WhatsApp Send Error:', err));
      }

      // 4. Form Reset & Show Success Screen
      setIsCheckoutOpen(false);
      setCart({});
      setCustomerName('');
      setPhoneNumber('');
      setAddress('');
      setIsOrderSuccess(true);

    } catch (err: any) {
      console.error('Order Submission Error:', err);
      alert(`Failed to place order: ${err?.message || 'Check browser console'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white gap-3">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-semibold tracking-wider uppercase text-slate-400">Loading Storefront...</p>
      </div>
    );
  }

  if (errorStatus === 'PENDING') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="text-center p-8 bg-white rounded-3xl shadow-xl max-w-md border border-slate-100 space-y-4">
          <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto text-3xl shadow-inner">⏳</div>
          <h2 className="text-2xl font-black text-slate-900">Verification Pending</h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            <strong>{storeName}</strong> is currently being reviewed. Your catalog will go live as soon as admin approves it!
          </p>
        </div>
      </div>
    );
  }

  if (errorStatus === 'NOT_FOUND' || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="text-center p-8 bg-white rounded-3xl shadow-xl max-w-md border border-slate-100 space-y-3">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto text-2xl font-bold">404</div>
          <h2 className="text-xl font-bold text-slate-900">Store Not Found</h2>
          <p className="text-slate-500 text-sm">This store URL doesn't exist or has been updated.</p>
        </div>
      </div>
    );
  }

  const rawPhone = profile.phone_number ? profile.phone_number.replace(/[^0-9]/g, '') : '';

  return (
    <div 
      className="min-h-screen flex flex-col transition-colors duration-300 font-sans antialiased" 
      style={{ 
        backgroundColor: profile.bg_color_hex || '#F8FAFC', 
        color: profile.text_color_hex || '#0F172A' 
      }}
    >
      {/* Main Container */}
      <div className="flex-grow p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-8 pb-28">
        
        {/* Header */}
        <header className="w-full bg-white/40 backdrop-blur-md border border-black/5 rounded-3xl p-6 shadow-sm space-y-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {profile.logo_url ? (
                <img 
                  src={profile.logo_url} 
                  alt={storeName} 
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-black/10 shadow-sm flex-shrink-0"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-900 text-white rounded-2xl flex items-center justify-center font-black text-2xl shadow-sm flex-shrink-0">
                  {storeName ? storeName[0]?.toUpperCase() : 'B'}
                </div>
              )}

              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight uppercase leading-tight">
                  {storeName}
                </h1>

                {profile.tagline && (
                  <p className="text-xs font-medium opacity-75 italic">
                    "{profile.tagline}"
                  </p>
                )}

                {profile.payment_terms_policy && (
                  <p className="text-[11px] opacity-70 font-semibold pt-0.5">
                    💳 Payment: <span className="uppercase">{profile.payment_terms_policy}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-700 bg-emerald-500/10 px-3.5 py-1.5 rounded-full border border-emerald-500/20">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                Accepting Orders
              </span>

              {rawPhone && (
                <a 
                  href={`https://wa.me/${rawPhone}`} 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-900 hover:bg-emerald-600 text-white px-4 py-2 rounded-full transition-all shadow-md active:scale-95"
                >
                  💬 WhatsApp
                </a>
              )}
            </div>

          </div>
        </header>

        {/* Product Catalog Grid */}
        <main className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h2 className="text-xs font-black uppercase tracking-widest opacity-70 flex items-center gap-2">
              <span>PRODUCT CATALOG</span>
              <span className="bg-black/10 px-2 py-0.5 rounded-full font-mono text-[11px]">{products.length}</span>
            </h2>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((item) => {
                const productName = item.item_name || item.title || 'Product';
                const cartQuantity = cart[item.id]?.quantity || 0;

                return (
                  <div 
                    key={item.id} 
                    className="group rounded-3xl border border-black/10 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden bg-white relative"
                    style={{ backgroundColor: profile.card_color_hex || '#FFFFFF' }}
                  >
                    <div>
                      {item.image_url && (
                        <div className="w-full aspect-[4/3] bg-slate-100 relative overflow-hidden">
                          <img 
                            src={item.image_url} 
                            alt={productName} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-3 right-3 bg-slate-900/90 text-white font-black text-xs px-3 py-1 rounded-full backdrop-blur-md shadow-md">
                            PKR {item.price}
                          </div>
                        </div>
                      )}

                      <div className="p-5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-extrabold text-base leading-snug text-slate-900">{productName}</h3>
                          {!item.image_url && (
                            <span className="bg-slate-900 text-white text-xs font-black px-2.5 py-1 rounded-full flex-shrink-0">
                              PKR {item.price}
                            </span>
                          )}
                        </div>

                        {item.description && (
                          <p className="text-xs opacity-75 line-clamp-2 leading-relaxed text-slate-600">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="p-5 pt-0 mt-auto">
                      {cartQuantity > 0 ? (
                        <div className="flex items-center justify-between bg-slate-900 text-white rounded-2xl p-1.5 shadow-md">
                          <button 
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 font-black text-lg flex items-center justify-center transition active:scale-90"
                          >
                            -
                          </button>
                          <span className="font-black text-sm px-3">{cartQuantity} in cart</span>
                          <button 
                            type="button"
                            onClick={() => addToCart(item)}
                            className="w-9 h-9 rounded-xl bg-emerald-500 text-white font-black text-lg flex items-center justify-center transition active:scale-90"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="w-full py-3 px-4 bg-slate-900 hover:bg-emerald-600 text-white rounded-2xl text-xs font-black transition-all duration-200 shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>+ Add to Cart</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center rounded-3xl border-2 border-dashed border-black/10 space-y-2 bg-white/50">
              <div className="text-3xl">🛍️</div>
              <p className="text-sm font-semibold opacity-60">No items available in the catalog yet.</p>
            </div>
          )}
        </main>
      </div>

      {/* Floating Cart Button */}
      {totalItemsCount > 0 && (
        <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:left-auto z-40">
          <button
            type="button"
            onClick={() => setIsCheckoutOpen(true)}
            className="w-full sm:w-auto bg-slate-900 hover:bg-emerald-600 text-white px-6 py-4 rounded-full shadow-2xl flex items-center justify-between gap-6 transition-all duration-300 border border-white/20 active:scale-95 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-emerald-500 text-white font-black text-xs flex items-center justify-center shadow-inner">
                {totalItemsCount}
              </span>
              <div className="text-left">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Cart</p>
                <p className="text-sm font-black text-white">PKR {totalPrice.toLocaleString()}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-1.5 text-xs font-black bg-white/10 px-3.5 py-1.5 rounded-full">
              <span>View Cart & Checkout</span>
              <span>→</span>
            </div>
          </button>
        </div>
      )}

      {/* Checkout Drawer/Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-end sm:items-center justify-center z-50 p-0 sm:p-4 transition-all">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl p-6 md:p-8 w-full max-w-md relative shadow-2xl text-slate-900 border border-slate-100 max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom duration-300">
            
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">Your Cart Order</h3>
                <p className="text-xs text-slate-500">{totalItemsCount} item(s) selected</p>
              </div>
              <button 
                type="button"
                onClick={() => setIsCheckoutOpen(false)} 
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 font-bold flex items-center justify-center transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Selected Items */}
            <div className="space-y-2 mb-5 max-h-48 overflow-y-auto pr-1">
              {cartList.map(({ product, quantity }) => {
                const title = product.item_name || product.title;
                const priceNum = parseFloat(product.price) || 0;
                return (
                  <div key={product.id} className="bg-slate-50 p-3 rounded-2xl flex items-center justify-between border border-slate-100">
                    <div className="flex items-center gap-3">
                      {product.image_url && (
                        <img src={product.image_url} alt="Item" className="w-10 h-10 rounded-xl object-cover" />
                      )}
                      <div>
                        <p className="font-extrabold text-xs text-slate-900">{title}</p>
                        <p className="text-[11px] font-bold text-slate-500">PKR {priceNum} x {quantity}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button 
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="w-6 h-6 rounded-lg bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="text-xs font-black">{quantity}</span>
                      <button 
                        type="button"
                        onClick={() => addToCart(product)}
                        className="w-6 h-6 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="flex justify-between items-center pt-2 px-1 text-sm font-black border-t border-slate-100">
                <span>Grand Total:</span>
                <span className="text-emerald-600 text-base">PKR {totalPrice.toLocaleString()}</span>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ayesha Khan"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-slate-900 transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">
                  WhatsApp / Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 03001234567"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-slate-900 transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">
                  Delivery Address *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Complete street address, City..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none resize-none focus:ring-2 focus:ring-slate-900 transition"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-slate-900 hover:bg-emerald-600 text-white font-extrabold text-sm rounded-2xl transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Processing Order...</span>
                ) : (
                  <span>Confirm & Place Order 🛍️</span>
                )}
              </button>
            </form>

          </div>
        </div>
      )}

      {/* Success Modal */}
      {isOrderSuccess && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-sm text-center shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl font-bold">
              ✓
            </div>
            
            <div className="space-y-1">
              <h3 className="text-xl font-black text-slate-900">Order Received!</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Thank you for ordering from <strong className="text-slate-800">{storeName}</strong>. Your order has been logged and the store owner will contact you shortly!
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOrderSuccess(false)}
              className="w-full py-3 bg-slate-900 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl transition shadow-md cursor-pointer"
            >
              Back to Store
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="w-full border-t border-black/10 py-4 px-4 text-center text-xs opacity-75 mt-auto">
        <p>© {currentYear} <strong className="uppercase">{storeName}</strong>. All rights reserved.</p>
        <p className="text-[10px] opacity-60 mt-0.5">Powered by BizEasy Digital Storefront</p>
      </footer>

    </div>
  );
}