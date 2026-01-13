import { Ticket, History, TrendingUp, Trophy, ArrowUpRight, Wallet } from 'lucide-react';

export default function DashboardPage() {
    return (
        <div className="container mx-auto px-4 pt-32 pb-20">
            {/* Header */}
            <div className="flex justify-between items-end mb-12">
                <div>
                    <h1 className="text-5xl font-bold mb-2 text-gradient tracking-tight">Dashboard</h1>
                    <p className="text-neutral-400">Welcome back, Traveler.</p>
                </div>
                <div className="flex gap-4">
                    <button className="px-6 py-2 rounded-xl bg-purple-600/20 text-purple-300 border border-purple-500/30 hover:bg-purple-600/30 transition-all font-medium flex items-center gap-2">
                        <Wallet className="w-4 h-4" /> Claim Rewards
                    </button>
                </div>
            </div>

            {/* Main Stats Row - The "Three Cards" */}
            <div className="grid md:grid-cols-3 gap-6 mb-12">
                <StatsCard
                    label="Total Value Locked"
                    value="$1,250.00"
                    sub="+5.2% this week"
                    icon={TrendingUp}
                    glow="purple"
                />
                <StatsCard
                    label="Active Tickets"
                    value="1,250"
                    sub="Across 3 Pools"
                    icon={Ticket}
                    glow="blue"
                />
                <StatsCard
                    label="Total Winnings"
                    value="$0.00"
                    sub="Next Draw: 4h 22m"
                    icon={Trophy}
                    glow="orange"
                />
            </div>

            <div className="grid lg:grid-cols-12 gap-8">
                {/* Active Tickets List (Wide Column) */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="flex items-center justify-between mb-2">
                        <h2 className="text-2xl font-bold flex items-center gap-3">
                            Active Tickets
                        </h2>
                        <select className="bg-black/40 border border-white/10 rounded-lg px-3 py-1 text-sm text-neutral-400">
                            <option>All Pools</option>
                        </select>
                    </div>

                    <div className="space-y-4">
                        {/* Ticket Row 1 - Highlighted */}
                        <div className="group relative">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl opacity-75 blur opacity-20 group-hover:opacity-40 transition duration-200"></div>
                            <div className="relative glass-panel rounded-2xl p-6 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg">
                                        $
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">Weekly USDC Jackpot</h3>
                                        <div className="flex item-center gap-3 text-sm">
                                            <span className="text-neutral-400">Pool #1</span>
                                            <span className="text-purple-400 font-medium">10% of Pool</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-12 text-right">
                                    <div>
                                        <div className="text-sm text-neutral-400">Your Tickets</div>
                                        <div className="font-mono text-xl font-bold">1,000</div>
                                    </div>
                                    <div>
                                        <div className="text-sm text-neutral-400">Value</div>
                                        <div className="font-mono text-xl font-bold text-white">$10,000.00</div>
                                    </div>
                                    <button className="glass-panel hover:bg-white/10 text-white p-3 rounded-xl transition-colors">
                                        <ArrowUpRight className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Ticket Row 2 */}
                        <div className="glass-panel rounded-2xl p-6 flex items-center justify-between hover:border-purple-500/30 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center font-bold text-neutral-300">
                                    Ξ
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-neutral-300">Daily ETH Raffle</h3>
                                    <p className="text-sm text-neutral-500">Pool #4</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-12 text-right">
                                <div>
                                    <div className="text-sm text-neutral-500">Your Tickets</div>
                                    <div className="font-mono text-xl font-bold text-neutral-300">250</div>
                                </div>
                                <div>
                                    <div className="text-sm text-neutral-500">Value</div>
                                    <div className="font-mono text-xl font-bold text-neutral-300">$2,500.00</div>
                                </div>
                                <button className="hover:bg-white/5 text-neutral-400 p-3 rounded-xl transition-colors">
                                    <ArrowUpRight className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Sidebar - Recent Activity */}
                <div className="lg:col-span-4 space-y-6">
                    <h2 className="text-2xl font-bold">Recent Activity</h2>

                    <div className="glass-panel rounded-3xl p-6 h-full min-h-[400px]">
                        <div className="space-y-6">
                            <ActivityItem
                                idx={1}
                                action="Ticket Purchased"
                                desc="100 Tickets for Weekly USDC"
                                time="2h ago"
                            />
                            <ActivityItem
                                idx={2}
                                action="Yield Reinvested"
                                desc="Auto-compound in Pool #1"
                                time="5h ago"
                            />
                            <ActivityItem
                                idx={3}
                                action="Draw Entered"
                                desc="Snapshot taken for Draw #42"
                                time="1d ago"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatsCard({ label, value, sub, icon: Icon, glow }: any) {
    const glowShadow =
        glow === 'purple' ? 'shadow-[0_0_30px_-10px_rgba(168,85,247,0.3)]' :
            glow === 'blue' ? 'shadow-[0_0_30px_-10px_rgba(59,130,246,0.3)]' :
                'shadow-[0_0_30px_-10px_rgba(234,179,8,0.2)]';

    const iconColor =
        glow === 'purple' ? 'text-purple-400 bg-purple-500/10' :
            glow === 'blue' ? 'text-blue-400 bg-blue-500/10' :
                'text-yellow-400 bg-yellow-500/10';

    return (
        <div className={`glass-panel p-8 rounded-3xl relative overflow-hidden group hover:-translate-y-1 transition-all duration-300 ${glowShadow}`}>
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                    <div className={`p-3 rounded-2xl ${iconColor}`}>
                        <Icon className="w-8 h-8" />
                    </div>
                </div>
                <h3 className="text-4xl font-bold mb-2 tracking-tight text-white">{value}</h3>
                <div className="flex justify-between items-end">
                    <div className="text-neutral-400 text-sm font-medium uppercase tracking-wider">{label}</div>
                    <div className={`text-xs font-bold ${glow === 'orange' ? 'text-neutral-500' : 'text-green-400'}`}>{sub}</div>
                </div>
            </div>

            {/* Background Gradient */}
            <div className={`absolute -right-4 -top-4 w-32 h-32 rounded-full blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity ${glow === 'purple' ? 'bg-purple-600' : glow === 'blue' ? 'bg-blue-600' : 'bg-yellow-600'
                }`}></div>
        </div>
    );
}

function ActivityItem({ action, desc, time, idx }: any) {
    return (
        <div className="flex gap-4 items-start group">
            <div className="pt-1">
                <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs text-neutral-400 group-hover:border-purple-500/50 group-hover:text-purple-400 transition-colors">
                    {idx}
                </div>
            </div>
            <div>
                <h4 className="font-bold text-sm text-neutral-200 group-hover:text-purple-300 transition-colors">{action}</h4>
                <p className="text-xs text-neutral-500 leading-relaxed mb-1">{desc}</p>
                <div className="text-[10px] text-neutral-600 font-mono uppercase tracking-wide">{time}</div>
            </div>
        </div>
    )
}
