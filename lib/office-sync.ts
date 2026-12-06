// LIVEN OFFICE(통합관리시스템)와 연동하기 위한 변환 도구입니다.
// 홈페이지 견적 요청을 LIVEN OFFICE의 "상담 저장(intake)" 형식에 맞춰 바꿔 줍니다.
import type { QuoteRequest } from "./content";

export const officeOrigin = "https://liven-office-mobile.softbasin6.chatgpt.site";

// 홈페이지 시공 항목 → LIVEN OFFICE 서비스 이름
const serviceMap: Record<string, string> = {
  "신축 입주청소": "입주청소",
  "인테리어 후 청소": "입주청소",
  "신축 이사청소(준공일 10년 미만)": "이사청소",
  "구축 이사청소(준공일 10년 이상)": "이사청소",
  "사이 청소": "이사청소",
  "거주 청소": "거주청소",
  "새집증후군 시공": "새집증후군 시공",
  "컬비 시공": "새집증후군 시공",
  "에어컨 청소": "에어컨청소",
  "상가 청소": "상가청소",
};

const text = (value: unknown) => (typeof value === "string" ? value.trim() : typeof value === "number" ? String(value) : "");
const list = (value: unknown) => (Array.isArray(value) ? value.filter((v) => typeof v === "string") as string[] : []);
const yesNo = (value: unknown) => (value === "예" ? "예" : value === "아니오" ? "아니오" : "미확인");

function kstDate(iso: string) {
  const d = new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

export function toOfficeIntake(quote: QuoteRequest) {
  const a = quote.answers;
  const services = list(a.services);
  const expansion = list(a.expansion);
  const sizeMatch = /(\d+(?:\.\d+)?)/.exec(text(a.size));
  const address = text(a.address);

  const requestLines = [
    services.length ? `요청 시공: ${services.join(", ")}` : "",
    a.interior === "예" && list(a.interiorItems).length ? `인테리어 항목: ${list(a.interiorItems).join(", ")}` : "",
    expansion.length ? `베란다 확장: ${expansion.join(", ")}` : "",
    a.closet ? `붙박이장: ${text(a.closet)}${list(a.closetAt).length ? ` (${list(a.closetAt).join(", ")})` : ""}` : "",
    a.hanger ? `시스템 행거: ${text(a.hanger)}${list(a.hangerAt).length ? ` (${list(a.hangerAt).join(", ")})` : ""}` : "",
    a.stuff ? `짐: ${text(a.stuff)}` : "",
    a.dateFlex ? `날짜 조율: ${text(a.dateFlex)}` : "",
    a.moveOutTime || a.moveInTime ? `사이 청소 시간: 퇴거 ${text(a.moveOutTime) || "-"} / 입주 ${text(a.moveInTime) || "-"}` : "",
    a.contact ? `선호 연락: ${text(a.contact)}` : "",
    text(a.notes) ? `특이사항: ${text(a.notes)}` : "",
    quote.photos.length ? `첨부(${quote.photos.length}개):\n${quote.photos.join("\n")}` : "",
  ].filter(Boolean);

  return {
    homepageId: quote.id,
    name: text(a.name),
    phone: text(a.phone),
    serviceName: serviceMap[services[0] ?? ""] ?? "입주청소",
    area: sizeMatch ? sizeMatch[1] : "",
    region: address.split(/\s+/).slice(0, 2).join(" "),
    building: "",
    address,
    received: kstDate(quote.createdAt),
    wanted: /^\d{4}-\d{2}-\d{2}$/.test(text(a.date)) ? text(a.date) : "",
    channel: "홈페이지",
    details: {
      building_type: text(a.building),
      rooms: text(a.rooms),
      baths: text(a.baths),
      balconies: text(a.verandas),
      extended: expansion.length ? (expansion.every((x) => x === "확장 없음") ? "아니오" : "예") : "미확인",
      interior: yesNo(a.interior),
      pets: "미확인",
      pollution: "",
      requests: requestLines.join("\n"),
    },
    note: "홈페이지 견적 요청으로 자동 접수",
  };
}

export function corsHeaders(request: Request) {
  const origin = request.headers.get("origin");
  return {
    "Access-Control-Allow-Origin": origin === officeOrigin ? officeOrigin : "null",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, x-office-key",
    "Access-Control-Max-Age": "600",
    Vary: "Origin",
  };
}

export function verifyOfficeKey(request: Request) {
  const key = process.env.OFFICE_SYNC_KEY?.trim();
  const given = (request.headers.get("x-office-key") ?? "").trim();
  if (!key || key.length < 16 || given !== key) throw new Error("연동 키가 올바르지 않습니다.");
}
