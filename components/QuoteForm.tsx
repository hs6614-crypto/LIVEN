"use client";

import Link from "next/link";
import { useState } from "react";
import { uploadQuoteFiles } from "../lib/upload-images";
import { site } from "../lib/site";
import { PhoneButton } from "./PhoneButton";

const SERVICES = ["신축 입주청소", "인테리어 후 청소", "신축 이사청소(준공일 10년 미만)", "구축 이사청소(준공일 10년 이상)", "거주 청소", "사이 청소", "새집증후군 시공", "컬비 시공", "에어컨 청소", "상가 청소"];
const BUILDINGS = ["아파트", "빌라", "오피스텔", "단독주택", "상가"];
const FULL_REMODEL = "전체 리모델링";
const INTERIOR_PARTS = ["도배", "장판·마루", "타일", "욕실 리모델링", "주방 교체", "샷시", "도장(페인트)", "조명·전기", "목공·몰딩", "시스템 에어컨"];
const EXPANSION = ["확장 없음", "거실", "안방", "작은방1", "작은방2", "알파룸", "주방"];
const LOCATIONS = ["안방", "작은방1", "작은방2", "알파룸", "드레스룸", "거실", "기타"];
const STUFF = ["빈 집", "짐 일부 있음", "짐 모두 있음"];
const CONTACT = ["전화", "문자", "카카오톡"];
const STEP_NAMES = ["시공 선택", "집 정보", "인테리어·구조", "일정·현장 상태", "연락처"];

type Answers = {
  services: string[];
  building: string;
  address: string;
  size: string;
  rooms: number;
  baths: number;
  verandas: number;
  interior: string;
  interiorItems: string[];
  expansion: string[];
  closet: string;
  closetAt: string[];
  hanger: string;
  hangerAt: string[];
  stuff: string;
  date: string;
  dateFlex: string;
  moveOutTime: string;
  moveInTime: string;
  notes: string;
  name: string;
  phone: string;
  contact: string;
  agree: boolean;
};

const initial: Answers = {
  services: [], building: "", address: "", size: "", rooms: 3, baths: 2, verandas: 1,
  interior: "", interiorItems: [], expansion: [], closet: "", closetAt: [], hanger: "", hangerAt: [],
  stuff: "", date: "", dateFlex: "이 날짜만 가능", moveOutTime: "", moveInTime: "", notes: "",
  name: "", phone: "", contact: "", agree: false,
};

type ListKey = "services" | "interiorItems" | "expansion" | "closetAt" | "hangerAt";
type PickKey = "building" | "interior" | "closet" | "hanger" | "stuff" | "contact";

export function QuoteForm() {
  const [step, setStep] = useState(1);
  const [a, setA] = useState<Answers>(initial);
  const [floorplan, setFloorplan] = useState<File | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => setA((prev) => ({ ...prev, [key]: value }));
  const toggle = (key: ListKey, value: string) =>
    setA((prev) => ({ ...prev, [key]: prev[key].includes(value) ? prev[key].filter((x) => x !== value) : [...prev[key], value] }));
  const allInterior = INTERIOR_PARTS.every((x) => a.interiorItems.includes(x));
  const toggleInterior = (value: string) => {
    if (value === FULL_REMODEL) set("interiorItems", allInterior ? [] : [...INTERIOR_PARTS]);
    else toggle("interiorItems", value);
  };

  function next() {
    setError("");
    if (step === 1 && !a.services.length) { setError("필요한 시공을 하나 이상 골라주세요."); return; }
    setStep((s) => Math.min(5, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function back() {
    setError("");
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit() {
    setError("");
    if (!a.name.trim()) { setError("이름을 입력해 주세요."); return; }
    if (!/^[0-9\-\s+]{9,20}$/.test(a.phone.trim())) { setError("연락처를 정확히 입력해 주세요."); return; }
    if (!a.agree) { setError("개인정보 수집·이용에 동의해 주세요."); return; }
    setStatus("sending");
    try {
      const files = [...(floorplan ? [floorplan] : []), ...photos].slice(0, 15);
      const urls = files.length ? await uploadQuoteFiles(files) : [];
      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ answers: { ...a, hasFloorplan: !!floorplan }, photos: urls }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "견적 요청을 보내지 못했습니다.");
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "견적 요청을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
  }

  if (status === "done") {
    return (
      <div className="quote-done">
        <p className="eyebrow">THANK YOU</p>
        <h1>견적 요청이 접수되었습니다</h1>
        <p>남겨주신 정보를 대표가 직접 확인한 뒤 연락드리겠습니다.<br />급하신 경우 카카오톡 채널로 문의주세요.</p>
        <div className="button-row button-row--center">
          <Link className="button button--dark" href="/">홈으로 돌아가기</Link>
          <a className="button button--kakao" href={site.kakaoUrl} target="_blank" rel="noreferrer">카카오톡 문의</a>
        </div>
      </div>
    );
  }

  const showBetween = a.services.includes("사이 청소");

  return (
    <div className="quote">
      <p className="eyebrow">ESTIMATE</p>
      <h1 className="page__title">상세 견적 요청</h1>
      <p className="section-lead">정확한 견적을 위해 몇 가지만 여쭤볼게요. 약 3분 정도 걸립니다.</p>

      <p className="quote__step"><strong>{step} / 5 · {STEP_NAMES[step - 1]}</strong></p>
      <div className="quote__bar" aria-hidden="true"><span style={{ width: `${step * 20}%` }} /></div>

      <div className="quote__card">
        {step === 1 ? (
          <Group title="어떤 시공이 필요하세요?" hint="중복 선택 가능해요.">
            <Chips options={SERVICES} isOn={(x) => a.services.includes(x)} onPick={(x) => toggle("services", x)} />
          </Group>
        ) : null}

        {step === 2 ? (
          <>
            <figure className="floorplan">
              <p className="floorplan__title">방 · 화장실 · 베란다 개수 세는 법</p>
              <p>아래 예시는 <strong>방 4, 화장실 2, 베란다 5</strong>입니다. 베란다는 출입문과 샷시를 기준으로 개수를 셉니다.</p>
              <img src="/assets/floorplan-example.jpg" alt="평면도 예시: 방 4개, 화장실 2개, 번호 1부터 5까지 표시된 베란다 5개" />
              <figcaption>잘 모르시겠다면 상담시 말씀해주세요.</figcaption>
            </figure>
            <Group title="건물 유형">
              <Chips options={BUILDINGS} isOn={(x) => a.building === x} onPick={(x) => pick("building", x)} />
            </Group>
            <div className="field-grid">
              <label>주소 (아파트명·동까지)<input value={a.address} onChange={(e) => set("address", e.target.value)} placeholder="예: 강동구 천호동 ○○아파트 101동" /></label>
              <label>공급 평수<input value={a.size} onChange={(e) => set("size", e.target.value)} placeholder="예: 32평 (전용 84㎡)" /></label>
            </div>
            <div>
              <p className="field-label">공간 개수</p>
              <div className="counter-grid">
                <Counter label="방" value={a.rooms} onChange={(v) => set("rooms", v)} />
                <Counter label="화장실" value={a.baths} onChange={(v) => set("baths", v)} />
                <Counter label="베란다" value={a.verandas} onChange={(v) => set("verandas", v)} />
              </div>
            </div>
            <label className="file-field">도면 첨부 (선택)
              <span>네이버 부동산 평면도 캡처도 괜찮아요.</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => setFloorplan(e.target.files?.[0] ?? null)} />
            </label>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Group title="인테리어 공사를 진행하셨나요?">
              <Chips options={["예", "아니오"]} isOn={(x) => a.interior === x} onPick={(x) => pick("interior", x)} />
            </Group>
            {a.interior === "예" ? (
              <Group title="시공한 항목을 모두 골라주세요" boxed>
                <Chips small options={[FULL_REMODEL, ...INTERIOR_PARTS]} isOn={(x) => (x === FULL_REMODEL ? allInterior : a.interiorItems.includes(x))} onPick={toggleInterior} />
              </Group>
            ) : null}
            <Group title="베란다 확장된 곳이 있나요?" hint="해당하는 곳을 모두 골라주세요.">
              <Chips options={EXPANSION} isOn={(x) => a.expansion.includes(x)} onPick={(x) => toggle("expansion", x)} />
            </Group>
            <div className="field-grid field-grid--wide">
              <Group title="붙박이장" small>
                <Chips options={["있음", "없음"]} isOn={(x) => a.closet === x} onPick={(x) => pick("closet", x)} />
                {a.closet === "있음" ? (
                  <>
                    <p className="field-hint">어느 위치에 있나요? (중복 선택 가능)</p>
                    <Chips small options={LOCATIONS} isOn={(x) => a.closetAt.includes(x)} onPick={(x) => toggle("closetAt", x)} />
                  </>
                ) : null}
              </Group>
              <Group title="시스템 행거" small>
                <Chips options={["있음", "없음"]} isOn={(x) => a.hanger === x} onPick={(x) => pick("hanger", x)} />
                {a.hanger === "있음" ? (
                  <>
                    <p className="field-hint">어느 위치에 있나요? (중복 선택 가능)</p>
                    <Chips small options={LOCATIONS} isOn={(x) => a.hangerAt.includes(x)} onPick={(x) => toggle("hangerAt", x)} />
                  </>
                ) : null}
              </Group>
            </div>
          </>
        ) : null}

        {step === 4 ? (
          <>
            <Group title="청소 당일 짐이 있나요?">
              <Chips options={STUFF} isOn={(x) => a.stuff === x} onPick={(x) => pick("stuff", x)} />
            </Group>
            <div className="field-grid">
              <label>희망 날짜<input type="date" value={a.date} onChange={(e) => set("date", e.target.value)} /></label>
              <label>날짜 조율
                <select value={a.dateFlex} onChange={(e) => set("dateFlex", e.target.value)}>
                  <option>이 날짜만 가능</option><option>앞뒤로 조율 가능</option><option>아직 미정</option>
                </select>
              </label>
            </div>
            {showBetween ? (
              <div className="field-grid boxed">
                <p className="field-label field-grid__full">사이 청소 일정</p>
                <label>전 세입자 퇴거 시간<input type="time" value={a.moveOutTime} onChange={(e) => set("moveOutTime", e.target.value)} /></label>
                <label>다음 세입자 입주 시간<input type="time" value={a.moveInTime} onChange={(e) => set("moveInTime", e.target.value)} /></label>
              </div>
            ) : null}
            <label className="file-field">현장 사진 (선택)
              <span>욕실, 주방, 창틀 등 오염이 심한 곳을 찍어주시면 더 정확해요. (최대 14장)</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setPhotos(Array.from(e.target.files ?? []).slice(0, 14))} />
            </label>
            <label>특이사항<textarea rows={4} value={a.notes} onChange={(e) => set("notes", e.target.value)} placeholder="예: 곰팡이가 심한 방이 있어요 / 스티커·페인트 자국 / 반려동물 털" /></label>
          </>
        ) : null}

        {step === 5 ? (
          <>
            <p className="quote__question">연락받으실 정보를 남겨주세요</p>
            <div className="field-grid">
              <label>이름<input value={a.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></label>
              <label>연락처<input type="tel" value={a.phone} onChange={(e) => set("phone", e.target.value)} placeholder="010-0000-0000" autoComplete="tel" /></label>
            </div>
            <Group title="편한 연락 방법" small>
              <Chips options={CONTACT} isOn={(x) => a.contact === x} onPick={(x) => pick("contact", x)} />
            </Group>
            <div className="boxed">
              <p className="field-label">선택하신 시공</p>
              <p>{a.services.length ? a.services.join(", ") : "선택한 시공이 없어요"}</p>
            </div>
            <label className="check"><input type="checkbox" checked={a.agree} onChange={(e) => set("agree", e.target.checked)} />개인정보 수집·이용에 동의합니다 (필수)</label>
            <p className="field-hint">수집 항목: 이름, 연락처, 주소, 현장 사진 · 이용 목적: 견적 상담 · 보관 기간: 상담 완료 후 1년</p>
          </>
        ) : null}

        {error ? <p className="quote__error" role="alert">{error}</p> : null}

        <div className="quote__nav">
          {step > 1 ? <button type="button" className="button button--outline" onClick={back}>이전</button> : null}
          {step < 5 ? (
            <button type="button" className="button button--dark button--grow" onClick={next}>다음</button>
          ) : (
            <button type="button" className="button button--dark button--grow" onClick={() => void submit()} disabled={status === "sending"}>
              {status === "sending" ? "보내는 중…" : "견적 요청 보내기"}
            </button>
          )}
        </div>
      </div>
      <p className="quote__help">
        작성이 어려우시면 <PhoneButton className="inline-button" /> 로 연락 주시거나 <a href={site.kakaoUrl} target="_blank" rel="noreferrer">카카오톡 채널</a>로 문의주세요!
      </p>
    </div>
  );

  function pick(key: PickKey, value: string) {
    set(key, value);
  }
}

function Group({ title, hint, children, boxed, small }: { title: string; hint?: string; children: React.ReactNode; boxed?: boolean; small?: boolean }) {
  return (
    <fieldset className={boxed ? "group boxed" : "group"}>
      <legend className={small ? "group__title group__title--small" : "group__title"}>{title}</legend>
      {hint ? <p className="field-hint">{hint}</p> : null}
      {children}
    </fieldset>
  );
}

function Chips({ options, isOn, onPick, small }: { options: string[]; isOn: (value: string) => boolean; onPick: (value: string) => void; small?: boolean }) {
  return (
    <div className="chips">
      {options.map((option) => (
        <button key={option} type="button" aria-pressed={isOn(option)} className={small ? "chip chip--small" : "chip"} onClick={() => onPick(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}

function Counter({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <div className="counter">
      <span>{label}</span>
      <div>
        <button type="button" aria-label={`${label} 줄이기`} onClick={() => onChange(Math.max(0, value - 1))}>−</button>
        <span className="counter__value">{value}</span>
        <button type="button" aria-label={`${label} 늘리기`} onClick={() => onChange(Math.min(20, value + 1))}>+</button>
      </div>
    </div>
  );
}
