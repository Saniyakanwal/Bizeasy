'use client';

import React from 'react';

interface ActionModalsProps {
  verificationPending: boolean;
  successPanel: boolean;
  setSuccessPanel: (val: boolean) => void;
  generatedLink: string;
  handleCopyLink: () => void;
  copied: boolean;
  onConfirmSent: () => void;
}

export default function ActionModals({
  verificationPending,
  successPanel,
  setSuccessPanel,
  generatedLink,
  handleCopyLink,
  copied,
  onConfirmSent
}: ActionModalsProps) {

  // 1. Verification Pending Modal (Under Review Notice)
  if (verificationPending && !successPanel) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
        <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl border border-gray-100">
          <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4 animate-pulse">
            ⏳
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Request Sent!</h3>
          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            Your store setup is complete. Once approved, your store link will be sent <strong>directly to your WhatsApp.</strong>.
          </p>
          <button
            onClick={onConfirmSent}
            className="w-full py-3 bg-slate-900 hover:bg-black text-white font-medium rounded-xl text-sm transition-all cursor-pointer"
          >
            Got it, thanks!
          </button>
        </div>
      </div>
    );
  }

  // 2. Success Modal (When Store is Approved in Real-time)
  if (successPanel) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
        <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl border border-gray-100">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
            🎉
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Store is Live!</h3>
          <p className="text-sm text-gray-600 mb-4 leading-relaxed">
            Congratulations! Aapka store live ho chuka hai. Ye raha aapka live link:
          </p>
          
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 mb-4 flex items-center justify-between text-xs font-mono text-gray-700 break-all">
            <span>{generatedLink}</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleCopyLink}
              className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl text-sm transition-all cursor-pointer"
            >
              {copied ? 'Copied! ✨' : 'Copy Link'}
            </button>
            <button
              onClick={() => setSuccessPanel(false)}
              className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl text-sm transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}