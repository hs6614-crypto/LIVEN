"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { uploadReviewImages } from "../lib/upload-images";

type ReviewImage = { id: string; src: string; label: string; sortOrder: number };

const labels = ["당근 후기", "클리닝매니저 인증 후기", "네이버 후기", "카카오톡 후기", "숨고 후기", "고객 후기"];

export function AdminReviewImages({ pin, isSaving, setIsSaving, onMessage }: {
  pin: string;
  isSaving: boolean;
  setIsSaving: (saving: boolean) => void;
  onMessage: (message: string) => void;
}) {
  const [images, setImages] = useState<ReviewImage[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [label, setLabel] = useState(labels[0]);
  const [fileKey, setFileKey] = useState(0);

  const load = useCallback(async () => {
    const response = await fetch("/api/review-images", { cache: "no-store" });
    if (response.ok) setImages(((await response.json()) as { images: ReviewImage[] }).images);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!files.length) { onMessage("올릴 후기 캡처 이미지를 골라주세요."); return; }
    setIsSaving(true);
    onMessage(`후기 이미지 ${files.length}장을 올리는 중입니다.`);
    try {
      const srcs = await uploadReviewImages(files, pin);
      const response = await fetch("/api/review-images", {
        method: "POST",
        headers: { "content-type": "application/json", "x-admin-pin": pin },
        body: JSON.stringify({ srcs, label }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "후기 이미지 저장에 실패했습니다.");
      onMessage("후기 이미지가 맨 앞에 추가되었습니다.");
      setFiles([]);
      setFileKey((value) => value + 1);
      await load();
    } catch (error) {
      onMessage(error instanceof Error ? error.message : "후기 이미지 저장에 실패했습니다.");
    } finally {
      setIsSaving(false);
    }
  }

  async function move(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= images.length) return;
    const reordered = [...images];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setImages(reordered);
    setIsSaving(true);
    const response = await fetch("/api/admin/order", {
      method: "PATCH",
      headers: { "content-type": "application/json", "x-admin-pin": pin },
      body: JSON.stringify({ kind: "reviewImage", ids: reordered.map((item) => item.id) }),
    });
    setIsSaving(false);
    onMessage(response.ok ? "후기 이미지 순서가 저장되었습니다." : "순서 저장에 실패했습니다.");
    if (!response.ok) await load();
  }

  async function remove(id: string) {
    if (!window.confirm("이 후기 이미지를 삭제할까요? 되돌릴 수 없습니다.")) return;
    setIsSaving(true);
    const response = await fetch("/api/review-images", {
      method: "DELETE",
      headers: { "content-type": "application/json", "x-admin-pin": pin },
      body: JSON.stringify({ id }),
    });
    setIsSaving(false);
    onMessage(response.ok ? "후기 이미지를 삭제했습니다." : "후기 이미지 삭제에 실패했습니다.");
    await load();
  }

  return (
    <section className="admin-panel admin-panel--wide" id="review-images">
      <div className="admin-panel__heading">
        <h2>후기 캡처 이미지</h2>
        <p>후기 페이지의 &lsquo;메시지 · 플랫폼 후기&rsquo;에 보이는 이미지입니다. 올리기 전에 손님 닉네임과 프로필 사진은 잘라내 주세요.</p>
      </div>
      <form className="admin-form" onSubmit={submit}>
        <div className="admin-form__row">
          <label>출처
            <select value={label} onChange={(event) => setLabel(event.target.value)}>
              {labels.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label key={fileKey}>이미지 (여러 장 선택 가능, 최대 30장)
            <input type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={(event) => setFiles(Array.from(event.target.files ?? []).slice(0, 30))} />
          </label>
        </div>
        <div className="admin-actions">
          <button className="primary-button" disabled={isSaving} type="submit">후기 이미지 올리기</button>
        </div>
      </form>
      <h3 className="admin-list-title">게시된 후기 이미지 ({images.length}장)</h3>
      <div className="admin-shots">
        {images.map((image, index) => (
          <article key={image.id}>
            <img src={image.src} alt={`${image.label} ${index + 1}`} loading="lazy" />
            <small>{index + 1}. {image.label}</small>
            <div className="admin-item-actions">
              <div>
                <button type="button" disabled={isSaving || index === 0} onClick={() => void move(index, -1)} aria-label="앞으로"><ArrowUp aria-hidden="true" /></button>
                <button type="button" disabled={isSaving || index === images.length - 1} onClick={() => void move(index, 1)} aria-label="뒤로"><ArrowDown aria-hidden="true" /></button>
              </div>
              <button type="button" className="danger-button" disabled={isSaving} onClick={() => void remove(image.id)}><Trash2 aria-hidden="true" />삭제</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
