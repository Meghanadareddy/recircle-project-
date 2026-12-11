import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { rewardApi, userApi } from '../api';
import type { RewardTransaction } from '../types';
import { Button } from '../components/ui/button';
import { StatCard, Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input, Select } from '../components/ui/input';
import { Modal } from '../components/ui/Modal';
import { TableSkeleton } from '../components/ui/skeleton';
import { Coins01Icon, MoneySend01Icon, Invoice01Icon, ArrowUp01Icon, ArrowDown01Icon } from 'hugeicons-react';
import toast from 'react-hot-toast';

export const RewardsWalletPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isRedeemOpen, setIsRedeemOpen] = useState(false);
  const [pointsToRedeem, setPointsToRedeem] = useState<number>(100);
  const [redemptionType, setRedemptionType] = useState<string>('cash_payout');
  const [accountNumber, setAccountNumber] = useState<string>('');

  const { data: user } = useQuery({
    queryKey: ['user-profile'],
    queryFn: async () => {
      const res = await userApi.getMe();
      return res.data;
    },
  });

  const { data: wallet } = useQuery({
    queryKey: ['wallet-summary'],
    queryFn: async () => {
      const res = await rewardApi.getWallet();
      return res.data;
    },
  });

  const { data: transactions = [], isLoading: isLoadingTx } = useQuery<RewardTransaction[]>({
    queryKey: ['wallet-transactions'],
    queryFn: async () => {
      const res = await rewardApi.getTransactions();
      return res.data || [];
    },
  });

  const redeemMutation = useMutation({
    mutationFn: () =>
      rewardApi.redeemPoints({
        points: pointsToRedeem,
        redemption_type: redemptionType,
        payout_account: accountNumber || undefined,
      }),
    onSuccess: () => {
      toast.success('Reward points redeemed successfully!');
      setIsRedeemOpen(false);
      queryClient.invalidateQueries({ queryKey: ['wallet-summary'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    },
    onError: () => {
      toast.error('Failed to redeem reward points.');
    },
  });

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
            <Coins01Icon className="text-emerald-500" size={28} />
            Digital Eco-Rewards Wallet
          </h1>
          <p className="text-xs text-zinc-500">Track environmental points, wallet cash balances & payout redemptions</p>
        </div>

        <Button onClick={() => setIsRedeemOpen(true)} leftIcon={<MoneySend01Icon size={16} />}>
          Redeem Points
        </Button>
      </div>

      {/* Wallet Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Reward Points"
          value={user?.reward_points || 0}
          icon={<Coins01Icon size={20} />}
          description="Earned from verified recycling weighed at plant"
          variant="emerald"
        />

        <StatCard
          title="Carbon Saved (kg)"
          value={`${(wallet as any)?.total_carbon_saved_kg || 0} kg`}
          icon={<MoneySend01Icon size={20} />}
          description="Total environmental CO2 reduction achieved"
          variant="sky"
        />

        <StatCard
          title="Total Points Issued"
          value={(wallet as any)?.total_points_issued || 0}
          icon={<Invoice01Icon size={20} />}
          description="Lifetime eco-reward points generated"
          variant="amber"
        />
      </div>

      {/* Transaction History Table */}
      <Card title="Wallet Transaction Audit History">
        {isLoadingTx ? (
          <TableSkeleton rows={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-bold uppercase">
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Points / Amount</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                {transactions.map((tx: any) => (
                  <tr key={tx.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/40">
                    <td className="py-3.5 px-4 font-mono text-[11px] text-zinc-500">#{tx.id}</td>
                    <td className="py-3.5 px-4">
                      <span className="flex items-center space-x-1 font-semibold">
                        {tx.type === 'credit' ? (
                          <ArrowUp01Icon size={14} className="text-emerald-500" />
                        ) : (
                          <ArrowDown01Icon size={14} className="text-red-500" />
                        )}
                        <span className="capitalize">{tx.type}</span>
                      </span>
                    </td>
                    <td className={`py-3.5 px-4 font-bold ${tx.type === 'credit' ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-900 dark:text-white'}`}>
                      {tx.type === 'credit' ? `+${tx.points}` : `-${tx.points}`} pts
                    </td>
                    <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400">{tx.description || 'Recycling Reward'}</td>
                    <td className="py-3.5 px-4 text-zinc-400 font-mono text-[11px]">{new Date(tx.created_at).toLocaleDateString()}</td>
                    <td className="py-3.5 px-4 text-right">
                      <Badge variant={tx.status === 'completed' || tx.type === 'credit' ? 'emerald' : 'amber'} className="capitalize">
                        {tx.status || 'Completed'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal: Redeem Points */}
      <Modal isOpen={isRedeemOpen} onClose={() => setIsRedeemOpen(false)} title="Redeem Eco-Reward Points">
        <div className="space-y-4">
          <p className="text-xs text-zinc-500">
            Current balance: <strong className="text-emerald-600 dark:text-emerald-400">{user?.reward_points || 0} Points</strong> (₹10.00 = 10 pts)
          </p>

          <Input
            label="Points to Redeem"
            type="number"
            value={pointsToRedeem}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPointsToRedeem(Number(e.target.value))}
            min={10}
            max={user?.reward_points || 1000}
          />

          <Select
            label="Redemption Channel"
            options={[
              { value: 'cash_payout', label: 'Direct Wallet Cash Credit' },
              { value: 'bank_transfer', label: 'Direct Bank Transfer (UPI / NEFT)' },
              { value: 'eco_voucher', label: 'Green Supermarket Voucher' },
            ]}
            value={redemptionType}
            onChange={(e: any) => setRedemptionType(e.target.value)}
          />

          {redemptionType === 'bank_transfer' && (
            <Input
              label="Bank Account / UPI ID"
              placeholder="user@upi or Account number"
              value={accountNumber}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAccountNumber(e.target.value)}
            />
          )}

          <div className="pt-2 flex justify-end space-x-3">
            <Button variant="ghost" onClick={() => setIsRedeemOpen(false)}>
              Cancel
            </Button>
            <Button
              isLoading={redeemMutation.isPending}
              onClick={() => redeemMutation.mutate()}
            >
              Confirm Redemption
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default RewardsWalletPage;
