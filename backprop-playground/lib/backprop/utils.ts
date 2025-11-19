/**
 * 수학 연산 유틸리티 함수
 */

const EPS = 1e-7;

export const clamp = (x: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, x));

export const mean = (arr: number[]) =>
  arr.reduce((a, b) => a + b, 0) / arr.length;

export const linspace = (a: number, b: number, n: number) =>
  Array.from({ length: n }, (_, i) => a + (b - a) * (i / (n - 1)));

// Box-Muller 정규분포 난수 생성
export const randn = (() => {
  let spare: number | null = null;
  return () => {
    if (spare !== null) {
      const v = spare;
      spare = null;
      return v;
    }
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    const mag = Math.sqrt(-2.0 * Math.log(u));
    spare = mag * Math.sin(2 * Math.PI * v);
    return mag * Math.cos(2 * Math.PI * v);
  };
})();

// 행렬 연산
export function zeros(rows: number, cols: number): number[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(0));
}

export function matmul(A: number[][], B: number[][]): number[][] {
  const n = A.length;
  const m = A[0].length;
  const p = B[0].length;
  const out = zeros(n, p);

  for (let i = 0; i < n; i++) {
    for (let k = 0; k < m; k++) {
      const aik = A[i][k];
      for (let j = 0; j < p; j++) {
        out[i][j] += aik * B[k][j];
      }
    }
  }
  return out;
}

export function addBias(M: number[][], b: number[]): number[][] {
  const n = M.length;
  const p = M[0].length;
  const out = zeros(n, p);

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < p; j++) {
      out[i][j] = M[i][j] + b[j];
    }
  }
  return out;
}

// 활성화 함수
export const relu = (x: number) => (x > 0 ? x : 0);
export const drelu = (x: number) => (x > 0 ? 1 : 0);
export const tanh = (x: number) => Math.tanh(x);
export const dtanh = (x: number) => 1 - Math.tanh(x) ** 2;
export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

// Binary Cross-Entropy Loss
export function bceLoss(yhat: number[], y: number[]): number {
  let sum = 0;
  for (let i = 0; i < y.length; i++) {
    const p = clamp(yhat[i], EPS, 1 - EPS);
    sum += -(y[i] * Math.log(p) + (1 - y[i]) * Math.log(1 - p));
  }
  return sum / y.length;
}

// 정확도 계산
export function calculateAccuracy(yhat: number[], y: number[]): number {
  let correct = 0;
  for (let i = 0; i < y.length; i++) {
    const predicted = yhat[i] > 0.5 ? 1 : 0;
    if (predicted === y[i]) correct++;
  }
  return (correct / y.length) * 100;
}
