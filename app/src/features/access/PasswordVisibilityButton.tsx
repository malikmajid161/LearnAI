import { useInterfaceLanguage } from "../../InterfaceLanguage";
/** Visibility artwork shared with the existing PIN visibility change. */
export function PasswordVisibilityButton({ visible, onChange, pin = false }: {
  visible: boolean; onChange: (value: boolean) => void; pin?: boolean;
}) {
  const { language } = useInterfaceLanguage();
  const label = pin
    ? (visible ? { en: "Hide PIN", ur: "PIN چھپائیں" } : { en: "Show PIN", ur: "PIN دکھائیں" })
    : (visible ? { en: "Hide password", ur: "پاس ورڈ چھپائیں" } : { en: "Show password", ur: "پاس ورڈ دکھائیں" });
  return <button type="button" className="access-eye-toggle" aria-label={label[language]} title={label[language]}
    aria-pressed={visible} onClick={() => onChange(!visible)}>
        <svg
          aria-hidden="true"
          focusable="false"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {visible ? (
            <>
              <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
              <path d="M10.2 5.2A10 10 0 0 1 12 5c6 0 10 7 10 7a19 19 0 0 1-2.6 3.2M6.1 6.1C3.5 8 2 12 2 12s4 7 10 7a10 10 0 0 0 4.2-1" />
            </>
          ) : (
            <>
              <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </>
          )}
        </svg>
  </button>;
}
