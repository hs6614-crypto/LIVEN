import Link from "next/link";
import { BeforeAfterSlider } from "../components/BeforeAfterSlider";
import { KakaoButton, PhoneButton } from "../components/PhoneButton";
import { SiteFooter, SiteHeader } from "../components/SiteChrome";
import { listPortfolioItems, listReviews } from "../lib/content";
import { services } from "../lib/site";

const promises = [
  ["청소 장비", "고가의 프리미엄 전문 장비를 다수 보유하고 있습니다."],
  ["하루 한집", "가장 깨끗한 공간에 걱정없이 입주하실 수 있도록 하루 한집만 최선을 다해 작업합니다."],
  ["정직한 견적", "필요한 곳은 더 깊게, 불필요한 작업은 줄여 합리적으로 구성합니다."],
  ["동행 검수", "작업이 완료된 후 고객님과 직접 현장을 검수한 뒤 잔금 결제를 받고 있습니다."],
];

const steps = [
  ["상태 확인", "현장 오염도와 재질을 먼저 확인합니다."],
  ["맞춤 작업", "공간에 맞는 장비, 약품, 순서를 선택합니다."],
  ["작업 과정 안내", "실시간으로 작업 과정에 대한 사진 및 영상을 제공합니다."],
  ["세부 청소", "몰딩, 창틀, 배수구와 수납장 안쪽까지 살핍니다."],
  ["동행 검수", "고객과 결과를 함께 확인한 뒤 마무리합니다."],
];

export const dynamic = "force-dynamic";

export default async function Home() {
  const [portfolio, reviews] = await Promise.all([listPortfolioItems(), listReviews()]);
  const heroItem = portfolio[0];

  return (
    <main className="site-shell">
      <SiteHeader />

      <section id="top" className="hero container">
        <div className="hero__copy">
          <p className="eyebrow">PREMIUM LIVING SOLUTIONS</p>
          <h1>주거 환경의<br />새로운 기준</h1>
          <p className="hero__name">
            주거<span className="latin">(Living)</span>의 환경<span className="latin">(Environment)</span>을 바꾸는 이름, 리브엔
          </p>
          <p className="hero__lead">하루 한집 디테일한 청소부터 새집증후군 시공까지 머무는 공간의 환경을 위한 프리미엄 솔루션을 제공합니다.</p>
          <div className="button-row">
            <a className="button button--dark" href="#portfolio">작업 결과 보기</a>
            <PhoneButton />
            <KakaoButton />
          </div>
        </div>
        <div className="hero__visual">
          {heroItem ? (
            <>
              <BeforeAfterSlider title={heroItem.title} beforeSrc={heroItem.beforeSrc} afterSrc={heroItem.afterSrc} splitSrc={heroItem.splitSrc} className="compare--lift" />
              <p className="hero__caption">{heroItem.category} · {heroItem.title}</p>
            </>
          ) : null}
        </div>
      </section>

      <section className="promise">
        <div className="container promise__inner">
          <div className="promise__intro">
            <p className="eyebrow">WHY LIVEN</p>
            <h2>대표가 직접<br />시공합니다</h2>
            <p>리브엔은 하청없이 대표가 직접 상담부터 작업, 최종 검수까지 책임지고 진행합니다.</p>
          </div>
          <div className="promise__grid">
            {promises.map(([name, text]) => (
              <div key={name} className="promise__item">
                <h3>{name}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="portfolio" className="band band--white">
        <div className="container">
          <p className="eyebrow">BEFORE &amp; AFTER</p>
          <h2>직접 움직여 확인하는 작업 결과</h2>
          <p className="section-lead">사진 위 손잡이를 좌우로 움직이면 작업 전과 작업 후를 비교할 수 있습니다.</p>
          <div className="portfolio-grid">
            {portfolio.map((item) => (
              <article key={item.id} className="portfolio-card">
                <BeforeAfterSlider title={item.title} beforeSrc={item.beforeSrc} afterSrc={item.afterSrc} splitSrc={item.splitSrc} />
                <p className="portfolio-card__meta">{item.category}</p>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="services" className="band">
        <div className="container">
          <p className="eyebrow">SERVICES</p>
          <h2>시공 항목</h2>
          <p className="section-lead">리브엔은 주거 환경의 다양한 시공 서비스를 제공합니다.</p>
          <div className="service-grid">
            {services.map(([name, text]) => (
              <div key={name} className="service-grid__item">
                <h3>{name}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band band--dark">
        <div className="container">
          <p className="eyebrow eyebrow--light">PROCESS</p>
          <h2>처음부터 검수까지 한 흐름으로</h2>
          <ol className="steps">
            {steps.map(([name, text], index) => (
              <li key={name}>
                <span className="steps__no">{String(index + 1).padStart(2, "0")}</span>
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="reviews" className="band">
        <div className="container">
          <p className="eyebrow">REVIEWS</p>
          <h2>작업을 경험한 고객의 말</h2>
          <p className="section-lead">청소 서비스 이후 리뷰 이벤트, 리뷰 강요 없이 고객님이 직접 남겨주신 후기입니다. 개인정보 보호를 위해 아이디는 일부 가려 표시합니다.</p>
          <div className="review-grid">
            {reviews.slice(0, 4).map((review) => {
              const lines = (review.highlight || review.content).split("\n").filter(Boolean).slice(0, 3);
              return (
                <figure key={review.id} className="review-card">
                  <blockquote>
                    {lines.map((line, index) => <p key={index}>{line}</p>)}
                  </blockquote>
                  <figcaption>
                    <strong>{review.author}</strong>
                    <span>{review.source}</span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
          <div className="center">
            <Link className="button button--outline" href="/reviews">후기 전체 보기</Link>
          </div>
        </div>
      </section>

      <section id="contact" className="band band--white">
        <div className="container contact">
          <div>
            <p className="eyebrow">CONTACT</p>
            <h2>청소가 필요한 공간을<br />알려주세요.</h2>
            <p className="section-lead">현장 상태와 필요한 범위를 확인한 뒤 견적을 안내합니다.</p>
            <div className="button-row">
              <PhoneButton className="button button--dark" />
              <KakaoButton />
            </div>
            <p className="contact__note">전화 문의를 누르면 번호가 보이고, 카카오톡 문의를 누르면 리브엔 채널로 연결돼요.</p>
          </div>
          <div className="contact__panel">
            <h3>상세 견적 요청</h3>
            <p>정확한 견적을 위해 5단계 질문에 답해주세요. 약 3분이면 충분합니다.</p>
            <ol>
              <li>필요한 시공 선택</li>
              <li>집 정보 · 방/화장실/베란다 개수 · 도면</li>
              <li>인테리어 시공 항목 · 베란다 확장 · 붙박이장 · 시스템 행거</li>
              <li>일정 · 짐 유무 · 현장 사진</li>
              <li>연락처</li>
            </ol>
            <Link className="button button--dark button--block" href="/quote">견적 요청하기</Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
