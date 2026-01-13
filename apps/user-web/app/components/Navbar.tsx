'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Rocket, Trophy, LayoutDashboard } from 'lucide-react';
import { clsx } from 'clsx';

const navigation = [
    { name: 'Pools', href: '/pools', icon: Rocket },
    { name: 'My Dashboard', href: '/dashboard', icon: LayoutDashboard },
];

export function Navbar() {
    const pathname = usePathname();

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-neutral-950/80 backdrop-blur-md">
            <div className="container mx-auto px-4 h-20 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="bg-purple-600 p-2 rounded-lg group-hover:scale-110 transition-transform">
                        <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <span className="font-bold text-xl tracking-tight">Lottery Rocket</span>
                </Link>

                <div className="hidden md:flex items-center gap-8">
                    {navigation.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={clsx(
                                    "flex items-center gap-2 text-sm font-medium transition-colors hover:text-white",
                                    isActive ? "text-purple-400" : "text-neutral-400"
                                )}
                            >
                                <Icon className="w-4 h-4" />
                                {item.name}
                            </Link>
                        );
                    })}
                </div>

                <div className="flex items-center gap-4">
                    {/* Network Switcher Mockup */}
                    <div className="hidden lg:flex bg-neutral-900 rounded-full p-1 border border-white/10">
                        <button className="px-4 py-1.5 rounded-full bg-purple-600 text-xs font-bold text-white shadow-lg shadow-purple-500/20">
                            Ethereum
                        </button>
                        <button className="px-4 py-1.5 rounded-full text-xs font-medium text-neutral-400 hover:text-white transition-colors">
                            Solana
                        </button>
                    </div>

                    <ConnectButton
                        accountStatus="address"
                        chainStatus="icon"
                        showBalance={false}
                    />
                </div>
            </div>
        </nav>
    );
}
