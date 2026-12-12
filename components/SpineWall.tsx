/**
 * 背景书脊墙。
 * 用确定性伪随机生成（不是 Math.random），保证服务端与浏览器渲染一致、不会水合报错。
 * 视觉目标：让画面像一间光线很暗、书很多很挤的旧书库。
 */

const SPINE_COLORS = [
  ['#3A2B22', '#1F1612'],
  ['#2C3A31', '#16211B'],
  ['#3A2F3E', '#211A24'],
  ['#31343F', '#191B23'],
  ['#4A3524', '#2A1E13'],
  ['#5A3B2E', '#33211A'],
  ['#2F3B44', '#1A2228'],
  ['#40362A', '#241E16'],
  ['#4B3A3E', '#2A1F23'],
  ['#35402C', '#1D2417'],
];

function lcg(seed: number) {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

interface Spine {
  w: number;
  h: number;
  c1: string;
  c2: string;
  band: boolean;
  lean: number;
}

function buildRow(seed: number, count: number, maxH: number): Spine[] {
  const rand = lcg(seed);
  return Array.from({ length: count }, () => {
    const palette = SPINE_COLORS[Math.floor(rand() * SPINE_COLORS.length)];
    return {
      w: 8 + Math.round(rand() * 16),
      h: Math.round(maxH * (0.62 + rand() * 0.38)),
      c1: palette[0],
      c2: palette[1],
      band: rand() > 0.55,
      lean: rand() > 0.94 ? (rand() > 0.5 ? 2 : -2) : 0,
    };
  });
}

export function SpineWall({ className = '' }: { className?: string }) {
  const rows = [
    { seed: 20261212, count: 40, maxH: 168, top: '4%' },
    { seed: 77110357, count: 44, maxH: 186, top: '34%' },
    { seed: 44019122, count: 36, maxH: 150, top: '64%' },
  ];

  return (
    <div className={`spines ${className}`} aria-hidden="true">
      {rows.map((row, rowIndex) => {
        const spines = buildRow(row.seed, row.count, row.maxH);
        return (
          <div key={rowIndex} className="absolute left-0 right-0" style={{ top: row.top }}>
            <div className="flex items-end justify-center gap-[2px] px-2">
              {spines.map((spine, i) => (
                <div
                  key={i}
                  className="spine relative shrink-0"
                  style={{
                    width: spine.w,
                    height: spine.h,
                    background: `linear-gradient(90deg, ${spine.c2}, ${spine.c1} 42%, ${spine.c2})`,
                    transform: spine.lean ? `rotate(${spine.lean}deg)` : undefined,
                  }}
                >
                  {spine.band ? (
                    <>
                      <span
                        className="absolute left-[1px] right-[1px] top-[22%] h-[2px] opacity-60"
                        style={{ background: 'rgba(214,186,130,.55)' }}
                      />
                      <span
                        className="absolute left-[1px] right-[1px] bottom-[26%] h-[1px] opacity-45"
                        style={{ background: 'rgba(214,186,130,.45)' }}
                      />
                    </>
                  ) : null}
                </div>
              ))}
            </div>
            <div className="shelf-plank mt-[1px]" />
          </div>
        );
      })}
    </div>
  );
}

/** 浮尘：极慢地向上飘，制造「安静的房间」空气感 */
export function DustMotes() {
  const rand = lcg(913691);
  const motes = Array.from({ length: 16 }, () => ({
    left: 3 + rand() * 94,
    top: 12 + rand() * 78,
    size: 1 + rand() * 2.2,
    duration: 16 + rand() * 22,
    delay: rand() * 18,
    opacity: 0.25 + rand() * 0.4,
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {motes.map((mote, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-brass-light animate-drift"
          style={{
            left: `${mote.left}%`,
            top: `${mote.top}%`,
            width: mote.size,
            height: mote.size,
            opacity: mote.opacity,
            animationDuration: `${mote.duration}s`,
            animationDelay: `${mote.delay}s`,
            boxShadow: '0 0 6px rgba(199,154,78,.8)',
          }}
        />
      ))}
    </div>
  );
}
