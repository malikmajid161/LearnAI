// Only the official help links authored in the offline tools guide may leave the app.
function isAllowedHelpLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "support.google.com" || (["chatgpt.com", "gemini.google.com", "claude.ai"].includes(url.hostname) && url.pathname === "/") || (url.hostname === "console.groq.com" && ["/keys", "/playground"].includes(url.pathname)) || (url.hostname === "archive.ics.uci.edu" && url.pathname.startsWith("/dataset/"))) &&
      !url.username && !url.password && (!url.port || url.port === "443");
  } catch { return false; }
}
module.exports = { isAllowedHelpLink };
