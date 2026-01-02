import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Zap, TrendingUp } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Home() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      const response = await axios.get(`${API}/games`);
      setGames(response.data);
    } catch (error) {
      console.error('Failed to fetch games', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 md:px-8 py-12">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-gradient-to-r from-blue-800 to-blue-600 text-white py-20" data-testid="hero-banner">
        <div className="container mx-auto px-4 md:px-8">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Top-Up Game Tercepat & Terpercaya
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 leading-relaxed">
            Proses instant, harga terbaik, tersedia 24/7
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8 py-12 md:py-20">
        <div className="mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="popular-games-title">
            Game Populer
          </h2>
          <p className="text-slate-600 text-lg">Pilih game favoritmu dan top-up sekarang</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6" data-testid="games-grid">
          {games.map((game) => (
            <div
              key={game.id}
              onClick={() => navigate(`/${game.slug}`)}
              className="group relative overflow-hidden rounded-xl bg-white border border-slate-200 hover:border-blue-800/50 hover:shadow-xl transition-all duration-300 cursor-pointer"
              data-testid={`game-card-${game.slug}`}
            >
              <div className="aspect-[3/4] relative">
                <img
                  src={game.image_url}
                  alt={game.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                
                <div className="absolute top-3 left-3">
                  <span className="px-3 py-1 bg-green-500 text-white text-xs font-semibold rounded-full" data-testid="top-up-badge">
                    TOP UP
                  </span>
                </div>

                {game.popular && (
                  <div className="absolute top-3 right-3">
                    <span className="px-3 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full flex items-center space-x-1" data-testid="popular-badge">
                      <TrendingUp size={12} />
                      <span>Populer</span>
                    </span>
                  </div>
                )}

                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-white font-bold text-lg" style={{ fontFamily: 'Outfit, sans-serif' }}>
                    {game.name}
                  </h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-16">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center" data-testid="feature-instant">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
                <Zap size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>Proses Instant</h3>
              <p className="text-orange-100">Top-up langsung masuk ke akun game kamu</p>
            </div>
            <div className="flex flex-col items-center" data-testid="feature-secure">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>100% Aman</h3>
              <p className="text-orange-100">Transaksi terjamin aman dan terpercaya</p>
            </div>
            <div className="flex flex-col items-center" data-testid="feature-support">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>CS 24/7</h3>
              <p className="text-orange-100">Customer service siap membantu kapan saja</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
