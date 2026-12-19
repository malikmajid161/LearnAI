// Only the official help links authored in the offline tools guide may leave the app.
function isAllowedHelpLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "support.google.com" &&
      !url.username && !url.password && (!url.port || url.port === "443");
  } catch { return false; }
}
module.exports = { isAllowedHelpLink };
