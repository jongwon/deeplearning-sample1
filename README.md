# 딥러닝 시뮬레이터 모음

신경망의 학습 과정을 시각적으로 이해할 수 있는 인터랙티브 시뮬레이터들입니다.

## 📚 프로젝트 구성

### 1. 신경망 학습 시뮬레이터 (HTML)
**파일**: `neural-network-simulator.html`

간단한 과일 분류 신경망(3-2-1)을 통해 신경망의 기본 원리를 학습합니다.

**주요 기능**:
- 🍎🍊 과일 특성(무게, 당도, 색상)으로 사과/오렌지 분류
- 실시간 신경망 구조 시각화
- 가중치 변화 애니메이션
- 학습 통계 (Epoch, Loss, Accuracy)
- 예측 테스트 인터페이스

**사용 방법**:
```bash
# 브라우저에서 직접 열기
open neural-network-simulator.html
```

---

### 2. 역전파 시각화 플레이그라운드 (Next.js)
**디렉토리**: `backprop-playground/`

역전파(Backpropagation) 알고리즘을 눈으로 직접 확인하며 학습할 수 있는 고급 플랫폼입니다.

**주요 기능**:
- 🧠 순전파/역전파 단계별 애니메이션
- 📊 기울기 흐름 시각화 (엣지 색상 = 부호, 두께 = 크기)
- 🔍 체인 룰 수식 자동 생성 (엣지 클릭 시)
- ⚠️ 기울기 소실/폭발 자동 감지
- 📈 손실 변화 실시간 차트
- 🎮 인터랙티브 파라미터 조정

**기술 스택**:
- Next.js 15 (App Router)
- TypeScript
- TailwindCSS
- shadcn/ui
- Pure TS 신경망 구현 (ML 라이브러리 불필요)

**설치 및 실행**:
```bash
cd backprop-playground
npm install
npm run dev
```

개발 서버가 `http://localhost:3000`에서 실행됩니다.

**빌드**:
```bash
npm run build
npm start
```

---

## 🎯 학습 목표

### 신경망 기초 (HTML 버전)
1. 신경망의 기본 구조 (입력층, 은닉층, 출력층)
2. 순전파 과정
3. 가중치와 편향의 역할
4. 활성화 함수 (ReLU, Sigmoid)
5. 손실 함수와 정확도

### 역전파 이해 (Next.js 버전)
1. **체인 룰 시각화**: ∂L/∂w를 눈으로 확인
2. **기울기 흐름**: Forward → Backward 단계별 관찰
3. **기울기 문제**: Vanishing/Exploding 감지 및 해결
4. **학습률 영향**: 파라미터 변화에 따른 학습 변화
5. **활성화 함수 비교**: ReLU vs tanh

---

## 🚀 주요 기능 비교

| 기능 | HTML 버전 | Next.js 버전 |
|------|-----------|--------------|
| 난이도 | 초급 | 중급~고급 |
| 신경망 구조 | 3-2-1 고정 | 2-H-1 (H: 1~6 조정 가능) |
| 시각화 | 기본 | 고급 (기울기 흐름) |
| 역전파 표시 | ❌ | ✅ (단계별 애니메이션) |
| 수식 표시 | ❌ | ✅ (체인 룰 자동 생성) |
| 데이터셋 | 고정 (12개) | 3종 선택 가능 (Linear, XOR, Moon) |
| 학습 분석 | 기본 통계 | 기울기 건강도 분석 |
| 상호작용 | 중간 | 높음 (엣지 클릭, 파라미터 조정) |

---

## 📖 사용 시나리오

### 시나리오 1: 신경망 입문자
1. HTML 버전으로 신경망 기본 개념 학습
2. "학습 시작" 버튼으로 가중치 변화 관찰
3. 예측 테스트로 학습 결과 확인

### 시나리오 2: 역전파 깊이 이해
1. Next.js 버전 실행 (`/backprop`)
2. XOR 데이터셋 선택
3. "1 Step 학습" 버튼으로 단계별 관찰
4. 엣지 클릭 → 체인 룰 수식 확인
5. 학습률 조정하며 기울기 변화 관찰

### 시나리오 3: 기울기 문제 실험
1. 은닉층 노드를 6개로 설정
2. 학습률을 1.0으로 높임
3. "자동 실행" 클릭
4. 기울기 폭발(Exploding) 경고 확인
5. 학습률을 0.1로 낮춰 안정화

---

## 🎓 교육 활용

**강의 자료로 활용**:
- HTML 버전: 딥러닝 입문 강의
- Next.js 버전: 역전파 알고리즘 전문 강의

**실습 과제**:
1. XOR 문제를 90% 이상 정확도로 학습시키기
2. 기울기 소실 현상 관찰 및 해결 방법 탐구
3. 학습률에 따른 수렴 속도 비교

---

## 🔧 개발 정보

### 알고리즘 구현
- **순전파**: z = Wx + b, a = σ(z)
- **역전파**: 체인 룰 기반 기울기 계산
- **최적화**: Gradient Descent
- **초기화**: He initialization
- **손실함수**: Binary Cross-Entropy

### 코드 구조 (Next.js)
```
backprop-playground/
├── app/
│   ├── backprop/page.tsx          # 메인 라우트
│   └── layout.tsx                  # 레이아웃
├── components/backprop/
│   ├── BackpropPlayground.tsx     # 메인 오케스트레이터
│   ├── GraphCanvas.tsx            # SVG 신경망 시각화
│   ├── DatasetPreview.tsx         # 2D 데이터 플롯
│   ├── FormulaBlock.tsx           # 수식 표시
│   ├── TipsBadge.tsx              # 기울기 건강도
│   └── LossSparkline.tsx          # 손실 차트
└── lib/backprop/
    ├── types.ts                    # 타입 정의
    ├── utils.ts                    # 수학 유틸리티
    ├── dataset.ts                  # 데이터셋 생성
    └── network.ts                  # 신경망 로직
```

---

## 📝 라이선스

MIT License

---

## 🤝 기여

버그 리포트나 기능 제안은 이슈로 등록해주세요.

---

## 📚 참고 자료

- [Neural Networks and Deep Learning](http://neuralnetworksanddeeplearning.com/)
- [3Blue1Brown - Neural Networks](https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi)
- [CS231n: Convolutional Neural Networks](http://cs231n.stanford.edu/)

---

**Made with ❤️ for Deep Learning Education**
