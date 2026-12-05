"use client";

import { useEffect, useState } from "react";
import type { ReviewImage, ReviewItem } from "../lib/content";

export function ReviewBoard({ reviews, images }: { reviews: ReviewItem[]; images: ReviewImage[] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [viewing, setViewing] = useState(-1);

  useEffect(() => {
    if (viewing < 0) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setViewing(-1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewing]);

  return (
    <>
      {reviews.length ? (
        <>
          <h2 className="board-title">직접 작성해주신 후기</h2>
          <div className="text-reviews">
            {reviews.map((review) => {
              const isOpen = !!open[review.id];
              const lead = (review.highlight || review.content).split("\n").filter(Boolean)[0] ?? "";
              return (
                <article key={review.id} className="text-review">
                  <div className="text-review__meta">
                    <span>{review.source}</span>
                    <span>{review.createdAt ? review.createdAt.slice(0, 10).replaceAll("-", ".") : ""}</span>
                  </div>
                  <p className="text-review__lead">“{lead}”</p>
                  {isOpen ? <p className="text-review__body">{review.content}</p> : null}
                  <div className="text-review__foot">
                    <strong>{review.author}</strong>
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpen({ ...open, [review.id]: !isOpen })}>
                      {isOpen ? "접기" : "후기 전체 보기"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : null}

      {images.length ? (
        <>
          <h2 className="board-title">메시지 · 플랫폼 후기</h2>
          <p className="section-lead">당근, 클리닝매니저에 남겨주신 후기입니다. 누르면 크게 볼 수 있어요.</p>
          <div className="shot-grid">
            {images.map((image, index) => (
              <figure key={image.id}>
                <button type="button" onClick={() => setViewing(index)} aria-label={`${image.label} ${index + 1} 크게 보기`}>
                  <img src={image.src} alt={`${image.label} ${index + 1}`} loading="lazy" />
                </button>
                <figcaption>{image.label}</figcaption>
              </figure>
            ))}
          </div>
        </>
      ) : null}

      {viewing >= 0 && images[viewing] ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="후기 크게 보기" onClick={() => setViewing(-1)}>
          <button type="button" className="lightbox__close" aria-label="닫기" onClick={() => setViewing(-1)}>×</button>
          <img src={images[viewing].src} alt={images[viewing].label} onClick={(event) => event.stopPropagation()} />
        </div>
      ) : null}
    </>
  );
}
