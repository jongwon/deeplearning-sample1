/**
 * 손실 히스토리 그래프 컴포넌트
 */

type Props = {
  history: number[];
};

export default function LossSparkline({ history }: Props) {
  const w = 600;
  const h = 100;
  const pad = 8;

  if (history.length < 2) {
    return (
      <div className="text-sm text-gray-500 text-center py-8">
        학습을 시작하면 손실 변화가 표시됩니다.
      </div>
    );
  }

  const xs = history.map(
    (_, i) => pad + (i / (history.length - 1)) * (w - pad * 2)
  );

  const lo = Math.min(...history);
  const hi = Math.max(...history);
  const range = Math.max(1e-9, hi - lo);

  const ys = history.map(
    (v) => pad + (1 - (v - lo) / range) * (h - pad * 2)
  );

  const d = [
    "M",
    xs[0],
    ys[0],
    ...xs.slice(1).flatMap((x, i) => ["L", x, ys[i + 1]]),
  ].join(" ");

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[100px]">
        {/* 그리드 라인 */}
        <line
          x1={pad}
          y1={h - pad}
          x2={w - pad}
          y2={h - pad}
          stroke="#e5e7eb"
          strokeWidth={1}
        />

        {/* 손실 라인 */}
        <path d={d} fill="none" stroke="#8b5cf6" strokeWidth={2.5} />

        {/* 시작/끝 점 */}
        <circle cx={xs[0]} cy={ys[0]} r={3} fill="#6366f1" />
        <circle
          cx={xs[xs.length - 1]}
          cy={ys[ys.length - 1]}
          r={3}
          fill="#ef4444"
        />
      </svg>

      {/* 통계 정보 */}
      <div className="flex justify-between text-xs text-gray-600 mt-2">
        <div>
          시작: <span className="font-mono font-semibold">{history[0].toFixed(4)}</span>
        </div>
        <div>
          현재: <span className="font-mono font-semibold text-purple-600">{history[history.length - 1].toFixed(4)}</span>
        </div>
        <div>
          Epochs: <span className="font-semibold">{history.length}</span>
        </div>
      </div>
    </div>
  );
}
