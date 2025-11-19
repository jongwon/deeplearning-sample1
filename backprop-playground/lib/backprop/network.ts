/**
 * 신경망 순전파/역전파 구현
 */

import type { Params, Cache, Grads, Activation, GradientHealth } from "./types";
import {
  zeros,
  matmul,
  addBias,
  relu,
  drelu,
  tanh as tanhFn,
  dtanh,
  sigmoid,
  bceLoss,
  mean,
  randn,
} from "./utils";

/**
 * 신경망 파라미터 초기화 (He initialization)
 */
export function initParams(
  H: number,
  act: Activation,
  lr: number
): Params {
  const W1 = zeros(2, H);
  const b1 = Array(H).fill(0);
  const W2 = Array(H).fill(0);
  const b2 = 0;

  // He 초기화
  const s1 = Math.sqrt(2 / (2 + H));
  const s2 = Math.sqrt(2 / (H + 1));

  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < H; j++) {
      W1[i][j] = randn() * s1;
    }
  }

  for (let j = 0; j < H; j++) {
    W2[j] = randn() * s2;
  }

  return { W1, b1, W2, b2, act, lr, H };
}

/**
 * 순전파 (Forward Propagation)
 */
export function forward(X: number[][], y: number[], p: Params): Cache {
  const N = X.length;

  // z1 = X @ W1 + b1
  const z1 = addBias(matmul(X, p.W1), p.b1);

  // a1 = activation(z1)
  const a1 = z1.map((row) =>
    row.map((v) => (p.act === "relu" ? relu(v) : tanhFn(v)))
  );

  // z2 = a1 @ W2 + b2
  const z2 = a1.map((row) =>
    row.reduce((sum, a, j) => sum + a * p.W2[j], p.b2)
  );

  // yhat = sigmoid(z2)
  const yhat = z2.map(sigmoid);

  // loss = BCE(yhat, y)
  const loss = bceLoss(yhat, y);

  return { X, y, z1, a1, z2, yhat, loss };
}

/**
 * 역전파 (Backward Propagation)
 */
export function backward(cache: Cache, p: Params): Grads {
  const { X, y, z1, a1, yhat } = cache;
  const N = X.length;
  const H = p.H;

  // 출력층 기울기: dL/dz2 = yhat - y (sigmoid + BCE 조합)
  const dz2 = yhat.map((v, i) => v - y[i]);

  // dW2 = a1^T @ dz2 / N
  const dW2 = Array(H).fill(0);
  for (let j = 0; j < H; j++) {
    let sum = 0;
    for (let i = 0; i < N; i++) {
      sum += a1[i][j] * dz2[i];
    }
    dW2[j] = sum / N;
  }

  const db2 = mean(dz2);

  // 은닉층 기울기: dz1 = (dz2 * W2^T) ⊙ act'(z1)
  const dz1 = zeros(N, H);
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < H; j++) {
      const da = dz2[i] * p.W2[j];
      const g = p.act === "relu" ? drelu(z1[i][j]) : dtanh(z1[i][j]);
      dz1[i][j] = da * g;
    }
  }

  // dW1 = X^T @ dz1 / N
  const dW1 = zeros(2, H);
  for (let k = 0; k < 2; k++) {
    for (let j = 0; j < H; j++) {
      let sum = 0;
      for (let i = 0; i < N; i++) {
        sum += X[i][k] * dz1[i][j];
      }
      dW1[k][j] = sum / N;
    }
  }

  // db1 = mean(dz1, axis=0)
  const db1 = Array(H).fill(0);
  for (let j = 0; j < H; j++) {
    let sum = 0;
    for (let i = 0; i < N; i++) {
      sum += dz1[i][j];
    }
    db1[j] = sum / N;
  }

  // 시각화용: 델타의 평균 절댓값
  const meanAbsDz1 = Array(H).fill(0);
  for (let j = 0; j < H; j++) {
    let sum = 0;
    for (let i = 0; i < N; i++) {
      sum += Math.abs(dz1[i][j]);
    }
    meanAbsDz1[j] = sum / N;
  }

  const meanAbsDz2 = mean(dz2.map(Math.abs));

  return { dW1, db1, dW2, db2, meanAbsDz1, meanAbsDz2 };
}

/**
 * 파라미터 업데이트 (Gradient Descent)
 */
export function applyUpdate(p: Params, g: Grads): Params {
  const np: Params = {
    ...p,
    W1: p.W1.map((row) => [...row]),
    b1: [...p.b1],
    W2: [...p.W2],
  };

  // W1 -= lr * dW1
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < p.H; j++) {
      np.W1[i][j] -= p.lr * g.dW1[i][j];
    }
  }

  // b1 -= lr * db1
  for (let j = 0; j < p.H; j++) {
    np.b1[j] -= p.lr * g.db1[j];
  }

  // W2 -= lr * dW2
  for (let j = 0; j < p.H; j++) {
    np.W2[j] -= p.lr * g.dW2[j];
  }

  // b2 -= lr * db2
  np.b2 -= p.lr * g.db2;

  return np;
}

/**
 * 기울기 건강도 체크 (Vanishing/Exploding 감지)
 */
export function checkGradientHealth(grads: Grads): GradientHealth {
  const gIn = mean(grads.meanAbsDz1);
  const gOut = grads.meanAbsDz2;
  const ratio = gIn > 1e-9 ? gOut / gIn : 1;

  let status: GradientHealth["status"] = "healthy";
  let message = "정상적인 기울기 흐름";

  if (ratio < 0.3) {
    status = "vanishing";
    message = "기울기 소실 경향 (Vanishing Gradient)";
  } else if (ratio > 3.0) {
    status = "exploding";
    message = "기울기 폭발 경향 (Exploding Gradient)";
  }

  return { status, ratio, message };
}
