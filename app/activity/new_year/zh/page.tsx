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

// 回饋比例：累計聊天消耗 -> 回饋比例
const REBATE_TIERS = [
    { min: 1500, max: 4999, rate: 0.1, label: '1,500' },
    { min: 5000, max: 11999, rate: 0.12, label: '5,000' },
    { min: 12000, max: 24999, rate: 0.15, label: '12,000' },
    { min: 25000, max: 44999, rate: 0.18, label: '25,000' },
    { min: 45000, max: Infinity, rate: 0.2, label: '45,000' },
]

// 加碼鑽石：全球名次 -> 加碼鑽石
const BONUS_TIERS = [
    { from: 1, to: 1, text: '1', coin: 5000 },
    { from: 2, to: 3, text: '2–3', coin: 3000 },
    { from: 4, to: 10, text: '4–10', coin: 1500 },
    { from: 11, to: 30, text: '11–30', coin: 600 },
    { from: 31, to: 100, text: '31–100', coin: 250 },
]

const PAGE_SIZE = 10

const getTier = (coin: number) => REBATE_TIERS.find((t) => coin >= t.min && coin <= t.max)

const calcRebate = (coin: number) => {
    const tier = getTier(coin)
    return tier ? Math.round(coin * tier.rate) : 0
}

// 加碼鑽石只按名次計算，是否上榜由後端決定
const calcBonus = (rank: number) => {
    if (!rank) return 0
    return BONUS_TIERS.find((t) => rank >= t.from && rank <= t.to)?.coin ?? 0
}

const fmt = (n: number) => n.toLocaleString('en-US')

const serif = { fontFamily: '"Noto Serif TC", "Songti TC", "Source Han Serif TC", serif' }

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <h2 className="flex items-center gap-2 text-[22px] font-bold text-[#8f1f35]" style={serif}>
        <span className="text-[18px]">✿</span>
        {children}
    </h2>
)

const RulesModal = ({ onClose }: { onClose: () => void }) => (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 px-4" onClick={onClose}>
        <div
            className="relative flex max-h-[85vh] w-full max-w-[420px] flex-col rounded-2xl bg-[#fffaf2]"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="flex items-center justify-between px-5 pb-3 pt-5">
                <h3 className="text-[20px] font-bold text-[#8f1f35]" style={serif}>
                    活動規則
                </h3>
                <button onClick={onClose} aria-label="關閉" className="text-[28px] leading-none text-[#8a7070]">
                    ×
                </button>
            </div>
            <div className="overflow-y-auto px-5 pb-6 text-[14px] leading-relaxed text-[#3a2a2a]">
                <p className="font-bold text-[#8f1f35]">2027.02.05 00:00 – 02.16 00:00（UTC+8）</p>
                <p className="mt-1">從開始時間起自動累計，結束當下及之後的消耗不計。</p>

                <p className="mt-4">
                    與 AI 角色聊天時，傳訊息、續寫、重說、語音和圖片實際扣除的儲值鑽與贈鑽都算。打賞、非聊天消費、退款及異常消耗不計。
                </p>

                <p className="mt-4">
                    未滿 1,500 鑽沒有回饋。結束時按你達到的最高比例，計算全部有效聊天消耗，四捨五入到整鑽。各檔不累加，回饋無上限。
                </p>
                <table className="mt-3 w-full overflow-hidden rounded-md text-left">
                    <thead>
                        <tr className="bg-[#8f1f35] text-white">
                            <th className="px-3 py-2 font-bold">累計聊天消耗（鑽）</th>
                            <th className="px-3 py-2 font-bold">回饋比例</th>
                        </tr>
                    </thead>
                    <tbody>
                        {REBATE_TIERS.map((t, i) => (
                            <tr key={t.min} className={i % 2 === 0 ? 'bg-[#fdeee0]' : 'bg-[#fff6ee]'}>
                                <td className="px-3 py-2">
                                    {t.max === Infinity ? `${t.label}+` : `${t.label}–${fmt(t.max)}`}
                                </td>
                                <td className="px-3 py-2">{Math.round(t.rate * 100)}%</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <p className="mt-4">
                    滿 5,000 鑽即可參與全球排名。前 100 名公開顯示暱稱、消耗與預計獎勵。每 10 分鐘更新，消耗越多排名越高；同額時先達到者優先。只領最終名次對應的一份加碼。
                </p>
                <table className="mt-3 w-full overflow-hidden rounded-md text-left">
                    <thead>
                        <tr className="bg-[#8f1f35] text-white">
                            <th className="px-3 py-2 font-bold">全球名次</th>
                            <th className="px-3 py-2 font-bold">加碼鑽石</th>
                        </tr>
                    </thead>
                    <tbody>
                        {BONUS_TIERS.map((t, i) => (
                            <tr key={t.text} className={i % 2 === 0 ? 'bg-[#fdeee0]' : 'bg-[#fff6ee]'}>
                                <td className="px-3 py-2">{t.text}</td>
                                <td className="px-3 py-2">{fmt(t.coin)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <p className="mt-4">
                    預計獲得＝聊天回饋＋排名加碼。例：用 12,800 鑽、第 8 名，回饋 12,800 × 15%＝1,920 鑽，加上 1,500 鑽，共 3,420 鑽。未進前 100 名仍可拿聊天回饋。
                </p>
                <p className="mt-4">
                    以結榜核實結果為準。聊天回饋與排名加碼鑽石將於活動結束後 24 小時內自動入帳，永久有效，沒有使用期限。
                </p>
            </div>
        </div>
    </div>
)

const ChatRankPage = () => {
    const [data, setData] = useState<RankData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)
    const [visible, setVisible] = useState(PAGE_SIZE)
    const [showRules, setShowRules] = useState(false)

    useEffect(() => {
        document.title = '與你，歲歲年年'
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
        <div className="min-h-screen bg-[#fffaf2] text-[#3a2a2a] pb-28">
            <div className="mx-auto max-w-[480px]">
                <div className="relative">
                <Image
                    src="/activity/new_year/banner-zh.webp"
                    alt="與你，歲歲年年"
                    width={1760}
                    height={1416}
                    className="h-auto w-full"
                    priority
                />
                    <button
                        onClick={() => setShowRules(true)}
                        className="absolute right-4 top-3 text-[13px] font-bold underline underline-offset-4 text-white"
                    >
                        活動規則
                    </button>
                </div>

                {/* 新春回饋禮 */}
                <section className="px-5 pt-7">
                    <SectionTitle>新春回饋禮</SectionTitle>
                    <p className="mt-3 text-[14px] leading-relaxed text-[#6b4f4f]">
                        今年的第一句「新年快樂」，想說給誰聽？
                        <br />
                        聊滿 1,500 鑽，全部聊天消耗都能享回饋。
                    </p>

                    <p className="mt-5 text-[13px] text-[#8a7070]">累計聊天消耗（鑽）/ 回饋比例</p>
                    <div className="mt-2 grid grid-cols-5 gap-1">
                        {REBATE_TIERS.map((t) => {
                            const active = currentTier?.min === t.min
                            return (
                                <div
                                    key={t.min}
                                    className={`flex flex-col items-center rounded-md py-2 ${active ? 'bg-[#8f1f35] text-white' : 'text-[#6b4f4f]'}`}
                                >
                                    <span className="text-[13px]">{t.label}</span>
                                    <span
                                        className={`mt-1 text-[20px] font-bold ${active ? 'text-white' : 'text-[#8f1f35]'}`}
                                        style={serif}
                                    >
                                        {Math.round(t.rate * 100)}%
                                    </span>
                                </div>
                            )
                        })}
                    </div>

                    <div className="mt-4 rounded-2xl bg-[#fdeee0] p-4">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[13px] text-[#8a7070]">我已消耗（鑽）</p>
                                <p className="mt-1 text-[26px] font-bold text-[#8f1f35]" style={serif}>
                                    {fmt(myCoin)}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-[13px] text-[#8a7070]">聊天回饋（鑽）</p>
                                <p className="mt-1 text-[26px] font-bold text-[#8f1f35]" style={serif}>
                                    {fmt(rebate)}
                                </p>
                            </div>
                        </div>
                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#f3d9bf]">
                            <div className="h-full rounded-full bg-[#9b1f33]" style={{ width: `${progress}%` }} />
                        </div>
                        <p className="mt-2 text-[13px] text-[#8a7070]">
                            {nextTier
                                ? `再用 ${fmt(nextTier.min - myCoin)} 鑽聊天，回饋就升到 ${Math.round(nextTier.rate * 100)}%！`
                                : '已達最高回饋比例 20%！'}
                        </p>
                    </div>
                </section>

                <div className="mx-5 my-7 border-t border-dashed border-[#e6cfc0]" />

                {/* 新春加碼禮 */}
                <section className="px-5">
                    <SectionTitle>新春加碼禮</SectionTitle>
                    <p className="mt-3 text-[14px] leading-relaxed text-[#6b4f4f]">
                        聊滿 5,000 鑽就能參與全球排名。結榜時進入前 100 名，再拿一份加碼！
                    </p>
                    <div className="mt-4 overflow-hidden rounded-md">
                        <div className="flex justify-between bg-[#fdeee0] px-3 py-3 text-[13px] text-[#8f1f35]">
                            <span>全球名次</span>
                            <span>加碼鑽石</span>
                        </div>
                        {BONUS_TIERS.map((t) => (
                            <div
                                key={t.text}
                                className="flex justify-between border-b border-[#f0e2d6] px-3 py-3 text-[14px]"
                            >
                                <span>{t.text}</span>
                                <span className="font-bold text-[#8f1f35]">{fmt(t.coin)}</span>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="mx-5 my-7 border-t border-dashed border-[#e6cfc0]" />

                {/* 全球熱聊榜 */}
                <section className="px-5">
                    <SectionTitle>
                        全球熱聊榜 <span className="mx-1">•</span> TOP 100
                    </SectionTitle>
                    <p className="mt-2 text-[13px] text-[#8a7070]">每 10 分鐘更新一次 · 單位：鑽石</p>

                    <div className="mt-3 overflow-hidden rounded-md">
                        <div className="grid grid-cols-[48px_1fr_88px_88px] bg-[#fdeee0] px-3 py-3 text-[13px] text-[#8f1f35]">
                            <span>名次</span>
                            <span>暱稱</span>
                            <span className="text-right">累計消耗</span>
                            <span className="text-right">預計獲得</span>
                        </div>

                        {loading && <div className="py-10 text-center text-[13px] text-[#8a7070]">載入中…</div>}
                        {!loading && error && (
                            <div className="py-10 text-center text-[13px] text-[#8a7070]">載入失敗，請稍後再試</div>
                        )}
                        {!loading && !error && list.length === 0 && (
                            <div className="py-10 text-center text-[13px] text-[#8a7070]">暫無排名數據</div>
                        )}

                        {list.slice(0, visible).map((item, i) => {
                            const rank = i + 1
                            const isMe = rank === myRank
                            const reward = calcRebate(item.coin) + calcBonus(rank)
                            return (
                                <div
                                    key={`${item.id}-${rank}`}
                                    className={`grid grid-cols-[48px_1fr_88px_88px] items-center border-b border-[#f0e2d6] px-3 py-4 text-[14px] ${isMe ? 'bg-[#fdeee0]' : ''}`}
                                >
                                    <span className="font-bold text-[#8f1f35]" style={serif}>
                                        {rank}
                                    </span>
                                    <span className="truncate pr-2">
                                        {item.name}
                                        {isMe ? '（我）' : ''}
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
                            className="mx-auto mt-4 block text-[13px] font-bold text-[#8f1f35]"
                        >
                            再看 10 名 ﹀
                        </button>
                    )}

                    <p className="mt-5 text-[13px] leading-relaxed text-[#8a7070]">
                        預計獲得 = 聊天回饋 + 排名加碼，以結榜結果為準。
                        <br />
                        獎勵鑽石於活動結束後 24 小時內自動入帳，永久有效。
                    </p>
                </section>
            </div>

            {showRules && <RulesModal onClose={() => setShowRules(false)} />}

            {/* 我的排名：固定在底部 */}
            <div className="fixed bottom-0 left-0 right-0 z-10 bg-[#8f1f35] text-white">
                <div className="mx-auto flex max-w-[480px] items-center justify-between px-5 py-4">
                    <div>
                        <p className="text-[13px] opacity-90">我的排名</p>
                        <p className="text-[26px] font-bold leading-tight" style={serif}>
                            {myRank > 0 ? `#${myRank}` : '未上榜'}
                        </p>
                        {myName && <p className="text-[13px]">{myName}</p>}
                    </div>
                    <div className="text-right">
                        <p className="text-[13px] opacity-90">預計獲得鑽石</p>
                        <p className="text-[26px] font-bold leading-tight" style={serif}>
                            {fmt(total)}
                        </p>
                        <p className="text-[13px]">
                            回饋 {fmt(rebate)} + 加碼 {fmt(bonus)}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ChatRankPage
