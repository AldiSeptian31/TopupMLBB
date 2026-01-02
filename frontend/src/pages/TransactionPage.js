import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Clock, CheckCircle2, Copy, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function TransactionPage() {
  const { transactionId } = useParams();
  const { token } = useAuth();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(1800);

  useEffect(() => {
    fetchTransaction();
  }, [transactionId]);

  useEffect(() => {
    if (transaction && transaction.status === 'BELUM DIPROSES') {
      const timer = setInterval(() => {
        setTimeLeft((prev) => Math.max(0, prev - 1));
      }, 1000);

      const statusTimer1 = setTimeout(() => {
        simulatePayment();
      }, 5000);

      return () => {
        clearInterval(timer);
        clearTimeout(statusTimer1);
      };
    }
    
    if (transaction && transaction.status === 'DIPROSES') {
      const statusTimer2 = setTimeout(() => {
        simulatePayment();
      }, 5000);

      return () => {
        clearTimeout(statusTimer2);
      };
    }
  }, [transaction]);

  const fetchTransaction = async () => {
    try {
      const response = await axios.get(`${API}/transactions/${transactionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTransaction(response.data);
    } catch (error) {
      console.error('Failed to fetch transaction', error);
      toast.error('Transaksi tidak ditemukan');
    } finally {
      setLoading(false);
    }
  };

  const simulatePayment = async () => {
    try {
      const response = await axios.put(
        `${API}/transactions/${transactionId}/simulate-payment`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTransaction(response.data);
      if (response.data.status === 'SELESAI') {
        toast.success('Transaksi berhasil diselesaikan!');
      }
    } catch (error) {
      console.error('Failed to simulate payment', error);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Disalin ke clipboard');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'BELUM DIPROSES':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'DIPROSES':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'SELESAI':
        return 'bg-green-100 text-green-800 border-green-300';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  const getProgressStep = (status) => {
    switch (status) {
      case 'BELUM DIPROSES':
        return 1;
      case 'DIPROSES':
        return 2;
      case 'SELESAI':
        return 3;
      default:
        return 1;
    }
  };

  const paymentMethodNames = {
    dana: 'DANA',
    ovo: 'OVO',
    gopay: 'GoPay',
    bank: 'Transfer Bank'
  };

  if (loading) {
    return <div className="container mx-auto px-4 md:px-8 py-12">Loading...</div>;
  }

  if (!transaction) {
    return <div className="container mx-auto px-4 md:px-8 py-12">Transaksi tidak ditemukan</div>;
  }

  const currentStep = getProgressStep(transaction.status);

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-800 to-blue-600 text-white p-6">
              <h1 className="text-2xl md:text-3xl font-bold" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="transaction-title">
                Detail Transaksi
              </h1>
            </div>

            <div className="p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between" data-testid="progress-bar">
                {['Bayar', 'Diproses', 'Selesai'].map((step, index) => (
                  <div key={step} className="flex items-center flex-1">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                          index + 1 <= currentStep ? 'bg-blue-800 text-white' : 'bg-slate-200 text-slate-400'
                        }`}
                      >
                        {index + 1 < currentStep ? (
                          <CheckCircle2 size={20} />
                        ) : (
                          index + 1
                        )}
                      </div>
                      <span className="text-xs mt-2 font-medium">{step}</span>
                    </div>
                    {index < 2 && (
                      <div
                        className={`flex-1 h-1 mx-2 transition-all ${
                          index + 1 < currentStep ? 'bg-blue-800' : 'bg-slate-200'
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>

              {transaction.status === 'BELUM DIPROSES' && (
                <div className="bg-orange-50 rounded-lg p-4 border border-orange-200 flex items-start space-x-3" data-testid="payment-alert">
                  <AlertCircle className="text-orange-600 flex-shrink-0 mt-0.5" size={20} />
                  <div>
                    <p className="font-semibold text-orange-900">Bayar transaksi kamu, yuk!</p>
                    <p className="text-sm text-orange-700 mt-1">Selesaikan pembayaran dalam {formatTime(timeLeft)}</p>
                  </div>
                </div>
              )}

              <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 bg-white rounded-lg p-2 border border-slate-200">
                    <div className="w-full h-full bg-slate-200 rounded" />
                  </div>
                  <div className="flex-1">
                    <span className="inline-block px-3 py-1 bg-green-500 text-white text-xs font-semibold rounded-full mb-2">TOP UP</span>
                    <h3 className="font-semibold text-slate-900">{transaction.game_name}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-600">Total Pembayaran</p>
                    <p className="text-2xl font-bold text-blue-800">Rp{transaction.total_price.toLocaleString('id-ID')}</p>
                  </div>
                </div>

                <div className="border-t border-slate-300 pt-4 mt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Bayar dengan</span>
                    <span className="font-semibold text-slate-900">{paymentMethodNames[transaction.payment_method]}</span>
                  </div>
                </div>
              </div>

              {transaction.status === 'BELUM DIPROSES' && (
                <button
                  onClick={simulatePayment}
                  className="w-full py-4 bg-blue-800 text-white rounded-full text-lg font-semibold hover:bg-blue-900 transition-colors shadow-lg hover:shadow-blue-500/25"
                  data-testid="pay-now-action-button"
                >
                  Bayar Sekarang
                </button>
              )}

              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-900">Status Transaksi</h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(transaction.status)}`}
                    data-testid="transaction-status-badge"
                  >
                    {transaction.status}
                  </span>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">No. transaksi:</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-slate-900" data-testid="transaction-number">{transaction.transaction_number}</span>
                      <button
                        onClick={() => copyToClipboard(transaction.transaction_number)}
                        className="text-blue-800 hover:text-blue-900 transition-colors"
                        data-testid="copy-transaction-number"
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Waktu transaksi:</span>
                    <span className="text-slate-900">
                      {new Date(transaction.created_at).toLocaleString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="font-semibold text-slate-900 mb-4">Detail Produk</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Produk:</span>
                    <span className="text-slate-900 font-medium">{transaction.game_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Nominal:</span>
                    <span className="text-slate-900 font-medium">{transaction.package_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">User ID:</span>
                    <span className="text-slate-900 font-medium">{transaction.user_game_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Server ID:</span>
                    <span className="text-slate-900 font-medium">{transaction.server_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Jumlah:</span>
                    <span className="text-slate-900 font-medium">1</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="font-semibold text-slate-900 mb-4">Detail Pembayaran</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Total transaksi:</span>
                    <span className="text-slate-900 font-medium">Rp{transaction.total_price.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                    <span className="text-slate-900 font-semibold">Total pembayaran:</span>
                    <span className="text-blue-800 font-bold text-xl">Rp{transaction.total_price.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
