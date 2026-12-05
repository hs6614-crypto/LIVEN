import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const title = "리브엔 LIVEN | 주거 환경의 새로운 기준";
const description =
  "하루 한집 디테일한 청소부터 새집증후군 시공까지, 머무는 공간의 환경을 위한 프리미엄 솔루션. 입주·이사·거주·사이 청소, 새집증후군·컬비 시공, 에어컨·상가 청소.";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
  const imageUrl = `${protocol}://${host}/og.jpg`;

  return {
    title,
    description,
    metadataBase: new URL("https://livenhome.co.kr"),
    verification: {
      google: "MdjEqhjj3X6gqlewA_YZ7SirLJKvpKJLJP9tlo_h3HA",
      other: { "naver-site-verification": "b2a40fa20aeafa298d4b927b14e44d3fd6dcb2b9" },
    },
    openGraph: {
      title,
      description,
      images: [{ url: imageUrl, width: 1200, height: 630 }],
      locale: "ko_KR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        {/* 한글 글꼴은 빌드 때 내려받지 않고 구글 글꼴 서버에서 바로 불러옵니다 (빌드 실패 방지). */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className={montserrat.variable}>{children}</body>
    </html>
  );
}
