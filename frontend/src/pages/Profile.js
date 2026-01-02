import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Calendar } from 'lucide-react';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    navigate('/');
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="container mx-auto px-4 md:px-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-8" style={{ fontFamily: 'Outfit, sans-serif' }} data-testid="profile-title">
            Profil Saya
          </h1>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-800 to-blue-600 h-32" />
            <div className="px-6 md:px-8 pb-8">
              <div className="-mt-16 mb-6">
                <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                  <User size={48} className="text-blue-800" />
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Nama</label>
                  <div className="flex items-center space-x-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <User size={20} className="text-slate-400" />
                    <span className="text-slate-900 font-medium" data-testid="user-name">{user.name}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Email</label>
                  <div className="flex items-center space-x-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <Mail size={20} className="text-slate-400" />
                    <span className="text-slate-900 font-medium" data-testid="user-email">{user.email}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Bergabung Sejak</label>
                  <div className="flex items-center space-x-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <Calendar size={20} className="text-slate-400" />
                    <span className="text-slate-900 font-medium" data-testid="user-join-date">
                      {new Date(user.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full mt-8 py-3 bg-red-600 text-white rounded-full font-semibold hover:bg-red-700 transition-colors shadow-lg"
                data-testid="logout-profile-button"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
