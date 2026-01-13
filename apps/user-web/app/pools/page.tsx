import Link from 'next/link';
import { Timer, ArrowRight, Wallet } from 'lucide-react';

const mockPools = [
    {
        id: 1,
        asset: 'USDC',
        name: 'Weekly USDC Jackpot',
        tvl: '$1,250,000',
        prize: '$4,200',
        apr: '8.5%',
        endsIn: '2d 14h',
        theme: 'blue'
    },
    {
        id: 2,
        asset: 'DAI',
        name: 'Monthly DAI Mega-Draw',
        tvl: '$4,500,000',
        prize: '$18,900',
        apr: '9.2%',
        endsIn: '12d 04h',
        theme: 'orange'
    }
];

export default function PoolsPage() {
    return (
        <div className="container mx-auto px-4 pt-32 pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                <div>
                    <h1 className="text-4xl font-bold mb-2">Active Pools</h1>
                    <p className="text-neutral-400">Choose a pool and deposit to enter the next draw.</p>
                </div>

                <div className="flex gap-2 text-sm text-neutral-400 bg-neutral-900 border border-white/5 px-4 py-2 rounded-full">
                    <Wallet className="w-4 h-4" />
                    <span>Total Protocol TVL: <span className="text-white font-mono">$5,750,000</span></span>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                {mockPools.map((pool) => (
                    <div key={pool.id} className="bg-neutral-900/50 border border-white/5 rounded-3xl p-8 hover:border-purple-500/50 transition-all group relative overflow-hidden">
                        {/* Background glow */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 blur-[100px] rounded-full pointer-events-none group-hover:bg-purple-600/20 transition-all" />

                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-8">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center font-bold text-lg">
                                        {pool.asset}
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold">{pool.name}</h2>
                                        <div className="flex items-center gap-2 text-purple-400 text-sm mt-1">
                                            <Timer className="w-4 h-4" />
                                            <span>Ends in {pool.endsIn}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm text-neutral-400">Current Prize</div>
                                    <div className="text-3xl font-bold text-green-400">{pool.prize}</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <div className="p-4 rounded-2xl bg-black/20">
                                    <div className="text-sm text-neutral-400 mb-1">Pool TVL</div>
                                    <div className="text-xl font-mono">{pool.tvl}</div>
                                </div>
                                <div className="p-4 rounded-2xl bg-black/20">
                                    <div className="text-sm text-neutral-400 mb-1">Yield APR</div>
                                    <div className="text-xl font-mono text-purple-300">{pool.apr}</div>
                                </div>
                            </div>

                            <Link
                                href={`/pools/${pool.id}`}
                                className="w-full bg-white text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-purple-50 transition-colors"
                            >
                                Deposit to Enter
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
