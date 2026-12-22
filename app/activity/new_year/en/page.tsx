'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { ACCESS_KEY, ensureAuth, generateTraceId, getCommonParams, getToken } from '@/lib/utils'

interface RankItem {
    coin: number
    icon: string
    id: number
    name: string
}

interface RankData {
    list: RankItem[]
    myCoin: number
    myRank: number
}

// Rebate rate by total Gems spent on chats
const REBATE_TIERS = [
    { min: 1500, max: 4999, rate: 0.1, label: '1,500' },
    { min: 5000, max: 11999, rate: 0.12, label: '5,000' },
    { min: 12000, max: 24999, rate: 0.15, label: '12,000' },
    { min: 25000, max: 44999, rate: 0.18, label: '25,000' },
    { min: 45000, max: Infinity, rate: 0.2, label: '45,000' },
]

// Bonus Gems by global rank
const BONUS_TIERS = [
    { from: 1, to: 1, text: '1', coin: 5000 },
    { from: 2, to: 3, text: '2–3', coin: 3000 },
    { from: 4, to: 10, text: '4–10', coin: 1500 },
    { from: 11, to: 30, text: '11–30', coin: 600 },
    { from: 31, to: 100, text: '31–100', coin: 250 },
]

const PAGE_SIZE = 10

const calcRebate = (coin: number) => {
    const tier = REBATE_TIERS.find((t) => coin >= t.min && coin <= t.max)
    return tier ? Math.round(coin * tier.rate) : 0
}

// Bonus is based on rank only; whether a user makes the board is decided by the backend
const calcBonus = (rank: number) => {
    if (!rank) return 0
    return BONUS_TIERS.find((t) => rank >= t.from && rank <= t.to)?.coin ?? 0
}

const fmt = (n: number) => n.toLocaleString('en-US')

const serif = { fontFamily: 'Georgia, "Times New Roman", serif' }

const RulesModal = ({ onClose }: { onClose: () => void }) => (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 px-4" onClick={onClose}>
        <div
            className="relative flex max-h-[85vh] w-full max-w-[420px] flex-col rounded-2xl bg-[#fffafa]"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="flex items-center justify-between px-5 pb-3 pt-5">
                <h3 className="text-[22px] font-bold text-[#8f1f35]" style={serif}>
                    Event rules
                </h3>
                <button onClick={onClose} aria-label="Close" className="text-[28px] leading-none text-[#8a7078]">
                    ×
                </button>
            </div>
            <div className="overflow-y-auto px-5 pb-6 text-[14px] leading-relaxed text-[#3a2a2e]">
                <p className="font-bold text-[#8f1f35]">Feb 4, 16:00 – Feb 15, 16:00, 2027 (UTC+0)</p>
                <p className="mt-1">
                    You join automatically. Spending counts from the start time up to, but not including, the end
                    time.
                </p>

                <p className="mt-4">
                    Paid and free Gems spent on AI chats count, including messages, continuations, retries, voice and
                    images. Tips, other purchases, refunds and invalid activity don’t count.
                </p>

                <p className="mt-4">
                    Spend at least 1,500 Gems to earn a rebate. Your highest final rate applies to all eligible
                    spending, rounded to the nearest Gem (half up). Rates don’t stack. There’s no cap.
                </p>
                <table className="mt-3 w-full overflow-hidden rounded-md text-left">
                    <thead>
                        <tr className="bg-[#8f1f35] text-white">
                            <th className="px-3 py-2 font-bold">Gems spent on chats</th>
                            <th className="px-3 py-2 font-bold">Rebate</th>
                        </tr>
                    </thead>
                    <tbody>
                        {REBATE_TIERS.map((t, i) => (
                            <tr key={t.min} className={i % 2 === 0 ? 'bg-[#fde6ea]' : 'bg-[#fff1f3]'}>
                                <td className="px-3 py-2">
                                    {t.max === Infinity ? `${t.label}+` : `${t.label}–${fmt(t.max)}`}
                                </td>
                                <td className="px-3 py-2">{Math.round(t.rate * 100)}%</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <p className="mt-4">
                    Spend 5,000 Gems to qualify for the global leaderboard. The top 100 players’ nicknames, spending
                    and estimates are public. Rankings refresh every 10 minutes. Higher spending ranks first; ties go
                    to whoever reached that total first. Only your final rank bonus applies.
                </p>
                <table className="mt-3 w-full overflow-hidden rounded-md text-left">
                    <thead>
                        <tr className="bg-[#8f1f35] text-white">
                            <th className="px-3 py-2 font-bold">Global rank</th>
                            <th className="px-3 py-2 font-bold">Bonus Gems</th>
                        </tr>
                    </thead>
                    <tbody>
                        {BONUS_TIERS.map((t, i) => (
                            <tr key={t.text} className={i % 2 === 0 ? 'bg-[#fde6ea]' : 'bg-[#fff1f3]'}>
                                <td className="px-3 py-2">{t.text}</td>
                                <td className="px-3 py-2">{fmt(t.coin)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <p className="mt-4">
                    Estimated Gems = chat rebate + rank bonus. At rank 8 with 12,800 Gems spent, you get 12,800 × 15%
                    = 1,920, plus 1,500, for 3,420 Gems. Outside the top 100, you still keep any chat rebate.
                </p>
                <p className="mt-4">
                    Final rewards depend on verified spending and rank. Your chat rebate and rank bonus will be
                    credited automatically within 24 hours after the event ends. These Gems never expire.
                </p>
            </div>
        </div>
    </div>
)

const ChatRankPageEn = () => {
    const [data, setData] = useState<RankData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)
    const [visible, setVisible] = useState(PAGE_SIZE)
    const [showRules, setShowRules] = useState(false)

    useEffect(() => {
        document.title = 'Love at First Text'
        const load = async () => {
            try {
                await ensureAuth()
                const url = new URL(`/api/proxy/${ACCESS_KEY}/user/chatCoin/rank`, window.location.origin)
                const response = await fetch(url.toString(), {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${getToken() ?? ''}`,
                        'YY-Basic-Params': JSON.stringify(getCommonParams()),
                        'Accept': 'application/json',
                        'traceId': generateTraceId(),
                    },
                })
                if (!response.ok) throw new Error('request error')
                const json = await response.json()
                if (!json?.data) throw new Error('empty data')
                setData({
                    list: json.data.list ?? [],
                    myCoin: json.data.myCoin ?? 0,
                    myRank: json.data.myRank ?? 0,
                })
            } catch (e) {
                console.error(e)
                setError(true)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [])

    const myCoin = data?.myCoin ?? 0
    const myRank = data?.myRank ?? 0

    const { rebate, bonus, total, currentTier, nextTier } = useMemo(() => {
        const rebate = calcRebate(myCoin)
        const bonus = calcBonus(myRank)
        const idx = REBATE_TIERS.findIndex((t) => myCoin >= t.min && myCoin <= t.max)
        return {
            rebate,
            bonus,
            total: rebate + bonus,
            currentTier: idx >= 0 ? REBATE_TIERS[idx] : null,
            nextTier: idx >= 0 ? REBATE_TIERS[idx + 1] : REBATE_TIERS[0],
        }
    }, [myCoin, myRank])

    const progress = nextTier ? Math.min(100, (myCoin / nextTier.min) * 100) : 100
    const list = data?.list ?? []
    const myName = list.find((_, i) => i + 1 === myRank)?.name

    return (
        <div className="min-h-screen bg-[#fffafa] pb-28 text-[#3a2a2e]">
            <div className="mx-auto max-w-[480px]">
                <div className="relative">
                <Image
                    src="/activity/new_year/banner-en.webp"
                    alt="Love at First Text"
                    width={1760}
                    height={1172}
                    className="h-auto w-full"
                    priority
                />
                    <button
                        onClick={() => setShowRules(true)}
                        className="absolute right-4 top-3 text-[13px] font-bold underline underline-offset-4 text-[#8f1f35]"
                    >
                        Event rules
                    </button>
                </div>

                {/* Rebate */}
                <section className="px-5 pt-7">
                    <h2 className="text-[26px] font-bold leading-tight text-[#8f1f35]" style={serif}>
                        Get up to 20% back in Gems
                    </h2>
                    <p className="mt-3 text-[15px] leading-relaxed text-[#3a2a2e]">
                        Send that text you’ve been saving for Valentine’s Day. Spend 1,500 Gems on chats to start
                        earning. Your best rate applies to every eligible Gem.
                    </p>

                    <p className="mt-5 text-[14px] text-[#8a7078]">Gems spent on chats / Rebate rate</p>
                    <div className="mt-2 grid grid-cols-5 gap-1 border-b border-[#f3dde0] pb-2">
                        {REBATE_TIERS.map((t) => {
                            const active = currentTier?.min === t.min
                            return (
                                <div
                                    key={t.min}
                                    className={`flex flex-col items-center rounded-md py-2 ${active ? 'bg-[#8f1f35] text-white' : 'text-[#3a2a2e]'}`}
                                >
                                    <span className="text-[14px]">{t.label}</span>
                                    <span
                                        className={`mt-1 text-[22px] font-bold ${active ? 'text-white' : 'text-[#8f1f35]'}`}
                                        style={serif}
                                    >
                                        {Math.round(t.rate * 100)}%
                                    </span>
                                </div>
                            )
                        })}
                    </div>

                    <div className="mt-4 rounded-2xl bg-[#fde6ea] p-4">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[14px] text-[#3a2a2e]">Gems spent</p>
                                <p className="mt-1 text-[28px] font-bold text-[#8f1f35]" style={serif}>
                                    {fmt(myCoin)}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-[14px] text-[#3a2a2e]">Chat rebate (Gems)</p>
                                <p className="mt-1 text-[28px] font-bold text-[#8f1f35]" style={serif}>
                                    {fmt(rebate)}
                                </p>
                            </div>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#f6cfd6]">
                            <div className="h-full rounded-full bg-[#8f1f35]" style={{ width: `${progress}%` }} />
                        </div>
                        <p className="mt-3 text-[14px] text-[#8a7078]">
                            {nextTier
                                ? `${fmt(nextTier.min - myCoin)} more Gems to reach ${Math.round(nextTier.rate * 100)}% back.`
                                : 'You’ve reached the top rate of 20% back!'}
                        </p>
                    </div>
                </section>

                <div className="mx-5 my-7 border-t border-dashed border-[#efd3d8]" />

                {/* Leaderboard bonuses */}
                <section className="px-5">
                    <h2 className="text-[26px] font-bold leading-tight text-[#8f1f35]" style={serif}>
                        Leaderboard bonuses
                    </h2>
                    <p className="mt-3 text-[15px] leading-relaxed text-[#3a2a2e]">
                        Spend 5,000 Gems on chats to qualify. Finish in the global top 100 for an extra Valentine’s
                        treat.
                    </p>
                    <div className="mt-4 overflow-hidden">
                        <div className="flex justify-between bg-[#fde6ea] px-3 py-3 text-[14px] font-bold text-[#8f1f35]">
                            <span>Global rank</span>
                            <span>Bonus Gems</span>
                        </div>
                        {BONUS_TIERS.map((t) => (
                            <div
                                key={t.text}
                                className="flex justify-between border-b border-[#f3dde0] px-3 py-3 text-[15px]"
                            >
                                <span>{t.text}</span>
                                <span className="font-bold text-[#8f1f35]">{fmt(t.coin)}</span>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="mx-5 my-7 border-t border-dashed border-[#efd3d8]" />

                {/* Global top 100 */}
                <section className="px-5">
                    <h2 className="text-[26px] font-bold leading-tight text-[#8f1f35]" style={serif}>
                        Global top 100
                    </h2>
                    <p className="mt-2 text-[14px] text-[#8a7078]">Updated every 10 minutes · Amounts in Gems</p>

                    <div className="mt-3 overflow-hidden">
                        <div className="grid grid-cols-[44px_1fr_80px_88px] bg-[#fde6ea] px-3 py-3 text-[14px] font-bold text-[#8f1f35]">
                            <span>Rank</span>
                            <span>Player</span>
                            <span className="text-right">Spent</span>
                            <span className="text-right">Est. total</span>
                        </div>

                        {loading && <div className="py-10 text-center text-[14px] text-[#8a7078]">Loading…</div>}
                        {!loading && error && (
                            <div className="py-10 text-center text-[14px] text-[#8a7078]">
                                Failed to load. Please try again later.
                            </div>
                        )}
                        {!loading && !error && list.length === 0 && (
                            <div className="py-10 text-center text-[14px] text-[#8a7078]">No rankings yet</div>
                        )}

                        {list.slice(0, visible).map((item, i) => {
                            const rank = i + 1
                            const isMe = rank === myRank
                            const reward = calcRebate(item.coin) + calcBonus(rank)
                            return (
                                <div
                                    key={`${item.id}-${rank}`}
                                    className={`grid grid-cols-[44px_1fr_80px_88px] items-center border-b border-[#f3dde0] px-3 py-4 text-[15px] ${isMe ? 'bg-[#fde6ea]' : ''}`}
                                >
                                    <span className="font-bold text-[#8f1f35]" style={serif}>
                                        {rank}
                                    </span>
                                    <span className="truncate pr-2">
                                        {item.name}
                                        {isMe ? ' (you)' : ''}
                                    </span>
                                    <span className="text-right">{fmt(item.coin)}</span>
                                    <span className="text-right font-bold text-[#8f1f35]">{fmt(reward)}</span>
                                </div>
                            )
                        })}
                    </div>

                    {visible < list.length && (
                        <button
                            onClick={() => setVisible((v) => v + PAGE_SIZE)}
                            className="mx-auto mt-4 block text-[14px] font-bold text-[#8f1f35]"
                        >
                            Show 10 more ↓
                        </button>
                    )}

                    <p className="mt-5 text-[14px] leading-relaxed text-[#8a7078]">
                        Est. total = chat rebate + rank bonus. Final totals may change.
                        <br />
                        Reward Gems are credited automatically within 24 hours after the event ends and never expire.
                    </p>
                </section>
            </div>

            {showRules && <RulesModal onClose={() => setShowRules(false)} />}

            {/* My rank: fixed at the bottom */}
            <div className="fixed bottom-0 left-0 right-0 z-10 bg-[#8f1f35] text-white">
                <div className="mx-auto flex max-w-[480px] items-center justify-between px-5 py-4">
                    <div>
                        <p className="text-[14px]">My rank</p>
                        <p className="text-[28px] font-bold leading-tight" style={serif}>
                            {myRank > 0 ? `#${myRank}` : 'Unranked'}
                        </p>
                        {myName && <p className="text-[14px]">{myName}</p>}
                    </div>
                    <div className="text-right">
                        <p className="text-[14px]">Estimated Gems</p>
                        <p className="text-[28px] font-bold leading-tight" style={serif}>
                            {fmt(total)}
                        </p>
                        <p className="text-[14px]">
                            Chat {fmt(rebate)} + bonus {fmt(bonus)}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ChatRankPageEn
