"use client";
import { useEffect } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";

type Block =
    | { t: "p"; text: string }
    | { t: "h"; text: string }
    | { t: "label"; left: string; right: string; text: string } // LEFT / Too vague
    | { t: "note"; label: string; text: string } // 提示詞範例 callout
    | { t: "img"; key: "cover" | "step1" | "step2" };

interface Section {
    no: string;
    title: string;
    blocks: Block[];
}

interface Content {
    docTitle: string;
    title: string;
    subtitle: string;
    sections: Section[];
    noteTitle: string;
    noteLines: string[];
    thanksLabel: string;
    thanksName: string;
    thanksText: string;
    imgAlt: Record<"cover" | "step1" | "step2", string>;
}

const CONTENT: Record<"en" | "zh-TW", Content> = {
    en: {
        docTitle: "The Creator’s Guide",
        title: "The Creator’s Guide",
        subtitle: "From the first glance to the first reply",
        imgAlt: { cover: "Cover examples", step1: "Additional information", step2: "Character’s first message" },
        sections: [
            {
                no: "01",
                title: "A distinctive cover",
                blocks: [
                    { t: "p", text: "Upload artwork or pick a style in the AI image generator. Start with a few distinctive details." },
                    { t: "img", key: "cover" },
                    { t: "label", left: "LEFT", right: "Too vague", text: "A handsome man with black hair." },
                    { t: "label", left: "RIGHT", right: "More specific", text: "A black wolf cut, amber eyes, a mole under one eye and thin gold glasses." },
                ],
            },
            {
                no: "02",
                title: "Build sexual tension",
                blocks: [
                    { t: "p", text: "Many players love a hint of sexual tension. Let them see the scene through their own eyes." },
                    { t: "h", text: "Camera angle" },
                    { t: "p", text: "Look up as he leans in for a sense of power. Meet his gaze for intimacy. Look down as he glances up to catch a vulnerable side." },
                    { t: "h", text: "Framing and gesture" },
                    { t: "p", text: "Use a close-up for eye contact. Frame him from the waist up to show him loosening his tie or adjusting his glasses." },
                    { t: "note", label: "PROMPT / Light and expression", text: "Passenger-seat POV. Rain on the windshield, neon reflected in his glasses. He loosens his tie and turns to you with a half smile." },
                ],
            },
            {
                no: "03",
                title: "Chemistry in a group",
                blocks: [
                    { t: "h", text: "Set the scene" },
                    { t: "p", text: "Try a small elevator, a lounge booth or a tall window. Bring one person closer instead of lining everyone up." },
                    { t: "h", text: "Let a glance give it away" },
                    { t: "p", text: "One man fastens your necklace, fingers lingering at your neck. The other reaches over the booth to catch his wrist, eyes fixed on you." },
                ],
            },
            {
                no: "04",
                title: "Give him a secret",
                blocks: [
                    { t: "h", text: "Who is he to you?" },
                    { t: "p", text: "Your boss catches every typo. He’s afraid of the dark and secretly keeps your handwritten notes." },
                    { t: "h", text: "Keep his voice consistent" },
                    { t: "p", text: "Pick two or three traits. Show the AI how he speaks and acts instead of listing adjectives." },
                    { t: "note", label: "SCENE / A power cut", text: "“Stay. We’re not done with your report.” He’s still holding his pen. His other hand catches your sleeve." },
                ],
            },
            {
                no: "05",
                title: "Plant a clue",
                blocks: [
                    { t: "p", text: "“Additional Information” stays off the public profile. Use it for a secret crush, private habits or details that didn’t fit in “Habits & Behaviors.”" },
                    { t: "img", key: "step1" },
                    { t: "h", text: "Decide when the secret slips out" },
                    { t: "p", text: "Only when the player asks about the stack of notes does he admit he saved the first one three years ago." },
                ],
            },
            {
                no: "06",
                title: "An opening to answer",
                blocks: [
                    { t: "h", text: "An intro that stalls" },
                    { t: "p", text: "“Hi, I’m Julian. I’m 28 years old, and I’m your new neighbor.”" },
                    { t: "h", text: "Start with an action" },
                    { t: "p", text: "Set the tone with an action and a line of dialogue. Break the silence after a fight or catch him hiding something." },
                    { t: "note", label: "SCENE / One umbrella", text: "He tilts the umbrella over you, rain soaking his shoulder. “How long are you going to stand out here? Come home with me.”" },
                    { t: "p", text: "The player can follow him, push the umbrella back or ask, “Didn’t you say you were done coming after me?”" },
                ],
            },
            {
                no: "07",
                title: "Polish with AI",
                blocks: [
                    { t: "p", text: "Tap the dice at the bottom right of the text box to have AI draft or polish your first message." },
                    { t: "img", key: "step2" },
                ],
            },
            {
                no: "08",
                title: "Creator rewards",
                blocks: [
                    { t: "h", text: "Reach more players" },
                    { t: "p", text: "Characters that players love are more likely to catch our team’s eye. We give them priority in recommendations." },
                    { t: "h", text: "You may also receive" },
                    { t: "p", text: "Gems, early access to new features and exclusive invitations to events and collaborations." },
                ],
            },
        ],
        noteTitle: "A note for you",
        noteLines: [
            "Every character is born of love and finds so much more of it in the hearts of the people they meet.",
            "Write the stories you love. Let your imagination run wild.",
            "May you never lose the joy of creating.",
        ],
        thanksLabel: "SPECIAL THANKS",
        thanksName: "Aster Vale",
        thanksText: "Thank you to our guest creator, Aster Vale, for sharing how you bring characters to life.",
    },
    "zh-TW": {
        docTitle: "角色創作指南",
        title: "角色創作指南",
        subtitle: "從第一眼心動，到第一句對話",
        imgAlt: { cover: "封面對比", step1: "附加資訊", step2: "角色的第一條訊息" },
        sections: [
            {
                no: "01",
                title: "封面：讓人一眼記住",
                blocks: [
                    { t: "p", text: "上傳喜歡的圖片，或用內建AI選擇畫風。先挑幾個有辨識度的特徵，再寫提示詞。" },
                    { t: "img", key: "cover" },
                    { t: "label", left: "左圖", right: "太籠統", text: "一個黑髮帥哥。" },
                    { t: "label", left: "右圖", right: "更有特色", text: "黑髮狼尾、琥珀色眼睛、眼下有顆淚痣，戴著金色細框眼鏡。" },
                ],
            },
            {
                no: "02",
                title: "單人構圖：營造性張力",
                blocks: [
                    { t: "p", text: "不少玩家喜歡曖昧感強的封面。試著把鏡頭當成玩家的眼睛。" },
                    { t: "h", text: "鏡頭角度" },
                    { t: "p", text: "仰視，他俯身靠近，帶來壓迫感；平視，視線相對，帶來親密感；俯視，他抬眼看你，能捕捉脆弱的一面。" },
                    { t: "h", text: "景別與動作" },
                    { t: "p", text: "近景拍眼神，半身取景呈現他鬆開領帶或推眼鏡的動作。" },
                    { t: "note", label: "提示詞範例｜光影與表情", text: "副駕視角。雨打在擋風玻璃上，霓虹映在他的鏡片裡。他鬆開領帶，轉過頭對你半笑。" },
                ],
            },
            {
                no: "03",
                title: "多人構圖：誰在看誰？",
                blocks: [
                    { t: "h", text: "先編場景，再安排站位" },
                    { t: "p", text: "電梯、酒吧卡座、落地窗前都很適合。讓一個人靠近，而不是把大家排成一排。" },
                    { t: "h", text: "用視線和動作暗示關係" },
                    { t: "p", text: "一人幫你扣項鍊，指尖停在你的頸側；另一人隔著卡座伸手抓住他的手腕，視線卻落在你身上。" },
                ],
            },
            {
                no: "04",
                title: "人設：關係加上一點反差",
                blocks: [
                    { t: "h", text: "他是你的誰？" },
                    { t: "p", text: "你的直屬上司，連一個錯字都不放過，私下卻怕黑，還偷偷留著你手寫的便條。" },
                    { t: "h", text: "讓 AI 配合他的說話方式" },
                    { t: "p", text: "挑兩三個特質，示範他怎麼說話、怎麼做，比堆砌形容詞更能讓 AI 掌握角色。" },
                    { t: "note", label: "範例｜停電之夜", text: "「留下。你的報告還沒完。」他仍握著筆，另一隻手卻拉住了你的袖口。" },
                ],
            },
            {
                no: "05",
                title: "藏好故事的伏筆",
                blocks: [
                    { t: "p", text: "「附加資訊」不會顯示在公開主頁。把暗戀、私下的習慣，或「習慣與行為」寫不下的細節放在這裡。" },
                    { t: "img", key: "step1" },
                    { t: "h", text: "決定祕密何時洩露" },
                    { t: "p", text: "只有當玩家問起那疊便條時，他才承認，第一張是三年前留下的。" },
                ],
            },
            {
                no: "06",
                title: "開場白：留一句給玩家",
                blocks: [
                    { t: "h", text: "只有自介，很難接話" },
                    { t: "p", text: "「你好，我叫朱利安，今年 28 歲，是你的新鄰居。」" },
                    { t: "h", text: "從一個動作開始" },
                    { t: "p", text: "用一個動作搭配一句對白設定基調。可以是吵架後打破沉默，或撞見他藏起什麼。" },
                    { t: "note", label: "範例｜雨夜傘", text: "他把傘全傾向你這邊，雨水淋濕了肩頭。「你打算在這裡站多久？跟我回家。」" },
                    { t: "p", text: "玩家可以跟他走、把傘推回去，或問：「你不是說過不會再來找我了嗎？」" },
                ],
            },
            {
                no: "07",
                title: "用 AI 潤飾開場白",
                blocks: [
                    { t: "p", text: "點一下輸入框右下角的骰子，就能讓 AI 生成或潤飾你的開場白。" },
                    { t: "img", key: "step2" },
                ],
            },
            {
                no: "08",
                title: "官方推薦與創作者獎勵",
                blocks: [
                    { t: "h", text: "觸及更多玩家" },
                    { t: "p", text: "玩家喜愛的角色，更容易被我們團隊看見，我們會優先將它們放進推薦。" },
                    { t: "h", text: "你也可能獲得" },
                    { t: "p", text: "鑽石、新功能搶先體驗，以及官方活動與合作的專屬邀請。" },
                ],
            },
        ],
        noteTitle: "寫給創作故事的你",
        noteLines: [
            "每個角色都因愛而誕生，也會在與玩家相遇後，收穫許許多多的愛。",
            "寫下你喜歡的故事，讓想像力自由奔放。",
            "願你永遠不缺創作的熱情。",
        ],
        thanksLabel: "特別感謝",
        thanksName: "Aster Vale",
        thanksText: "感謝特邀創作者 Aster Vale，與我們分享角色誕生的心得。",
    },
};

type Lang = keyof typeof CONTENT;

const IMAGES: Record<Lang, Record<"cover" | "step1" | "step2", { src: string; w: number; h: number }>> = {
    en: {
        cover: { src: "/creator/character.webp", w: 393, h: 318 },
        step1: { src: "/creator/step1-en.webp", w: 367, h: 471 },
        step2: { src: "/creator/step2-en.webp", w: 287, h: 287 },
    },
    "zh-TW": {
        cover: { src: "/creator/character.webp", w: 393, h: 318 },
        step1: { src: "/creator/step1-zh.webp", w: 383, h: 491 },
        step2: { src: "/creator/step2-zh.webp", w: 324, h: 371 },
    },
};

// 兩種語言 UI 配色不同
const THEME: Record<Lang, { page: string; accent: string; title: string; badgeShape: string; muted: string; badge: string; note: string; noteLabel: string; line: string }> = {
    en: {
        page: "bg-[#f6faf9]",
        accent: "text-[#2f4a45]",
        title: "text-[#2f4a45]",
        badgeShape: "rounded-md px-2 py-0.5",
        muted: "text-[#6f8480]",
        badge: "bg-[#2f4a45] text-white",
        note: "bg-[#e3f0ec]",
        noteLabel: "text-[#2f4a45]",
        line: "border-[#dbe7e4]",
    },
    "zh-TW": {
        page: "bg-[#fffaf8]",
        accent: "text-[#8f3a4a]",
        title: "text-[#222]",
        badgeShape: "rounded-full px-3.5 py-1.5",
        muted: "text-[#9a8085]",
        badge: "bg-[#f8e8ec] text-[#8f3a4a]",
        note: "bg-[#fbe9ec]",
        noteLabel: "text-[#8f3a4a]",
        line: "border-[#f0dde0]",
    },
};

const serif = { fontFamily: 'Georgia, "Noto Serif TC", "Songti TC", serif' };

const CreatorGuidePage = () => {
    const params = useParams();
    const rawLang = typeof params.lang === "string" ? params.lang : "zh-TW";
    const lang: Lang = rawLang in CONTENT ? (rawLang as Lang) : "zh-TW";
    const c = CONTENT[lang];
    const th = THEME[lang];
    const imgs = IMAGES[lang];

    useEffect(() => {
        document.title = c.docTitle;
    }, [c.docTitle]);

    return (
        <div className={`min-h-screen ${th.page} text-[#2b2b2b]`}>
            <div className="mx-auto max-w-[480px] px-5 pb-12 pt-8">
                {/* 頁頭 */}
                <header className="text-center">
                    <div className={`text-[32px] ${th.accent}`}>📖</div>
                    <h1 className={`mt-2 text-[28px] font-bold ${th.accent}`} style={serif}>
                        {c.title}
                    </h1>
                    <p className={`mt-1 text-[14px] ${th.muted}`}>{c.subtitle}</p>
                </header>

                {c.sections.map((s) => (
                    <section key={s.no} className={`mt-6 border-t pt-6 ${th.line}`}>
                        <div className="flex items-center gap-3">
                            <span className={`${th.badgeShape} text-[13px] font-bold ${th.badge}`}>{s.no}</span>
                            <h2 className={`text-[20px] font-bold ${th.title}`} style={serif}>
                                {s.title}
                            </h2>
                        </div>

                        <div className="mt-3 space-y-3 text-[15px] leading-relaxed">
                            {s.blocks.map((b, i) => {
                                switch (b.t) {
                                    case "p":
                                        return <p key={i}>{b.text}</p>;
                                    case "h":
                                        return (
                                            <h3 key={i} className={`pt-1 text-[16px] font-bold ${th.accent}`}>
                                                {b.text}
                                            </h3>
                                        );
                                    case "label":
                                        return (
                                            <div key={i}>
                                                <p className={`text-[13px] font-bold ${th.accent}`}>
                                                    {b.left} <span className={th.muted}>/</span> {b.right}
                                                </p>
                                                <p>{b.text}</p>
                                            </div>
                                        );
                                    case "note":
                                        return (
                                            <div key={i} className={`rounded-lg p-3 ${th.note}`}>
                                                <p className={`text-[12px] font-bold ${th.noteLabel}`}>{b.label}</p>
                                                <p className="mt-1">{b.text}</p>
                                            </div>
                                        );
                                    case "img": {
                                        const img = imgs[b.key];
                                        return (
                                            <Image
                                                key={i}
                                                src={img.src}
                                                alt={c.imgAlt[b.key]}
                                                width={img.w}
                                                height={img.h}
                                                className="mx-auto h-auto w-full max-w-[360px] rounded-lg"
                                            />
                                        );
                                    }
                                }
                            })}
                        </div>
                    </section>
                ))}

                {/* 結語 */}
                <section className={`mt-8 border-t pt-8 text-center ${th.line}`}>
                    <h2 className={`text-[20px] font-bold italic ${th.accent}`} style={serif}>
                        {c.noteTitle}
                    </h2>
                    <div className={`mt-3 space-y-3 text-[15px] italic leading-relaxed ${th.accent}`} style={serif}>
                        {c.noteLines.map((l) => (
                            <p key={l}>{l}</p>
                        ))}
                    </div>
                </section>

                <section className={`mt-8 border-t pt-8 text-center ${th.line}`}>
                    <p className={`text-[12px] font-bold tracking-[0.2em] ${th.muted}`}>{c.thanksLabel}</p>
                    <p className={`mt-2 text-[28px] italic ${th.accent}`} style={serif}>
                        {c.thanksName}
                    </p>
                    <p className="mt-2 text-[14px] leading-relaxed">{c.thanksText}</p>
                </section>
            </div>
        </div>
    );
};

export default CreatorGuidePage;
