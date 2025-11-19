"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

import type {
  Phase,
  Params,
  Cache,
  Grads,
  EdgeSelection,
  DatasetKind,
  Activation,
} from "@/lib/backprop/types";
import { initParams, forward, backward, applyUpdate, checkGradientHealth } from "@/lib/backprop/network";
import { makeDataset } from "@/lib/backprop/dataset";
import { clamp } from "@/lib/backprop/utils";

import GraphCanvas from "./GraphCanvas";
import DatasetPreview from "./DatasetPreview";
import FormulaBlock from "./FormulaBlock";
import TipsBadge from "./TipsBadge";
import LossSparkline from "./LossSparkline";

export default function BackpropPlayground() {
  const [phase, setPhase] = React.useState<Phase>("forward");
  const [kind, setKind] = React.useState<DatasetKind>("xor");
  const [noise, setNoise] = React.useState(0.08);
  const [H, setH] = React.useState(3);
  const [params, setParams] = React.useState<Params>(() =>
    initParams(3, "relu", 0.5)
  );
  const [data, setData] = React.useState(() => makeDataset(kind, 200, noise));
  const [cache, setCache] = React.useState<Cache | undefined>(undefined);
  const [grads, setGrads] = React.useState<Grads | undefined>(undefined);
  const [lossHistory, setLossHistory] = React.useState<number[]>([]);
  const [running, setRunning] = React.useState(false);
  const [selected, setSelected] = React.useState<EdgeSelection | null>(null);

  // 데이터/구조 변경 시 초기화
  React.useEffect(() => {
    const newParams = initParams(H, params.act, params.lr);
    setParams(newParams);
    const ds = makeDataset(kind, 200, noise);
    setData(ds);
    const c = forward(ds.X, ds.y, newParams);
    setCache(c);
    setGrads(undefined);
    setPhase("forward");
    setLossHistory([c.loss]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [H, kind, noise]);

  // 러닝 루프
  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => step(), 350);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phase, params, data, cache, grads]);

  function step() {
    if (!cache) {
      const c = forward(data.X, data.y, params);
      setCache(c);
      setLossHistory((h) => [...h, c.loss]);
      setPhase("forward");
      return;
    }

    if (phase === "forward") {
      const g = backward(cache, params);
      setGrads(g);
      setPhase("backward");
    } else if (phase === "backward" && grads) {
      const np = applyUpdate(params, grads);
      const c2 = forward(data.X, data.y, np);
      setParams(np);
      setCache(c2);
      setLossHistory((h) => [...h, c2.loss]);
      setPhase("update");
    } else {
      setPhase("forward");
    }
  }

  function reset() {
    const np = initParams(H, params.act, params.lr);
    setParams(np);
    const ds = makeDataset(kind, 200, noise);
    setData(ds);
    const c = forward(ds.X, ds.y, np);
    setCache(c);
    setGrads(undefined);
    setLossHistory([c.loss]);
    setPhase("forward");
    setRunning(false);
  }

  const lrStr = params.lr.toFixed(3);

  return (
    <div className="mx-auto max-w-7xl p-6 space-y-6">
      {/* 헤더 */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              🧠 역전파 시각화 플레이그라운드
            </h1>
            <p className="text-gray-600 mt-1">
              신경망이 어떻게 학습하는지 눈으로 확인해보세요
            </p>
          </div>
        </div>

        {/* 컨트롤 */}
        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={kind}
            onValueChange={(v) => setKind(v as DatasetKind)}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="데이터셋" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="linear">선형 분리</SelectItem>
              <SelectItem value="xor">XOR</SelectItem>
              <SelectItem value="moon">Moon</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">노이즈</span>
            <Input
              type="range"
              min={0}
              max={0.3}
              step={0.01}
              value={noise}
              onChange={(e) => setNoise(parseFloat(e.target.value))}
              className="w-32"
            />
            <span className="text-xs text-gray-500 w-12 text-right">
              {noise.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">은닉층</span>
            <Input
              type="number"
              min={1}
              max={6}
              value={H}
              onChange={(e) =>
                setH(clamp(parseInt(e.target.value || "3"), 1, 6))
              }
              className="w-16"
            />
          </div>

          <Select
            value={params.act}
            onValueChange={(v) =>
              setParams({ ...params, act: v as Activation })
            }
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="활성화 함수" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relu">ReLU</SelectItem>
              <SelectItem value="tanh">tanh</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">학습률</span>
            <Input
              type="range"
              min={0.01}
              max={1.0}
              step={0.01}
              value={params.lr}
              onChange={(e) =>
                setParams({ ...params, lr: parseFloat(e.target.value) })
              }
              className="w-32"
            />
            <span className="text-xs text-gray-500 w-12 text-right font-mono">
              {lrStr}
            </span>
          </div>

          <div className="flex gap-2 ml-auto">
            <Button variant="outline" onClick={reset}>
              🔄 초기화
            </Button>
            <Button variant="secondary" onClick={step}>
              ➡️ 1 Step
            </Button>
            <Button onClick={() => setRunning((r) => !r)}>
              {running ? "⏸ 일시정지" : "▶️ 자동 실행"}
            </Button>
          </div>
        </div>
      </div>

      {/* 메인 그리드 */}
      <div className="grid grid-cols-12 gap-6">
        {/* 데이터셋 프리뷰 */}
        <Card className="col-span-3 p-4">
          <div className="text-sm font-semibold mb-3 text-gray-700">
            📊 데이터셋
          </div>
          <DatasetPreview X={data.X} y={data.y} />
          <div className="text-xs text-gray-600 mt-3 space-y-1">
            <div>
              손실: <span className="font-mono font-semibold text-purple-600">{cache?.loss.toFixed(4)}</span>
            </div>
            <div>
              단계: <span className="font-semibold text-blue-600">{phase === "forward" ? "순전파" : phase === "backward" ? "역전파" : "업데이트"}</span>
            </div>
          </div>
        </Card>

        {/* 신경망 그래프 */}
        <Card className="col-span-6 p-4">
          <div className="text-sm font-semibold mb-3 text-gray-700">
            🕸️ 신경망 구조 ({params.H}개 은닉 노드)
          </div>
          <GraphCanvas
            params={params}
            grads={grads}
            cache={cache}
            phase={phase}
            selected={selected}
            onSelect={setSelected}
          />
          <div className="mt-3 text-xs text-gray-600">
            💡 <strong>엣지를 클릭</strong>하면 기울기 계산 과정을 볼 수 있습니다
          </div>
        </Card>

        {/* Inspector */}
        <Card className="col-span-3 p-4 space-y-3">
          <div className="text-sm font-semibold text-gray-700">
            🔍 Inspector
          </div>
          {selected ? (
            <FormulaBlock selected={selected} params={params} grads={grads} />
          ) : (
            <div className="text-sm text-gray-500">
              엣지를 클릭하면 ∂L/∂w 체인 룰을 보여줍니다.
            </div>
          )}
          <TipsBadge cache={cache} grads={grads} />
        </Card>
      </div>

      {/* 손실 히스토리 */}
      <Card className="p-4">
        <div className="text-sm font-semibold mb-3 text-gray-700">
          📈 손실 변화 (Loss History)
        </div>
        <LossSparkline history={lossHistory} />
      </Card>
    </div>
  );
}
