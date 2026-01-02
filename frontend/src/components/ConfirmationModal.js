import React from 'react';
import { X } from 'lucide-react';

export default function ConfirmationModal({ game, package: pkg, paymentMethod, onClose, onConfirm }) {
  const paymentMethodNames = {
    dana: 'DANA',
    ovo: 'OVO',
    gopay: 'GoPay',
    bank: 'Transfer Bank'
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" data-testid="confirmation-modal-overlay">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 md:p-8 relative" data-testid="confirmation-modal">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
          data-testid="close-confirmation-modal"
        >
          <X size={24} />
        </button>

        <h2 className="text-2xl md:text-3xl font-bold mb-6" style={{ fontFamily: 'Outfit, sans-serif' }}>
          Konfirmasi Pembelian
        </h2>

        <div className="bg-blue-50 rounded-lg p-4 mb-6 border border-blue-200">
          <p className="text-blue-800 text-sm font-medium">Pastikan detail pembelian benar.</p>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="font-semibold text-slate-900 mb-3 text-lg">Detail Produk</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Produk:</span>
                <span className="font-medium text-slate-900">{game.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Nominal:</span>
                <span className="font-medium text-slate-900">{pkg.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Jumlah:</span>
                <span className="font-medium text-slate-900">1</span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h3 className="font-semibold text-slate-900 mb-3 text-lg">Detail Bayar</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Total transaksi:</span>
                <span className="font-medium text-slate-900">Rp{pkg.price.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Total bayar:</span>
                <span className="font-bold text-blue-800 text-xl">Rp{pkg.price.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-slate-600">Bayar dengan:</span>
                <span className="font-semibold text-slate-900">{paymentMethodNames[paymentMethod]}</span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={onConfirm}
          className="w-full mt-8 py-4 bg-blue-800 text-white rounded-full text-lg font-semibold hover:bg-blue-900 transition-colors shadow-lg hover:shadow-blue-500/25"
          data-testid="confirm-payment-button"
        >
          Bayar Sekarang
        </button>
      </div>
    </div>
  );
}
