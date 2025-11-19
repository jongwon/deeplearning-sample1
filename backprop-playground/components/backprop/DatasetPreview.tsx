/**
 * 데이터셋 2D 시각화 컴포넌트
 */

type Props = {
  X: number[][];
  y: number[];
};

export default function DatasetPreview({ X, y }: Props) {
  const size = 140;
  const pad = 10;
  const s = size - pad * 2;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-full h-[160px] bg-gray-50 border rounded"
    >
      <rect x={0} y={0} width={size} height={size} fill="#fafafa" />

      {/* 데이터 포인트 */}
      {X.map((p, i) => {
        const cx = pad + p[0] * s;
        const cy = pad + (1 - p[1]) * s;
        const c = y[i] > 0.5 ? "#ef4444" : "#3b82f6";
        return (
          <circle key={i} cx={cx} cy={cy} r={2.5} fill={c} opacity={0.85} />
        );
      })}

      {/* 축 */}
      <line
        x1={pad}
        y1={size - pad}
        x2={size - pad}
        y2={size - pad}
        stroke="#ddd"
        strokeWidth={1.5}
      />
      <line
        x1={pad}
        y1={pad}
        x2={pad}
        y2={size - pad}
        stroke="#ddd"
        strokeWidth={1.5}
      />

      {/* 축 레이블 */}
      <text
        x={size - pad + 5}
        y={size - pad + 5}
        fontSize="10"
        fill="#999"
      >
        x₁
      </text>
      <text x={pad - 5} y={pad - 5} fontSize="10" fill="#999">
        x₂
      </text>
    </svg>
  );
}
