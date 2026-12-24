'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import styles from '../contest.module.css'
import CopyTag from '../CopyTag'

const IDEAS = [
    ['👑 Ancient Empires', 'Princes, powerful rulers, royal guards'],
    ['⚔️ Medieval Kingdoms', 'Ruthless kings, fallen knights, cold-hearted dukes'],
    ['🚀 Space Empires', 'Fleet commanders, generals, space pirates'],
    ['🌆 Futuristic Cities', 'Cyberpunk mercenaries, crime bosses, tech billionaires'],
    ['☢️ Post-Apocalyptic Worlds', 'Survivor leaders, bounty hunters, dangerous protectors'],
]

const PRIZES = [
    ['🥇 1st', '3,000', '3 Days'],
    ['🥈 2nd', '2,000', '2 Days'],
    ['🥉 3rd', '1,000', '1 Day'],
    ['4th', '500', '—'],
    ['5th', '300', '—'],
]

export default function ContestEnPage() {
    useEffect(() => {
        document.title = 'Your World, Your Male Lead'
    }, [])

    return (
        <div className={`${styles.root} ${styles.en}`}>
            <main className={styles.main}>
                <header className={styles.header}>
                    <h1 className={styles.hero}>
                        <Image src="/activity/20261224/en/hero.webp" alt="Your World, Your Male Lead" width={1440} height={1176} priority />
                    </h1>
                    <div className={styles.kicker}>Fictional World Creator Contest</div>
                    <p className={styles.lead}>
                        Build a world of your own, from a royal kingdom to a galactic empire. Create the man who lives in it and tell his love story.
                    </p>
                    <div className={styles.offerText}>Earn 50 Gems for entering. Win up to 6,050 Gems!</div>
                    <time className={styles.date}>Dec 25 – Jan 4</time>
                </header>

                <section className={styles.section}>
                    <h2>✦ What to Create</h2>
                    <p>This contest is all about fictional worlds.</p>
                    <p>Create an original male lead who lives in a world of your own making.</p>
                    <table className={styles.ideas}>
                        <thead><tr><th>Setting</th><th>Character Ideas</th></tr></thead>
                        <tbody>{IDEAS.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
                    </table>
                    <p>These are just a few ideas. Create your own fictional setting with one or more male leads!</p>
                    <p>Real-world settings, time travel, entering fictional stories, reincarnation and other off-theme entries are not eligible.</p>
                </section>

                <section className={styles.section}>
                    <h2>✦ How to Enter</h2>
                    <p>01　Create an original male lead in a fictional world.</p>
                    <p>02　Add the official event tag.</p>
                    <CopyTag tag="#WorldMaker" label="Copy tag" done="Copied ✓" fail="Hold to copy" />
                    <p>03　Publish your character publicly. Once approved, you&apos;re in!</p>
                </section>

                <section className={styles.section}>
                    <h2>✦ Creator Rewards</h2>
                    <p>💎 50 Gems for Every Creator</p>
                    <p>Every eligible creator receives 50 Gems, once per account.</p>
                    <p>🏆 Two Leaderboards. More Rewards.</p>
                    <p>Most Popular — Ranked by the number of unique players who chat with your character.</p>
                    <p>Most Engaging — Ranked by total chat exchanges.</p>
                    <p>The top five creators on each leaderboard earn bonus rewards.</p>
                    <table>
                        <thead><tr><th>Rank</th><th>Bonus Gems</th><th>Home Banner Feature</th></tr></thead>
                        <tbody>{PRIZES.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody>
                    </table>
                    <p>Gem rewards from both leaderboards stack. Banner features are awarded only once, based on your highest rank.</p>
                </section>

                <aside className={styles.section}>
                    <h2>✦ Editor&apos;s Picks</h2>
                    <p>We&apos;ll also select characters from all eligible entries to represent this event.</p>
                    <p>Your character could become the face of the event, even without making the top five!</p>
                </aside>

                <section className={styles.section}>
                    <h2>✦ Contest Rules</h2>
                    <ul>
                        <li>Only original characters created and publicly published during the event are eligible.</li>
                        <li>Include a clear cover image, a fictional setting, a backstory and a defined relationship with the player. Your opening message must be at least 100 words.</li>
                        <li>Submit as many characters as you like. Only your best-performing character counts on each leaderboard. Stats are not combined.</li>
                        <li>Only unique players and valid chat exchanges count toward rankings.</li>
                        <li>Plagiarism, fake engagement and violations of platform rules will result in disqualification.</li>
                    </ul>
                </section>

                <footer className={styles.footer}>Create the world. Bring him to life.</footer>
            </main>
        </div>
    )
}
