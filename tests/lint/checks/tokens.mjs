// DESIGN 시안 A: 각 예제 style.css 맨 위 :root 블록이 examples/_tokens.css와 같아야 한다.
export function extractRoot(css) {
  const m = css.match(/:root\s*\{[^}]*\}/);
  return m ? m[0].replace(/\s+/g, " ").trim() : null;
}

export function checkTokens(styleCss, tokensCss, fileLabel = "style.css") {
  const want = extractRoot(tokensCss);
  const got = extractRoot(styleCss);
  if (!want) return [`examples/_tokens.css에 :root 블록이 없습니다`];
  if (!got) return [`${fileLabel}: :root 디자인 토큰 블록이 없습니다`];
  return got === want ? [] : [`${fileLabel}: :root 토큰이 examples/_tokens.css와 다릅니다`];
}
