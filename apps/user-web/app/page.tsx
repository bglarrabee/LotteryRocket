import React from 'react';
import Link from 'next/link';

export default function Home() {
    return (
        <main className="min-h-screen bg-neutral-950 text-white selection:bg-purple-500/30">
            {/* Hero Section */}
            <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-purple-900/20 via-neutral-950 to-blue-900/20 pointer-events-none" />

                <div className="container mx-auto px-4 py-32 relative z-10 flex flex-col items-center text-center">
                    <h1 className="text-6xl md:text-8xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-neutral-400 mb-6 font-display">
                        Lossless<br />Lottery Protocol
                    </h1>
                    <p className="text-xl md:text-2xl text-neutral-400 max-w-2xl mb-12">
                        Deposit to win. Keep your principal. <br />
                        Powered by Aave Yield & Chainlink VRF.
                    </p>

                    <div className="flex gap-4">
                        <Link
                            href="/pools"
                            className="px-8 py-4 bg-white text-black font-bold rounded-full hover:bg-neutral-200 transition-colors"
                        >
                            Launch App
                        </Link>
                        <a
                            href="https://docs.lotteryrocket.xyz"
                            className="px-8 py-4 bg-white/5 border border-white/10 backdrop-blur-md rounded-full hover:bg-white/10 transition-colors"
                        >
                            Read Docs
                        </a>
                    </div>
                </div>
            </div>

            {/* Features Grid */}
            <div className="container mx-auto px-4 py-24 border-t border-white/5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <FeatureCard
                        title="No Loss"
                        desc="Your deposit functions as your ticket. Withdraw it anytime. Only yield is used for prizes."
                        icon="🛡️"
                    />
                    <FeatureCard
                        title="Provably Fair"
                        desc="Winners are selected using Chainlink VRF verifiable on-chain randomness."
                        icon="🎲"
                    />
                    <FeatureCard
                        title="High Yield"
                        desc="Funds work for you in Aave V3 while you play for the jackpot."
                        icon="📈"
                    />
                </div>
            </div>
        </main>
    );
}

function FeatureCard({ title, desc, icon }: { title: string, desc: string, icon: string }) {
    return (
        <div className="p-8 rounded-3xl bg-neutral-900/50 border border-white/5 hover:border-purple-500/50 transition-colors group">
            <div className="text-4xl mb-6">{icon}</div>
            <h3 className="text-2xl font-bold mb-4">{title}</h3>
            <p className="text-neutral-400 leading-relaxed">{desc}</p>
        </div>
    );
}
