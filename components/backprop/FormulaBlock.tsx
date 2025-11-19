/**
 * 선택된 엣지의 기울기 수식 표시 컴포넌트
 */

import type { EdgeSelection, Params, Grads } from "@/lib/backprop/types";

type Props = {
  selected: EdgeSelection;
  params: Params;
  grads?: Grads;
};

export default function FormulaBlock({ selected, params, grads }: Props) {
  if (selected.kind === "hidden-out") {
    const j = selected.h;
    const grad = grads?.dW2[j];
    const latex = String.raw`\frac{\partial L}{\partial w^{(2)}_{${j+1}}} = \frac{1}{N}\sum_{i} ( \hat{y}_i - y_i ) \, a^{(1)}_{i,${j+1}}`;

    return (
      <div className="text-sm space-y-2">
        <div className="font-mono text-xs bg-purple-100 px-2 py-1 rounded">
          엣지: h{j + 1} → y
        </div>
        <div className="text-xs text-gray-600">
          ∂L/∂w ≈{" "}
          <span className="font-mono font-semibold text-purple-700">
            {grad !== undefined ? grad.toFixed(5) : "—"}
          </span>
        </div>
        <div className="mt-2 p-3 bg-gray-50 rounded text-xs font-mono overflow-x-auto border">
          {latex}
        </div>
        <div className="text-xs text-gray-500 leading-relaxed">
          출력층 가중치의 기울기는 <strong>출력 오차 (ŷ - y)</strong>와{" "}
          <strong>은닉층 활성화 값</strong>의 곱입니다.
        </div>
      </div>
    );
  } else {
    const k = selected.inIdx;
    const j = selected.h;
    const grad = grads?.dW1[k][j];
    const act =
      params.act === "relu"
        ? "σ'(z) = [z > 0]"
        : "σ'(z) = 1 - tanh²(z)";
    const latex = String.raw`\frac{\partial L}{\partial w^{(1)}_{${k+1},${j+1}}} = \frac{1}{N}\sum_{i} \Big( (\hat{y}_i - y_i)\, w^{(2)}_{${j+1}} \, \sigma'(z^{(1)}_{i,${j+1}}) \, x_{i,${k+1}} \Big)`;

    return (
      <div className="text-sm space-y-2">
        <div className="font-mono text-xs bg-blue-100 px-2 py-1 rounded">
          엣지: x{k + 1} → h{j + 1}
        </div>
        <div className="text-xs text-gray-600">
          ∂L/∂w ≈{" "}
          <span className="font-mono font-semibold text-blue-700">
            {grad !== undefined ? grad.toFixed(5) : "—"}
          </span>
        </div>
        <div className="mt-2 p-3 bg-gray-50 rounded text-xs font-mono overflow-x-auto border">
          {latex}
        </div>
        <div className="text-xs text-gray-500 leading-relaxed">
          은닉층 가중치의 기울기는 <strong>출력 오차</strong>, 해당{" "}
          <strong>출력층 가중치</strong>, <strong>활성화 함수 미분</strong>, 그리고{" "}
          <strong>입력값</strong>의 연쇄적인 곱입니다.
        </div>
        <div className="text-xs text-gray-400 mt-1">{act}</div>
      </div>
    );
  }
}
