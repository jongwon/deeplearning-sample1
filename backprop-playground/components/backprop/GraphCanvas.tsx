/**
 * 신경망 SVG 시각화 컴포넌트
 */

import type { Params, Grads, Cache, Phase, EdgeSelection } from "@/lib/backprop/types";
import { linspace } from "@/lib/backprop/utils";

type Props = {
  params: Params;
  grads?: Grads;
  cache?: Cache;
  phase: Phase;
  selected?: EdgeSelection | null;
  onSelect: (s: EdgeSelection) => void;
};

/**
 * 값을 색상으로 변환 (음수=파랑, 양수=빨강)
 */
function toColorFromValue(v: number): string {
  const a = Math.min(1, Math.abs(v));
  const hue = v >= 0 ? 10 : 210; // red/blue
  const sat = 80;
  const light = 50 + (1 - a) * 15; // 작은 값은 옅게
  return `hsl(${hue} ${sat}% ${light}%)`;
}

/**
 * 기울기 크기를 선 두께로 변환
 */
function strokeFromMag(m: number, maxMag: number): number {
  if (maxMag < 1e-9) return 1.5;
  const r = m / maxMag;
  return 1.5 + 5.5 * Math.min(1, Math.sqrt(r));
}

/**
 * 은닉층 활성화의 평균 절댓값 계산
 */
function hMeanAbsActivation(a1: number[][], j: number): number {
  let s = 0;
  for (let i = 0; i < a1.length; i++) {
    s += Math.abs(a1[i][j]);
  }
  return s / a1.length;
}

export default function GraphCanvas({
  params: p,
  grads: g,
  cache: c,
  phase,
  selected,
  onSelect,
}: Props) {
  const H = p.H;

  // 가중치의 최댓값 (스케일링용)
  const wMax =
    phase === "backward" && g
      ? Math.max(...[...g.dW1.flat().map(Math.abs), ...g.dW2.map(Math.abs)], 1e-9)
      : Math.max(...[...p.W1.flat().map(Math.abs), ...p.W2.map(Math.abs)], 1e-9);

  // 레이아웃
  const inY = [80, 180];
  const xIn = 60;
  const xH = 220;
  const xOut = 380;
  const hY = linspace(40, 220, H);

  // 노드 색상 (phase별)
  const nodeFill = (j: number) => {
    if (phase === "backward" && g) {
      // 역전파: 델타 크기로 색상 결정
      const v = g.meanAbsDz1[j];
      const m = Math.max(...g.meanAbsDz1, 1e-9);
      return `hsl(280 60% ${60 - 30 * (v / m)}%)`; // 보라~진보라
    }
    if (c) {
      // 순전파: 활성화 크기로 색상 결정
      const m = Math.max(1e-9, hMeanAbsActivation(c.a1, j));
      return `hsl(120 50% ${65 - 35 * Math.min(1, m)}%)`; // 연녹~진녹
    }
    return "#ddd";
  };

  return (
    <svg
      viewBox="0 0 460 260"
      className="w-full h-[280px] rounded border bg-white"
    >
      {/* 엣지: 입력 -> 은닉 */}
      {([0, 1] as const).map((k) =>
        hY.map((yy, j) => {
          const w = p.W1[k][j];
          const grad = g?.dW1[k][j] ?? 0;
          const v = phase === "backward" ? grad : w;
          const stroke = toColorFromValue(v);
          const sw = strokeFromMag(Math.abs(v), wMax);
          const isSel =
            selected &&
            selected.kind === "in-hidden" &&
            selected.inIdx === k &&
            selected.h === j;

          return (
            <line
              key={`ih-${k}-${j}`}
              x1={xIn}
              y1={inY[k]}
              x2={xH}
              y2={yy}
              stroke={stroke}
              strokeWidth={isSel ? sw + 2 : sw}
              opacity={isSel ? 1 : 0.9}
              onClick={() =>
                onSelect({ kind: "in-hidden", inIdx: k as 0 | 1, h: j })
              }
              className="cursor-pointer hover:opacity-100 transition-opacity"
            />
          );
        })
      )}

      {/* 엣지: 은닉 -> 출력 */}
      {hY.map((yy, j) => {
        const w = p.W2[j];
        const grad = g?.dW2[j] ?? 0;
        const v = phase === "backward" ? grad : w;
        const stroke = toColorFromValue(v);
        const sw = strokeFromMag(Math.abs(v), wMax);
        const isSel = selected && selected.kind === "hidden-out" && selected.h === j;

        return (
          <line
            key={`ho-${j}`}
            x1={xH}
            y1={yy}
            x2={xOut}
            y2={130}
            stroke={stroke}
            strokeWidth={isSel ? sw + 2 : sw}
            opacity={isSel ? 1 : 0.9}
            onClick={() => onSelect({ kind: "hidden-out", h: j })}
            className="cursor-pointer hover:opacity-100 transition-opacity"
          />
        );
      })}

      {/* 노드: 입력층 */}
      {[0, 1].map((k) => (
        <g key={`in-${k}`}>
          <circle cx={xIn} cy={inY[k]} r={16} fill="#e0e7ff" stroke="#4f46e5" strokeWidth={2} />
          <text
            x={xIn}
            y={inY[k]}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="12"
            fontWeight="600"
            fill="#4f46e5"
          >
            x{k + 1}
          </text>
        </g>
      ))}

      {/* 노드: 은닉층 */}
      {hY.map((yy, j) => (
        <g key={`h-${j}`}>
          <circle cx={xH} cy={yy} r={16} fill={nodeFill(j)} stroke="#555" strokeWidth={2} />
          <text
            x={xH}
            y={yy}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="11"
            fontWeight="600"
            fill="#fff"
          >
            h{j + 1}
          </text>
        </g>
      ))}

      {/* 노드: 출력층 */}
      <g>
        <circle
          cx={xOut}
          cy={130}
          r={18}
          fill={phase === "backward" ? "#fef3c7" : "#e5e7eb"}
          stroke="#444"
          strokeWidth={2}
        />
        <text
          x={xOut}
          y={130}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="12"
          fontWeight="600"
          fill="#444"
        >
          ŷ
        </text>
      </g>

      {/* 레이어 라벨 */}
      <text x={xIn} y={20} textAnchor="middle" fontSize="13" fontWeight="600" fill="#4f46e5">
        입력층
      </text>
      <text x={xH} y={20} textAnchor="middle" fontSize="13" fontWeight="600" fill="#7c3aed">
        은닉층
      </text>
      <text x={xOut} y={20} textAnchor="middle" fontSize="13" fontWeight="600" fill="#ea580c">
        출력층
      </text>
    </svg>
  );
}
