// 새 견적 요청이 들어오면 텔레그램으로 알림을 보냅니다.
// Vercel 환경 변수 TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID가 있어야 동작합니다.
// 알림이 실패해도 견적 요청 저장에는 영향을 주지 않습니다.

const labels: [string, string][] = [
  ["services", "시공"],
  ["building", "건물"],
  ["address", "주소"],
  ["size", "평수"],
  ["rooms", "방"],
  ["baths", "화장실"],
  ["verandas", "베란다"],
  ["interior", "인테리어"],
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

export async function notifyNewQuote(answers: Record<string, unknown>, photoCount: number) {
  // 복사할 때 딸려 온 앞뒤 공백·줄바꿈은 무시합니다.
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    console.warn("[텔레그램 알림] TELEGRAM_BOT_TOKEN 또는 TELEGRAM_CHAT_ID가 없어 알림을 보내지 않았습니다.");
    return;
  }

  const lines = [
    "🧹 리브엔 새 견적 요청",
    "",
    `이름: ${String(answers.name ?? "")}`,
    `연락처: ${String(answers.phone ?? "")}`,
  ];
  for (const [key, label] of labels) {
    const value = answers[key];
    const text = Array.isArray(value) ? value.join(", ") : value === undefined || value === "" ? "" : String(value);
    if (text) lines.push(`${label}: ${text}`);
  }
  if (photoCount) lines.push(`첨부: ${photoCount}개`);
  lines.push("", "관리자 화면: https://livenhome.co.kr/admin");

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: lines.join("\n").slice(0, 4000) }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      // 실패 이유(예: Unauthorized = 토큰 오류, chat not found = 채팅 ID 오류)를 Vercel 로그에 남깁니다.
      const detail = await response.text().catch(() => "");
      console.error(`[텔레그램 알림] 전송 실패 (${response.status}): ${detail.slice(0, 300)}`);
    }
  } catch (error) {
    // 알림 실패는 견적 저장에 영향을 주지 않습니다. 견적은 관리자 화면에서 확인할 수 있습니다.
    console.error("[텔레그램 알림] 전송 중 오류:", error instanceof Error ? error.message : error);
  }
}
