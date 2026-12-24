'use client'

import { useRef, useState } from 'react'
import styles from './contest.module.css'

// 複製活動標籤：優先 navigator.clipboard，失敗退回 execCommand，再失敗提示手動選取
export default function CopyTag({ tag, label, done, fail }: { tag: string; label: string; done: string; fail: string }) {
    const [text, setText] = useState(label)
    const tagRef = useRef<HTMLSpanElement>(null)
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

    const copy = async () => {
        let ok = false
        try {
            await navigator.clipboard.writeText(tag)
            ok = true
        } catch {
            const sel = window.getSelection()
            if (sel && tagRef.current) {
                sel.selectAllChildren(tagRef.current)
                try {
                    ok = document.execCommand('copy')
                } catch {}
                if (ok) sel.removeAllRanges()
            }
        }
        setText(ok ? done : fail)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setText(label), 2400)
    }

    return (
        <div className={styles.copy}>
            <span ref={tagRef}>{tag}</span>
            <button type="button" onClick={copy}>
                <em aria-live="polite">{text}</em>
            </button>
        </div>
    )
}
