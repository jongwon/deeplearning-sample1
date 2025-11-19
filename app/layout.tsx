import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "역전파 시각화 플레이그라운드",
  description: "신경망의 역전파 과정을 눈으로 확인하고 학습해보세요",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
