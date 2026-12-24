'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import styles from '../contest.module.css'
import CopyTag from '../CopyTag'

const A = '/activity/20261224/zh-TW'

const Divider = ({ flip }: { flip?: boolean }) => (
    <Image src={`${A}/brush-divider.png`} alt="" aria-hidden="true" width={481} height={67}
        className={`${styles.divider} ${flip ? styles.flip : ''}`} />
)

const IDEAS = [
    ['👑 架空王朝', '攝政王、敵國皇子、禁衛統領'],
    ['⚔️ 西方王國', '年輕暴君、墮落騎士、冷血公爵'],
    ['🚀 星際帝國', '星艦指揮官、帝國元帥、星際海盜'],
    ['🌆 未來都市', '義體傭兵、地下首領、科技財閥'],
    ['☢️ 末日廢土', '基地領袖、流浪獵人、危險的庇護者'],
]

const PRIZES = [
    ['🥇 第 1 名', '3,000', '3 天'],
    ['🥈 第 2 名', '2,000', '2 天'],
    ['🥉 第 3 名', '1,000', '1 天'],
    ['第 4 名', '500', '—'],
    ['第 5 名', '300', '—'],
]

export default function ContestZhPage() {
    useEffect(() => {
        document.title = '你的世界，你的男主'
    }, [])

    return (
        <div className={`${styles.root} ${styles.zh}`}>
            <main className={styles.main}>
                <header className={styles.header}>
                    <h1 className={styles.hero}>
                        <Image src={`${A}/hero.webp`} alt="你的世界，你的男主" width={1440} height={1110} priority />
                    </h1>
                    <div className={styles.kicker}>架空世界男主創作大賽</div>
                    <div className={styles.inkIntro} role="group">
                        <Image src={`${A}/intro-01.png`} alt="從古老王朝到星際帝國" width={865} height={104} />
                        <Image src={`${A}/intro-02.png`} alt="創造一個不存在於現實的世界" width={865} height={104} />
                        <Image src={`${A}/intro-03.png`} alt="寫下屬於他的" width={865} height={104} />
                        <Image src={`${A}/intro-04.png`} alt="身份、命運與愛情" width={865} height={104} />
                    </div>
                    <div className={styles.inkOffer} role="group">
                        <Image src={`${A}/reward-01.png`} alt="參與即贈 50 鑽石" width={690} height={87} />
                        <Image src={`${A}/reward-02.png`} alt="最高可獲 6,050 鑽石" width={690} height={87} />
                    </div>
                    <time className={styles.inkDate}>12.25 — 01.04</time>
                </header>

                <Divider />
                <section className={styles.section}>
                    <h2>✦ 這次，創造怎樣的他？</h2>
                    <p>本期限定「架空世界」主題，請創作一位生活在虛構世界中的原創男主。</p>
                    <table className={styles.ideas}>
                        <thead><tr><th>世界觀</th><th>創作靈感</th></tr></thead>
                        <tbody>{IDEAS.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
                    </table>
                    <p>以上僅為靈感參考，歡迎創造更多獨特的架空世界，單人、多人角色皆可參加。</p>
                    <p>本期不接受現實背景、穿越、穿書、重生及其他非架空世界主題作品。</p>
                </section>

                <Divider flip />
                <section className={styles.section}>
                    <h2>✦ 如何參加？</h2>
                    <p>01　創作符合主題的全新原創男主角色。</p>
                    <p>02　添加本期指定活動標籤。</p>
                    <CopyTag tag="#造世計畫" label="複製標籤" done="已複製 ✓" fail="長按複製" />
                    <p>03　公開發布並通過審核，即可參賽。</p>
                </section>

                <Divider />
                <section className={styles.section}>
                    <h2>✦ 創作獎勵</h2>
                    <p>💎 參與即贈 50 鑽石</p>
                    <p>每位符合資格的創作者皆可獲得，每個帳號限領一次。</p>
                    <p>🏆 雙榜額外獎勵</p>
                    <p>人氣榜｜依聊天人數排名<br />熱聊榜｜依聊天次數排名</p>
                    <p>兩大榜單各自評選前五名。</p>
                    <table>
                        <thead><tr><th>排名</th><th>額外鑽石</th><th>首頁 Banner 推薦</th></tr></thead>
                        <tbody>{PRIZES.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody>
                    </table>
                    <p>雙榜鑽石獎勵可疊加，Banner 推薦不重複發放，以最高名次為準。</p>
                </section>

                <Divider flip />
                <aside className={styles.section}>
                    <h2>✦ 官方主題精選</h2>
                    <p>我們也會從所有參賽作品中挑選適合的角色，作為本期活動的主題角色展示。</p>
                    <p>即使沒有上榜，你的作品也有機會成為本期主角！</p>
                </aside>

                <Divider />
                <section className={styles.section}>
                    <h2>✦ 參賽須知</h2>
                    <ul>
                        <li>僅限活動期間內全新創作並公開發布的原創角色。</li>
                        <li>須具備清晰封面、明確的架空世界觀、角色背景及玩家關係，開場白至少 150 字。</li>
                        <li>可投稿多個角色，各榜單分別取個人成績最高的角色排名，數據不累計。</li>
                        <li>聊天人數採不重複玩家計算，聊天次數以有效對話為準。</li>
                        <li>抄襲、刷榜或違反平台規範者，將取消獲獎資格。</li>
                    </ul>
                </section>

                <Divider flip />
                <footer className={styles.footer}>世界由你創造，故事從他開始。</footer>
            </main>
        </div>
    )
}
