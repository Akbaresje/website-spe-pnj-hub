import React from 'react';
import { Clock, LogOut } from 'lucide-react';
import { logoutUser, UserProfile } from '../firebase/authService';

interface Props {
  profile: UserProfile;
}

export const PendingApprovalPage: React.FC<Props> = ({ profile }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-950 via-red-900 to-slate-950 flex items-center justify-center p-6">
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 max-w-md w-full text-center space-y-5 shadow-2xl">
        <div className="w-20 h-20 mx-auto bg-amber-500/20 border border-amber-500/40 rounded-2xl flex items-center justify-center">
          <Clock size={40} className="text-amber-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-white font-extrabold text-lg tracking-tight">Menunggu Approval Admin</h2>
          <p className="text-red-200 text-xs leading-relaxed">
            Halo <strong className="text-amber-300">{profile.displayName}</strong>! Akun kamu sudah terdaftar tapi belum disetujui oleh Admin (Membership Chair).
          </p>
          <p className="text-red-300/70 text-[10px] mt-3">
            Hubungi Membership Chair SPE PNJ untuk mempercepat proses approval. Setelah disetujui, kamu bisa langsung login.
          </p>
        </div>
        <div className="bg-white/5 rounded-xl p-3 text-left space-y-1 border border-white/10">
          <p className="text-[10px] text-red-300 font-bold uppercase tracking-wider">Detail Akun:</p>
          <p className="text-xs text-white"><strong>Email:</strong> {profile.email}</p>
          <p className="text-xs text-white"><strong>Status:</strong> <span className="text-amber-300">Pending Approval</span></p>
        </div>
        <button
          onClick={() => logoutUser()}
          className="w-full py-2.5 bg-red-950/50 hover:bg-red-900 border border-red-900 rounded-xl text-xs font-bold text-red-300 hover:text-white flex items-center justify-center space-x-2 transition-all cursor-pointer"
        >
          <LogOut size={14} />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
};
