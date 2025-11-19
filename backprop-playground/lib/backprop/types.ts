/**
 * 역전파 시각화를 위한 타입 정의
 */

export type Phase = "forward" | "backward" | "update";
export type Activation = "relu" | "tanh";
export type DatasetKind = "linear" | "xor" | "moon";

export type Params = {
  W1: number[][]; // [2][H] - 입력층 → 은닉층 가중치
  b1: number[];   // [H] - 은닉층 편향
  W2: number[];   // [H] - 은닉층 → 출력층 가중치
  b2: number;     // scalar - 출력층 편향
  act: Activation; // 활성화 함수
  lr: number;     // 학습률
  H: number;      // 은닉층 노드 수
};

export type Cache = {
  X: number[][];  // [N][2] - 입력 데이터
  y: number[];    // [N] - 레이블
  z1: number[][]; // [N][H] - 은닉층 선형 출력
  a1: number[][]; // [N][H] - 은닉층 활성화 출력
  z2: number[];   // [N] - 출력층 선형 출력
  yhat: number[]; // [N] - 예측값
  loss: number;   // 손실값
};

export type Grads = {
  dW1: number[][]; // [2][H] - W1에 대한 기울기
  db1: number[];   // [H] - b1에 대한 기울기
  dW2: number[];   // [H] - W2에 대한 기울기
  db2: number;     // scalar - b2에 대한 기울기
  // 시각화용 보조 데이터
  meanAbsDz1: number[]; // [H] - 은닉층 델타의 평균 절댓값
  meanAbsDz2: number;   // scalar - 출력층 델타의 평균 절댓값
};

export type EdgeSelection =
  | { kind: "in-hidden"; inIdx: 0 | 1; h: number }
  | { kind: "hidden-out"; h: number };

export type GradientHealth = {
  status: "healthy" | "vanishing" | "exploding";
  ratio: number;
  message: string;
};
