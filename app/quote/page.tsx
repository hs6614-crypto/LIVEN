import type { Metadata } from "next";
import { QuoteForm } from "../../components/QuoteForm";
import { SiteFooter, SiteHeader } from "../../components/SiteChrome";

export const metadata: Metadata = { title: "상세 견적 요청 | 리브엔 LIVEN" };

export default function QuotePage() {
  return (
    <main className="site-shell">
      <SiteHeader simple />
      <section className="container container--narrow page">
        <QuoteForm />
      </section>
      <SiteFooter />
    </main>
  );
}
