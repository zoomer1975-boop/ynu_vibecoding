// NFR-003: 비밀 키가 저장소에 들어가지 않았는지 검사한다.
function decodeJwtPayload(token) {
  try {
    const part = token.split(".")[1];
    return JSON.parse(Buffer.from(part.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
  } catch {
    return null;
  }
}

export function checkSecrets(text, fileLabel = "file") {
  const problems = [];
  // 1) service_role 키(JWT)의 실제 값
  for (const m of text.matchAll(/eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/g)) {
    const payload = decodeJwtPayload(m[0]);
    if (payload && payload.role === "service_role") problems.push(`${fileLabel}: service_role JWT가 들어 있습니다`);
  }
  // 2) 새 형식 비밀 키
  if (/\bsb_secret_[\w-]{10,}/.test(text)) problems.push(`${fileLabel}: sb_secret_ 비밀 키가 들어 있습니다`);
  // 3) 코드에서 service_role 키를 변수로 쓰는 경우(설명 문서는 대상 아님)
  if (/(SERVICE_ROLE|service_role)[\w]*\s*[:=]\s*["'`][^"'`\s]{8,}/.test(text)) problems.push(`${fileLabel}: service_role 값을 코드에 넣었습니다`);
  return problems;
}
