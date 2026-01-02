import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { ChevronRight, Home, Shield, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import ConfirmationModal from '../components/ConfirmationModal';
import AuthModal from '../components/AuthModal';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function GameDetail() {
  const { gameSlug } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ userGameId: '', serverId: '', selectedPackage: null, paymentMethod: '' });
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    fetchGameDetail();
  }, [gameSlug]);

  const fetchGameDetail = async () => {
    try {
      const response = await axios.get(`${API}/games/${gameSlug}`);
      setGame(response.data);
    } catch (error) {
      console.error('Failed to fetch game detail', error);
      toast.error('Game tidak ditemukan');
    } finally {
      setLoading(false);
    }
  };

  const handlePackageSelect = (pkg) => {
    setFormData({ ...formData, selectedPackage: pkg });
  };

  const handlePaymentMethodSelect = (method) => {
    setFormData({ ...formData, paymentMethod: method });
  };

  const handleSubmit = () => {
    if (!formData.userGameId || !formData.serverId) {
      toast.error('Mohon isi User ID dan Server ID');
      return;
    }
    if (!formData.selectedPackage) {
      toast.error('Mohon pilih paket');
      return;
    }
    if (!formData.paymentMethod) {
      toast.error('Mohon pilih metode pembayaran');
      return;
    }
    if (!user) {
      setShowAuth(true);
      return;
    }
    setShowConfirmation(true);
  };

  const handleConfirmPurchase = async () => {
    try {
      const response = await axios.post(
        `${API}/transactions`,
        {
          game_id: game.id,
          package_id: formData.selectedPackage.id,
          user_game_id: formData.userGameId,
          server_id: formData.serverId,
          payment_method: formData.paymentMethod
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Transaksi berhasil dibuat!');
      navigate(`/transaction/${response.data.id}`);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Terjadi kesalahan');
    }
  };

  const paymentMethods = [
    { id: 'dana', name: 'DANA', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/72/Logo_dana_blue.svg' },
    { id: 'ovo', name: 'OVO', logo: 'https://upload.wikimedia.org/wikipedia/commons/e/eb/Logo_ovo_purple.svg' },
    { id: 'gopay', name: 'GoPay', logo: 'https://upload.wikimedia.org/wikipedia/commons/8/86/Gopay_logo.svg' },
    { id: 'bank', name: 'Transfer Bank', logo: '' }
  ];

  if (loading) {
    return <div className="container mx-auto px-4 md:px-8 py-12">Loading...</div>;
  }

  if (!game) {
    return <div className="container mx-auto px-4 md:px-8 py-12">Game tidak ditemukan</div>;
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="container mx-auto px-4 md:px-8 py-6">
        <div className="flex items-center space-x-2 text-sm text-slate-600 mb-6" data-testid="breadcrumb">
          <Home size={16} />
          <ChevronRight size={16} />
          <span>{game.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-slate-200">
              <div className="flex items-center space-x-4 mb-6">
                <img src={game.image_url} alt={game.name} className="w-20 h-20 rounded-lg object-cover" />
                <div>
                  <h1 className="text-3xl font-bold" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="game-title">
                    {game.name}
                  </h1>
                  <span className="inline-block px-3 py-1 bg-green-500 text-white text-xs font-semibold rounded-full mt-2">TOP UP</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">User ID</label>
                  <input
                    type="text"
                    value={formData.userGameId}
                    onChange={(e) => setFormData({ ...formData, userGameId: e.target.value })}
                    placeholder="10461908 (2529)"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 transition-all"
                    data-testid="user-id-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Server ID</label>
                  <input
                    type="text"
                    value={formData.serverId}
                    onChange={(e) => setFormData({ ...formData, serverId: e.target.value })}
                    placeholder="Thanos04"
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-800/20 focus:border-blue-800 transition-all"
                    data-testid="server-id-input"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-slate-200">
              <h2 className="text-2xl font-semibold mb-6" style={{ fontFamily: 'Outfit, sans-serif' }}>Pilih Nominal</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="package-grid">
                {game.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    onClick={() => handlePackageSelect(pkg)}
                    className={`cursor-pointer border-2 rounded-xl p-4 transition-all ${
                      formData.selectedPackage?.id === pkg.id
                        ? 'border-blue-800 bg-blue-50/50'
                        : 'border-slate-200 hover:border-blue-800/50'
                    }`}
                    data-testid={`package-card-${pkg.id}`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-semibold text-slate-900">{pkg.name}</div>
                        <div className="text-sm text-slate-600 mt-1">{pkg.amount} + {pkg.bonus} Bonus</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-blue-800 text-lg">Rp{pkg.price.toLocaleString('id-ID')}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 md:p-8 shadow-sm border border-slate-200">
              <h2 className="text-2xl font-semibold mb-6" style={{ fontFamily: 'Outfit, sans-serif' }}>Metode Pembayaran</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid="payment-methods">
                {paymentMethods.map((method) => (
                  <div
                    key={method.id}
                    onClick={() => handlePaymentMethodSelect(method.id)}
                    className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center justify-center transition-all min-h-[100px] ${
                      formData.paymentMethod === method.id
                        ? 'border-blue-800 bg-blue-50/50'
                        : 'border-slate-200 hover:border-blue-800/50'
                    }`}
                    data-testid={`payment-method-${method.id}`}
                  >
                    {method.logo ? (
                      <img src={method.logo} alt={method.name} className="h-8 mb-2" />
                    ) : (
                      <div className="w-12 h-12 bg-slate-200 rounded-lg flex items-center justify-center mb-2">
                        <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                      </div>
                    )}
                    <span className="text-sm font-medium text-center">{method.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleSubmit}
              className="w-full py-4 bg-blue-800 text-white rounded-full text-lg font-semibold hover:bg-blue-900 transition-colors shadow-lg hover:shadow-blue-500/25"
              data-testid="pay-now-button"
            >
              Bayar Sekarang
            </button>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
              <div className="flex items-start space-x-3">
                <Shield className="text-blue-800 flex-shrink-0" size={24} />
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">Keamanan Transaksi</h3>
                  <p className="text-sm text-blue-700">Transaksi Anda dijamin 100% aman dengan enkripsi SSL</p>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 rounded-xl p-6 border border-orange-200">
              <div className="flex items-start space-x-3">
                <AlertCircle className="text-orange-600 flex-shrink-0" size={24} />
                <div>
                  <h3 className="font-semibold text-orange-900 mb-2">Catatan Penting</h3>
                  <ul className="text-sm text-orange-700 space-y-1">
                    <li>• Pastikan User ID dan Server ID benar</li>
                    <li>• Proses otomatis 1-5 menit</li>
                    <li>• Tidak dapat dicancel</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-xl p-6 border border-green-200">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-green-900 mb-2">Jaga Keamanan Datamu</h3>
                  <p className="text-sm text-green-700">Jangan bagikan User ID dan password ke siapapun</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showConfirmation && (
        <ConfirmationModal
          game={game}
          package={formData.selectedPackage}
          paymentMethod={formData.paymentMethod}
          onClose={() => setShowConfirmation(false)}
          onConfirm={handleConfirmPurchase}
        />
      )}

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
