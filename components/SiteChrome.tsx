import Link from "next/link";
import { site } from "../lib/site";

export function SiteHeader({ simple = false }: { simple?: boolean }) {
  return (
    <>
      {!simple ? (
        <div className="notice-band">
          클린브라더스가 <strong>리브엔(LIVEN)</strong>으로 새롭게 시작합니다
        </div>
      ) : null}
      <header className={simple ? "site-header site-header--simple" : "site-header"}>
        <Link href="/" className="brand" aria-label="리브엔 홈">
          <img src="/assets/liven-mark.png" alt="" width={46} height={34} />
          <span>LIVEN</span>
        </Link>
        {simple ? (
          <nav className="site-nav" aria-label="사이트 메뉴">
            <Link href="/">홈으로</Link>
            <Link href="/quote">견적 요청</Link>
          </nav>
        ) : (
          <nav className="site-nav" aria-label="사이트 메뉴">
            <a href="#portfolio">작업 결과</a>
            <a href="#services">서비스</a>
            <a href="#reviews">후기</a>
            <a className="site-nav__cta" href="#contact">전화 상담</a>
          </nav>
        )}
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div>
          <p className="site-footer__brand">LIVEN</p>
          <p>{site.name} · {site.address}</p>
          <p>대표 {site.owner} · 사업자등록번호 {site.businessNumber}</p>
          <p className="site-footer__copy">© LIVEN. All rights reserved.</p>
        </div>
        <div className="site-footer__links">
          <a href={site.blogUrl} target="_blank" rel="noreferrer">네이버 블로그</a>
          <a href={site.instagramUrl} target="_blank" rel="noreferrer">인스타그램</a>
          <a href={site.threadsUrl} target="_blank" rel="noreferrer">쓰레드</a>
          <a href={site.kakaoUrl} target="_blank" rel="noreferrer">카카오톡 채널</a>
          <a href={`sms:${site.phoneDigits}`}>문자 상담</a>
        </div>
      </div>
    </footer>
  );
}
