import type { Metadata } from "next";
import Link from "next/link";
import { ReviewBoard } from "../../components/ReviewBoard";
import { SiteFooter, SiteHeader } from "../../components/SiteChrome";
import { listReviewImages, listReviewsForAdmin } from "../../lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "고객 후기 전체 | 리브엔 LIVEN" };

export default async function ReviewsPage() {
  const [{ reviews }, images] = await Promise.all([listReviewsForAdmin(), listReviewImages()]);
  return (
    <main className="site-shell">
      <SiteHeader simple />
      <section className="container page">
        <p className="eyebrow">REVIEWS</p>
        <h1 className="page__title">고객 후기 전체</h1>
        <p className="section-lead">청소 서비스 이후 리뷰 이벤트, 리뷰 강요 없이 고객님이 직접 남겨주신 후기입니다. 개인정보 보호를 위해 아이디는 일부 가려 표시합니다.</p>
        <ReviewBoard reviews={reviews} images={images} />
        <div className="cta-band">
          <p>다음 후기의 주인공이 되어주세요</p>
          <Link className="button button--light" href="/quote">견적 요청하기</Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
