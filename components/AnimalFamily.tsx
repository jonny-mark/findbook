/**
 * 猎户与他的动物家族。
 * 全部手绘 SVG 剪影 + 极慢的 CSS 动画（呼吸、摇尾、吐信、嗅地），
 * 不依赖位图与外部素材。要换风格，改这一支文件即可。
 */
export function AnimalFamily({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 900 330"
      className={className}
      role="img"
      aria-label="猎户与他的动物家族：西班牙猎犬、响尾蛇、美洲猎豹"
      fill="none"
    >
      <defs>
        <radialGradient id="afGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EFCB8A" stopOpacity="0.5" />
          <stop offset="55%" stopColor="#D8AC62" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#C79A4E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="afFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A9782F" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#A9782F" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 灯光 */}
      <circle cx="196" cy="240" r="180" fill="url(#afGlow)" />
      <rect x="20" y="290" width="860" height="40" fill="url(#afFloor)" />
      <path d="M24 290 L876 290" stroke="currentColor" strokeWidth="1" opacity="0.16" />

      {/* ── 猎户 ───────────────────────────────── */}
      <g transform="translate(150,290)">
        <g className="anim-breathe">
          {/* 身体：长风衣 */}
          <path
            d="M-34 0 C-34 -40 -30 -72 -26 -90 C-22 -108 -4 -116 10 -114 C26 -112 36 -100 36 -82 C36 -54 40 -26 44 0 Z"
            fill="currentColor"
            fillOpacity="0.86"
          />
          {/* 裤脚 */}
          <path d="M-8 -22 L-12 0 M28 -22 L34 0" stroke="currentColor" strokeWidth="7" strokeLinecap="round" opacity="0.86" />
          {/* 头 */}
          <circle cx="10" cy="-136" r="19" fill="currentColor" fillOpacity="0.9" />
          {/* 帽子 */}
          <path d="M-11 -146 L32 -146 L28 -154 L-7 -154 Z" fill="currentColor" fillOpacity="0.92" />
          <path d="M-4 -154 C-2 -165 22 -165 24 -154" fill="currentColor" fillOpacity="0.9" />
          {/* 手臂 */}
          <path d="M-22 -96 C-36 -90 -50 -90 -60 -84" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
          <path d="M34 -94 C56 -88 74 -82 88 -78" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
          {/* 提灯 */}
          <g stroke="currentColor" strokeWidth="1.8">
            <path d="M-60 -82 L-60 -68" />
            <rect x="-72" y="-68" width="24" height="30" rx="3" fill="#C79A4E" fillOpacity="0.28" />
            <path d="M-68 -68 C-68 -76 -52 -76 -52 -68" />
          </g>
          <circle className="anim-lantern" cx="-60" cy="-53" r="4.5" fill="#F2D296" stroke="none" />
          <circle className="anim-lantern" cx="-60" cy="-53" r="26" fill="#E9C285" opacity="0.16" />
        </g>
      </g>

      {/* 牵绳 */}
      <path
        d="M238 214 C258 226 280 222 302 214"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="5 4"
        opacity="0.4"
      />

      {/* ── 西班牙猎犬 ─────────────────────────── */}
      <g transform="translate(360,290)">
        <ellipse cx="-6" cy="2" rx="74" ry="7" fill="#A9782F" opacity="0.12" />
        <g className="anim-sniff">
          {/* 身体 */}
          <path
            d="M-56 -44 C-56 -70 -36 -80 -6 -80 C22 -80 46 -74 56 -62 C62 -54 60 -46 50 -45 L-44 -45 C-53 -45 -56 -45 -56 -44 Z"
            fill="currentColor"
            fillOpacity="0.86"
          />
          {/* 前腿 / 后腿 */}
          <path
            d="M-38 -45 L-42 0 M-18 -45 L-16 0 M36 -45 L36 0 M50 -45 L54 0"
            stroke="currentColor"
            strokeWidth="8.5"
            strokeLinecap="round"
            opacity="0.86"
          />
          {/* 头（独立圆，压在身体上沿之上） */}
          <circle cx="68" cy="-74" r="17" fill="currentColor" fillOpacity="0.92" />
          {/* 口鼻 */}
          <path d="M80 -78 C92 -78 96 -72 92 -66 C88 -61 80 -62 78 -66 Z" fill="currentColor" fillOpacity="0.92" />
          {/* 垂耳 */}
          <path d="M58 -72 C48 -66 48 -46 58 -38 C68 -44 70 -62 62 -72 Z" fill="currentColor" fillOpacity="0.5" />
          {/* 鼻子与眼睛 */}
          <circle cx="92" cy="-70" r="2.6" fill="currentColor" />
          <circle cx="76" cy="-78" r="1.9" fill="#F7F2E7" opacity="0.9" />
          {/* 尾巴 */}
          <g className="anim-wag">
            <path
              d="M-56 -64 C-74 -72 -86 -62 -82 -46"
              stroke="currentColor"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
              opacity="0.8"
            />
          </g>
        </g>
      </g>

      {/* ── 响尾蛇 ────────────────────────────── */}
      <g transform="translate(512,290)">
        <ellipse cx="10" cy="2" rx="66" ry="6" fill="#A9782F" opacity="0.1" />
        <g transform="scale(1.16)">
        <g className="anim-sway">
          {/* 盘 */}
          <path
            d="M-42 -8 C-58 -14 -60 -30 -46 -38 C-32 -46 -12 -44 2 -36 C18 -28 30 -20 40 -18"
            stroke="currentColor"
            strokeWidth="13"
            strokeLinecap="round"
            fill="none"
            opacity="0.82"
          />
          <path
            d="M-26 -10 C-40 -16 -40 -28 -30 -33"
            stroke="currentColor"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
            opacity="0.55"
          />
          {/* 竖起的颈 */}
          <path d="M40 -18 C54 -28 60 -46 56 -64" stroke="currentColor" strokeWidth="11" strokeLinecap="round" fill="none" opacity="0.9" />
          {/* 头 */}
          <ellipse cx="58" cy="-70" rx="14" ry="8" transform="rotate(-16 58 -70)" fill="currentColor" fillOpacity="0.92" />
          {/* 尾环 */}
          <g stroke="currentColor" strokeWidth="2.6" fill="none" opacity="0.65">
            <path d="M-42 -8 C-50 -4 -52 2 -48 6" />
            <path d="M-52 -10 C-60 -6 -62 1 -58 5" />
          </g>
        </g>
        <g className="anim-flick" transform="translate(70,-72)">
          <path d="M0 0 L9 -2 M9 -2 L15 -6 M9 -2 L15 3" stroke="#B4553F" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </g>
        </g>
      </g>

      {/* ── 美洲猎豹 ──────────────────────────── */}
      <g transform="translate(660,290)">
        <ellipse cx="0" cy="2" rx="90" ry="7" fill="#A9782F" opacity="0.12" />
        <g className="anim-sniff">
          {/* 身体（更低更长） */}
          <path
            d="M-70 -40 C-70 -62 -46 -72 -8 -72 C28 -72 54 -66 66 -56 C73 -49 70 -41 58 -40 L-56 -40 C-65 -40 -70 -38 -70 -40 Z"
            fill="currentColor"
            fillOpacity="0.86"
          />
          {/* 腿 */}
          <path
            d="M-52 -40 L-56 0 M-30 -40 L-28 0 M40 -40 L42 0 M58 -40 L62 0"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.86"
          />
          {/* 头（独立圆） */}
          <circle cx="76" cy="-66" r="14" fill="currentColor" fillOpacity="0.92" />
          {/* 口鼻 */}
          <path d="M86 -70 C96 -70 100 -64 96 -59 C92 -55 85 -56 84 -60 Z" fill="currentColor" fillOpacity="0.92" />
          {/* 耳朵 */}
          <path d="M66 -76 L67 -87 L76 -78 Z" fill="currentColor" fillOpacity="0.92" />
          <path d="M80 -77 L84 -87 L90 -77 Z" fill="currentColor" fillOpacity="0.92" />
          {/* 眼睛 */}
          <circle cx="82" cy="-70" r="1.7" fill="#F7F2E7" opacity="0.9" />
          {/* 长尾 */}
          <g className="anim-wag">
            <path
              d="M-70 -56 C-96 -62 -116 -48 -112 -26 C-110 -16 -102 -10 -94 -8"
              stroke="currentColor"
              strokeWidth="6.5"
              strokeLinecap="round"
              fill="none"
              opacity="0.8"
            />
          </g>
          {/* 斑点 */}
          <g fill="currentColor" opacity="0.24">
            <circle cx="-42" cy="-54" r="2.2" />
            <circle cx="-28" cy="-46" r="1.8" />
            <circle cx="-14" cy="-59" r="2.4" />
            <circle cx="2" cy="-49" r="1.9" />
            <circle cx="16" cy="-60" r="2.3" />
            <circle cx="32" cy="-48" r="1.8" />
            <circle cx="46" cy="-58" r="2.2" />
            <circle cx="58" cy="-47" r="1.8" />
            <circle cx="-6" cy="-42" r="1.6" />
            <circle cx="24" cy="-42" r="1.6" />
          </g>
        </g>
      </g>

      {/* 名字小牌，压在底线下面 */}
      <g
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontSize="9"
        letterSpacing="2.2"
        fill="currentColor"
        opacity="0.42"
        textAnchor="middle"
      >
        <text x="150" y="316">HUNTER</text>
        <text x="366" y="316">SPANIEL</text>
        <text x="524" y="316">RATTLESNAKE</text>
        <text x="664" y="316">CHEETAH</text>
      </g>

      {/* 浮尘 */}
      <g fill="#C79A4E" opacity="0.35">
        <circle cx="300" cy="180" r="1.5" className="anim-lantern" />
        <circle cx="470" cy="130" r="1.2" />
        <circle cx="640" cy="110" r="1.4" />
        <circle cx="800" cy="176" r="1.1" />
      </g>
    </svg>
  );
}

/** 单只动物的小图标（打赏档位卡上用） */
export function AnimalGlyph({ animal, className = '' }: { animal: string; className?: string }) {
  if (animal === 'rattlesnake') {
    return (
      <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
        <path
          d="M14 48 C4 44 6 32 16 30 C28 28 34 36 40 38 C48 41 52 34 50 26"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path d="M50 26 C50 18 54 14 58 12" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
        <ellipse cx="59" cy="10" rx="5" ry="3.4" fill="currentColor" opacity="0.9" />
        <path d="M12 50 L6 54" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }
  if (animal === 'cheetah') {
    return (
      <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
        <path
          d="M12 40 C12 30 22 24 34 24 C44 24 50 28 52 34 C53 38 49 41 44 41 L20 41 C14 41 12 42 12 40 Z"
          fill="currentColor"
          opacity="0.85"
        />
        <circle cx="50" cy="26" r="6" fill="currentColor" opacity="0.9" />
        <path d="M12 40 L10 50 M22 41 L21 50 M40 41 L41 50 M46 40 L48 50" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" opacity="0.8" />
        <path d="M14 29 C8 26 4 29 4 34" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <g fill="currentColor" opacity="0.3">
          <circle cx="24" cy="31" r="1.4" />
          <circle cx="32" cy="28" r="1.4" />
          <circle cx="40" cy="32" r="1.4" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 42 C12 32 22 26 34 26 C44 26 50 30 52 36 C53 40 49 43 44 43 L20 43 C14 43 12 44 12 42 Z"
        fill="currentColor"
        opacity="0.85"
      />
      <path d="M46 26 C56 22 62 26 60 32 C58 36 52 36 48 34 Z" fill="currentColor" opacity="0.9" />
      <path d="M50 30 C44 32 44 40 50 44 C56 40 56 33 51 30 Z" fill="currentColor" opacity="0.55" />
      <path d="M20 43 L18 52 M30 43 L29 52 M40 43 L41 52 M46 43 L48 52" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" opacity="0.8" />
      <path d="M13 33 C6 31 2 34 3 39" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}
