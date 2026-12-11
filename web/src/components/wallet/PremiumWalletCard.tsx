import React from 'react';
import { Wallet01Icon, QrCodeIcon, ShieldKeyIcon } from 'hugeicons-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface PremiumWalletCardProps {
  wallet: any;
  user?: any;
}

export const PremiumWalletCard: React.FC<PremiumWalletCardProps> = ({ wallet, user }) => {
  const balance = Number(wallet?.balance ?? wallet?.wallet_balance ?? 0);
  const points = Number(wallet?.points ?? wallet?.reward_points ?? 0);
  const memberId = user?.id ? `REC-${String(user.id).slice(0, 4).toUpperCase()}-2026` : 'REC-USER-2026';

  return (
    <Card className="p-6 bg-gradient-to-br from-emerald-950 via-zinc-900 to-zinc-950 border border-emerald-500/30 text-white rounded-md shadow-2xl space-y-6 relative overflow-hidden font-mono">
      {/* Glossy Overlay */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none -mr-12 -mt-12" />

      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center space-x-2">
          <Wallet01Icon size={20} className="text-emerald-400" />
          <span className="font-bold tracking-wider text-xs uppercase">RECIRCLE GREEN DEBIT</span>
        </div>
        <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px]">
          <ShieldKeyIcon size={10} className="mr-1 inline" /> FINTECH ENCRYPTED
        </Badge>
      </div>

      <div className="space-y-1 relative z-10">
        <span className="text-[10px] text-zinc-400 uppercase tracking-widest block">Available Balance</span>
        <h2 className="text-3xl sm:text-4xl font-black text-emerald-400 tracking-tight">
          ₹{balance.toFixed(2)}
        </h2>
        <p className="text-[11px] text-zinc-400">{points} Eco-Points Multiplier Active</p>
      </div>

      <div className="pt-4 border-t border-zinc-800 flex items-center justify-between relative z-10 text-[10px] text-zinc-400">
        <div>
          <span className="block text-zinc-500">MEMBER ID</span>
          <span className="font-bold text-white">{memberId}</span>
        </div>
        <div className="text-right">
          <QrCodeIcon size={24} className="text-emerald-400 ml-auto" />
        </div>
      </div>
    </Card>
  );
};
