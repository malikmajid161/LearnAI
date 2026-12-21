import { useEffect, useState } from "react";
import { useInterfaceLanguage } from "./InterfaceLanguage";

export function DesktopUpdateStatus() {
  const { language } = useInterfaceLanguage();
  const [update, setUpdate] = useState<{ state: "downloading" | "ready" | "retrying"; progress: number }>();
  useEffect(() => {
    const desktop = window.learnaiDesktop;
    const stop = desktop?.onUpdateProgress?.(setUpdate);
    const online = () => { void desktop?.checkForUpdates?.().catch(() => {}); };
    window.addEventListener("online", online);
    return () => { stop?.(); window.removeEventListener("online", online); };
  }, []);
  if (!update) return null;
  const ur = language === "ur";
  const percent = Math.min(100, Math.max(0, Math.floor(update.progress * 100)));
  const label = update.state === "downloading" ? (ur ? "اپ ڈیٹ ڈاؤن لوڈ ہو رہی ہے" : "Downloading update")
    : update.state === "ready" ? (ur ? "اپ ڈیٹ تیار ہے۔ محفوظ وقت پر ایپ دوبارہ کھلے گی۔" : "Update ready. LearnAI will restart when it is safe.")
    : (ur ? "اپ ڈیٹ دوبارہ کوشش کرے گی۔" : "Update paused. LearnAI will retry.");
  return <aside className="desktop-update-status" aria-label={label}>
    {update.state === "downloading" ? <>
      <span>{label} <bdi>{percent}%</bdi></span>
      <progress aria-label={label} max={100} value={percent} />
    </> : <span role="status">{label}</span>}
  </aside>;
}
