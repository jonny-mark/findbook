/**
 * 阅读者：盘腿坐在地上、就着一盏黄铜落地灯看书的人（剪影）。
 * 用实心色块 + 亮色的书做对比，远看是一团安静的黑影，近看能看出姿态。
 * 纯 SVG，不依赖任何图片资源。
 */
export function ReaderScene({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="26 116 374 200"
      className={className}
      role="img"
      aria-label="一个人坐在灯下读书的剪影"
      fill="none"
    >
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EFCB8A" stopOpacity="0.6" />
          <stop offset="40%" stopColor="#D8AC62" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#C79A4E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lightCone" x1="0.3" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#EBC98D" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#E4C083" stopOpacity="0.03" />
        </linearGradient>
      </defs>

      {/* 光晕 */}
      <circle cx="356" cy="186" r="150" fill="url(#lampGlow)" />

      {/* 地面 */}
      <path d="M40 288 L400 288" stroke="currentColor" strokeWidth="1" opacity="0.18" />
      <ellipse cx="200" cy="276" rx="96" ry="14" fill="#A9782F" opacity="0.09" />

      {/* 灯落下的那一小片光 */}
      <path d="M332 192 L392 172 L300 282 L228 262 Z" fill="url(#lightCone)" />

      {/* 人 */}
      <g fill="currentColor">
        {/* 盘着的腿（先画，会被身体压住一点） */}
        <path
          d="M150 252 C 178 250 206 256 222 272 C 228 279 220 288 206 286 C 182 283 158 274 148 266 Z"
          fillOpacity="0.86"
        />
        {/* 躯干：微微前倾的背 */}
        <path
          d="M144 264 C 136 232 146 204 168 190 C 180 183 196 188 200 200 C 206 222 198 248 190 262 Z"
          fillOpacity="0.9"
        />
        {/* 手臂 */}
        <path
          d="M178 208 C 192 218 206 228 216 238 L 228 226 C 216 214 202 204 190 198 Z"
          fillOpacity="0.9"
        />
        <path
          d="M196 200 C 210 210 224 220 236 228 L 246 216 C 234 206 218 196 206 192 Z"
          fillOpacity="0.9"
        />
        {/* 头 + 发髻 */}
        <circle cx="196" cy="164" r="23" fillOpacity="0.92" />
        <circle cx="174" cy="150" r="9" fillOpacity="0.92" />
      </g>

      {/* 摊开的书 */}
      <g>
        <path
          d="M216 232 C 228 222 244 220 254 224 L 254 246 C 244 242 228 244 216 252 Z"
          fill="#F9F2E1"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M254 224 C 264 220 278 222 288 230 L 286 252 C 276 244 264 242 254 246 Z"
          fill="#F9F2E1"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M254 226 L 254 247" stroke="currentColor" strokeWidth="1" opacity="0.45" />
        <path d="M224 234 L 246 230 M224 240 L 246 236" stroke="currentColor" strokeWidth="0.9" opacity="0.28" />
        <path d="M262 230 L 281 235 M261 236 L 280 241" stroke="currentColor" strokeWidth="0.9" opacity="0.28" />
      </g>

      {/* 落地灯 */}
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M352 288 C 354 246 358 202 360 160" />
        <ellipse cx="352" cy="289" rx="27" ry="6" fill="currentColor" fillOpacity="0.07" />
        <path d="M322 156 L 378 140 L 392 172 L 332 190 Z" fill="#C79A4E" fillOpacity="0.3" />
        <circle cx="359" cy="182" r="5.5" fill="#F3D49A" stroke="none" />
        <path d="M360 191 L 362 199" opacity="0.35" />
      </g>

      {/* 书页上的一点高光 */}
      <ellipse cx="252" cy="238" rx="34" ry="9" fill="#E8C583" opacity="0.16" />
    </svg>
  );
}
