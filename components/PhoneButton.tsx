"use client";

import { useState } from "react";
import { site } from "../lib/site";

// 처음에는 "전화 문의" 버튼만 보이고, 누르면 번호가 나타납니다.
// 휴대폰에서는 나타난 번호를 누르면 바로 전화가 걸립니다.
export function PhoneButton({ className = "button button--outline", label = "전화 문의" }: { className?: string; label?: string }) {
  const [shown, setShown] = useState(false);
  if (shown) {
    return (
      <a className={className} href={`tel:${site.phoneDigits}`}>
        {site.phone}
      </a>
    );
  }
  return (
    <button type="button" className={className} onClick={() => setShown(true)}>
      {label}
    </button>
  );
}

export function KakaoButton({ className = "button button--kakao", label = "카카오톡 문의" }: { className?: string; label?: string }) {
  return (
    <a className={className} href={site.kakaoUrl} target="_blank" rel="noreferrer">
      {label}
    </a>
  );
}
