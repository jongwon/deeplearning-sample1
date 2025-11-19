/**
 * 데이터셋 생성 함수
 */

import type { DatasetKind } from "./types";

export function makeDataset(
  kind: DatasetKind,
  n = 200,
  noise = 0.1,
  seed = 0
): { X: number[][]; y: number[] } {
  // 간단한 PRNG (재현성을 위해)
  const rng = (() => {
    let s = seed || 1;
    return () => {
      s = (s * 1664525 + 1013904223) % 0xffffffff;
      return s / 0xffffffff;
    };
  })();

  const jitter = () => (rng() - 0.5) * noise;
  const X: number[][] = [];
  const y: number[] = [];

  if (kind === "xor") {
    // XOR 패턴: (0,0)→0, (0,1)→1, (1,0)→1, (1,1)→0
    const corners = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ];
    for (let i = 0; i < n; i++) {
      const c = corners[i % 4];
      X.push([c[0] + jitter(), c[1] + jitter()]);
      y.push(c[0] ^ c[1]);
    }
  } else if (kind === "moon") {
    // Two moons 패턴
    const perClass = Math.floor(n / 2);
    for (let i = 0; i < perClass; i++) {
      const t = (i / perClass) * Math.PI;
      // 위쪽 달
      X.push([Math.cos(t) * 0.5 + 0.5 + jitter(), Math.sin(t) * 0.5 + 0.3 + jitter()]);
      y.push(0);
      // 아래쪽 달
      X.push([1 - Math.cos(t) * 0.5 + jitter(), 0.7 - Math.sin(t) * 0.5 + jitter()]);
      y.push(1);
    }
  } else {
    // 선형 분리 가능: y = 1 if x1 + x2 > 1
    for (let i = 0; i < n; i++) {
      const x1 = rng();
      const x2 = rng();
      X.push([x1 + jitter(), x2 + jitter()]);
      y.push(x1 + x2 > 1 ? 1 : 0);
    }
  }

  return { X, y };
}
