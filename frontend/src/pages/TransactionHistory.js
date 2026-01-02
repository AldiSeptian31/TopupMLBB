import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Clock, CheckCircle2, AlertCircle } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function TransactionHistory() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    fetchTransactions();
  }, [user]);

  const fetchTransactions = async () => {
    try {
      const response = await axios.get(`${API}/transactions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTransactions(response.data);
    } catch (error) {
      console.error('Failed to fetch transactions', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'SELESAI':
        return <CheckCircle2 className="text-green-600" size={20} />;
      case 'DIPROSES':
        return <Clock className="text-blue-600" size={20} />;
      case 'BELUM DIPROSES':
        return <AlertCircle className="text-orange-600" size={20} />;
      default:
        return <Clock className="text-slate-600" size={20} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'BELUM DIPROSES':
        return 'bg-orange-100 text-orange-800';
      case 'DIPROSES':
        return 'bg-blue-100 text-blue-800';
      case 'SELESAI':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  if (loading) {
    return <div className="container mx-auto px-4 md:px-8 py-12">Loading...</div>;
  }

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-8" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="history-title">
            Riwayat Transaksi
          </h1>

          {transactions.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200" data-testid="empty-history">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="text-slate-400" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Belum Ada Transaksi</h3>
              <p className="text-slate-600">Mulai top-up game favoritmu sekarang!</p>
            </div>
          ) : (
            <div className="space-y-4" data-testid="transactions-list">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  onClick={() => navigate(`/transaction/${transaction.id}`)}
                  className="bg-white rounded-xl p-6 border border-slate-200 hover:border-blue-800/50 hover:shadow-lg transition-all cursor-pointer"
                  data-testid={`transaction-item-${transaction.id}`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(transaction.status)}
                      <div>
                        <h3 className="font-semibold text-slate-900">{transaction.game_name}</h3>
                        <p className="text-sm text-slate-600">{transaction.package_name}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(transaction.status)}`}>
                      {transaction.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">
                      {new Date(transaction.created_at).toLocaleString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                    <span className="font-bold text-blue-800 text-lg">
                      Rp{transaction.total_price.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
