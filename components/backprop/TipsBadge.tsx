/**
 * 기울기 건강도 배지 컴포넌트
 */

import type { Cache, Grads } from "@/lib/backprop/types";
import { checkGradientHealth } from "@/lib/backprop/network";

type Props = {
  cache?: Cache;
  grads?: Grads;
};

export default function TipsBadge({ cache, grads }: Props) {
  if (!cache || !grads) {
    return (
      <div className="text-xs text-gray-500 p-2 bg-gray-50 rounded">
        학습을 시작하면 기울기 상태를 확인할 수 있습니다.
      </div>
    );
  }

  const health = checkGradientHealth(grads);

  const toneClass = {
    healthy: "bg-green-50 text-green-700 border-green-200",
    vanishing: "bg-amber-50 text-amber-700 border-amber-200",
    exploding: "bg-red-50 text-red-700 border-red-200",
  }[health.status];

  const icon = {
    healthy: "✅",
    vanishing: "⚠️",
    exploding: "🔥",
  }[health.status];

  return (
    <div className={`text-xs p-3 rounded border ${toneClass}`}>
      <div className="font-semibold mb-1">
        {icon} 기울기 흐름 상태
      </div>
      <div className="mb-2">
        비율: <span className="font-mono font-semibold">{health.ratio.toFixed(2)}</span>
      </div>
      <div className="leading-relaxed">{health.message}</div>
    </div>
  );
}
