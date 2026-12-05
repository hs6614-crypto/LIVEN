"use client";

import { useCallback, useEffect, useState } from "react";

type Quote = {
  id: string;
  status: "new" | "contacted" | "done";
  createdAt: string;
  answers: Record<string, unknown>;
  photos: string[];
};

const statusLabel = { new: "새 요청", contacted: "연락함", done: "완료" } as const;

// 견적 요청서의 항목 이름을 사람이 읽기 쉬운 말로 바꿉니다.
const fieldLabels: [string, string][] = [
  ["services", "시공"],
  ["building", "건물 유형"],
  ["address", "주소"],
  ["size", "평수"],
  ["rooms", "방"],
  ["baths", "화장실"],
  ["verandas", "베란다"],
  ["interior", "인테리어 여부"],
  ["interiorItems", "인테리어 항목"],
  ["expansion", "베란다 확장"],
  ["closet", "붙박이장"],
  ["closetAt", "붙박이장 위치"],
  ["hanger", "시스템 행거"],
  ["hangerAt", "행거 위치"],
  ["stuff", "짐"],
  ["date", "희망 날짜"],
  ["dateFlex", "날짜 조율"],
  ["moveOutTime", "퇴거 시간"],
  ["moveInTime", "입주 시간"],
  ["notes", "특이사항"],
  ["contact", "연락 방법"],
];

export function AdminQuotes({ pin, onMessage }: { pin: string; onMessage: (message: string) => void }) {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState<"all" | Quote["status"]>("all");

  const load = useCallback(async () => {
    const response = await fetch("/api/quotes", { headers: { "x-admin-pin": pin }, cache: "no-store" });
    const data = (await response.json()) as { quotes?: Quote[]; error?: string };
    setLoaded(true);
    if (response.ok && data.quotes) setQuotes(data.quotes);
    else onMessage(data.error ?? "견적 요청을 불러오지 못했습니다.");
  }, [pin, onMessage]);

  useEffect(() => { void load(); }, [load]);

  async function setStatus(id: string, status: Quote["status"]) {
    const response = await fetch("/api/quotes", {
      method: "PATCH",
      headers: { "content-type": "application/json", "x-admin-pin": pin },
      body: JSON.stringify({ id, status }),
    });
    onMessage(response.ok ? "견적 상태를 바꿨습니다." : "견적 상태 변경에 실패했습니다.");
    await load();
  }

  async function remove(id: string) {
    if (!window.confirm("이 견적 요청을 삭제할까요? 첨부 사진도 함께 지워지고 되돌릴 수 없습니다.")) return;
    const response = await fetch("/api/quotes", {
      method: "DELETE",
      headers: { "content-type": "application/json", "x-admin-pin": pin },
      body: JSON.stringify({ id }),
    });
    onMessage(response.ok ? "견적 요청을 삭제했습니다." : "견적 요청 삭제에 실패했습니다.");
    await load();
  }

  const shown = quotes.filter((quote) => filter === "all" || quote.status === filter);
  const newCount = quotes.filter((quote) => quote.status === "new").length;

  return (
    <section className="admin-panel admin-panel--wide" id="quotes">
      <div className="admin-panel__heading">
        <h2>견적 요청 {newCount ? `(새 요청 ${newCount}건)` : ""}</h2>
        <p>홈페이지 견적 요청서로 들어온 내용입니다. 연락한 뒤 상태를 바꿔 두면 관리가 쉬워요.</p>
      </div>
      <div className="admin-actions" style={{ marginBottom: 16 }}>
        {(["all", "new", "contacted", "done"] as const).map((value) => (
          <button key={value} type="button" className={filter === value ? "primary-button" : "text-button"} onClick={() => setFilter(value)}>
            {value === "all" ? "전체" : statusLabel[value]}
          </button>
        ))}
        <button type="button" className="text-button" onClick={() => void load()}>새로고침</button>
      </div>
      <div className="admin-list">
        {!loaded ? <p className="admin-empty">불러오는 중입니다.</p> : null}
        {loaded && !shown.length ? <p className="admin-empty">해당하는 견적 요청이 없습니다.</p> : null}
        {shown.map((quote) => {
          const a = quote.answers;
          return (
            <article key={quote.id} className="admin-quote">
              <div className="admin-quote__head">
                <strong>{String(a.name ?? "")} · <a href={`tel:${String(a.phone ?? "")}`}>{String(a.phone ?? "")}</a></strong>
                <span className={`status-badge status-badge--${quote.status}`}>{statusLabel[quote.status]}</span>
              </div>
              <small>{new Date(quote.createdAt).toLocaleString("ko-KR")}</small>
              <dl>
                {fieldLabels.map(([key, label]) => {
                  const value = a[key];
                  const text = Array.isArray(value) ? value.join(", ") : value === undefined || value === "" ? "" : String(value);
                  return text ? <div key={key} style={{ display: "contents" }}><dt>{label}</dt><dd>{text}</dd></div> : null;
                })}
              </dl>
              {quote.photos.length ? (
                <div className="admin-quote__photos">
                  {quote.photos.map((src, index) => (
                    <a key={src} href={src} target="_blank" rel="noreferrer">
                      {src.toLowerCase().includes(".pdf") ? `PDF ${index + 1}` : <img src={src} alt={`첨부 ${index + 1}`} />}
                    </a>
                  ))}
                </div>
              ) : null}
              <div className="admin-actions">
                <button type="button" className="text-button" onClick={() => void setStatus(quote.id, "contacted")}>연락함</button>
                <button type="button" className="text-button" onClick={() => void setStatus(quote.id, "done")}>완료</button>
                <button type="button" className="text-button" onClick={() => void setStatus(quote.id, "new")}>새 요청으로</button>
                <button type="button" className="text-button" onClick={() => void remove(quote.id)}>삭제</button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
