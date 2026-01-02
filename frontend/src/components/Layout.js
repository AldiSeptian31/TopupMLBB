import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, User, LogOut, History } from 'lucide-react';
import AuthModal from './AuthModal';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm backdrop-blur-lg bg-white/95">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2" data-testid="logo-link">
              <div className="text-2xl font-black text-blue-800 tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
                LAPAKGAMING
              </div>
            </Link>

            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-slate-700 hover:text-blue-800 font-medium transition-colors" data-testid="nav-home">
                Beranda
              </Link>
              {user && (
                <Link to="/history" className="text-slate-700 hover:text-blue-800 font-medium transition-colors" data-testid="nav-history">
                  Riwayat
                </Link>
              )}
            </nav>

            <div className="flex items-center space-x-4">
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-2 px-4 py-2 rounded-full bg-blue-800 text-white font-semibold hover:bg-blue-900 transition-colors"
                    data-testid="user-menu-button"
                  >
                    <User size={18} />
                    <span className="hidden md:inline">{user.name}</span>
                  </button>
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2" data-testid="user-dropdown">
                      <Link
                        to="/profile"
                        className="flex items-center space-x-2 px-4 py-2 text-slate-700 hover:bg-slate-50 transition-colors"
                        onClick={() => setShowUserMenu(false)}
                        data-testid="profile-link"
                      >
                        <User size={16} />
                        <span>Profil</span>
                      </Link>
                      <Link
                        to="/history"
                        className="flex items-center space-x-2 px-4 py-2 text-slate-700 hover:bg-slate-50 transition-colors"
                        onClick={() => setShowUserMenu(false)}
                        data-testid="history-link"
                      >
                        <History size={16} />
                        <span>Riwayat</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                        data-testid="logout-button"
                      >
                        <LogOut size={16} />
                        <span>Keluar</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setShowAuth(true)}
                  className="px-6 py-2 rounded-full bg-blue-800 text-white font-semibold hover:bg-blue-900 transition-colors shadow-lg hover:shadow-blue-500/25"
                  data-testid="login-button"
                >
                  Masuk
                </button>
              )}

              <button
                className="md:hidden p-2"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                data-testid="mobile-menu-toggle"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-slate-200" data-testid="mobile-menu">
              <Link
                to="/"
                className="block py-2 text-slate-700 hover:text-blue-800 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                Beranda
              </Link>
              {user && (
                <Link
                  to="/history"
                  className="block py-2 text-slate-700 hover:text-blue-800 font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Riwayat
                </Link>
              )}
            </div>
          )}
        </div>
      </header>

      <main>{children}</main>

      <footer className="bg-slate-900 text-white py-12 mt-20">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4" style={{ fontFamily: 'Outfit, sans-serif' }}>LAPAKGAMING</h3>
              <p className="text-slate-400">Platform top-up game terpercaya dan terlengkap di Indonesia</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Layanan</h4>
              <ul className="space-y-2 text-slate-400">
                <li>Top Up Games</li>
                <li>Voucher Digital</li>
                <li>Gift Card</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Bantuan</h4>
              <ul className="space-y-2 text-slate-400">
                <li>Cara Pembelian</li>
                <li>Syarat & Ketentuan</li>
                <li>Hubungi Kami</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400">
            <p>&copy; 2025 LapakGaming. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
