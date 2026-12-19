import { useId, type ComponentPropsWithoutRef } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";

const labels = {
  show: { en: "Show PIN", ur: "PIN دکھائیں" },
  hide: { en: "Hide PIN", ur: "PIN چھپائیں" },
};

type PinInputProps = Omit<ComponentPropsWithoutRef<"input">, "id" | "type"> & {
  label: string;
  visible: boolean;
  onVisibilityChange: (visible: boolean) => void;
};

export function PinInput({
  label,
  visible,
  onVisibilityChange,
  ...inputProps
}: PinInputProps) {
  const inputId = useId();
  const labelId = `${inputId}-label`;
  const { language } = useInterfaceLanguage();
  const toggleLabel = labels[visible ? "hide" : "show"][language];

  return (
    <div className="access-pin-field">
      <label htmlFor={inputId} id={labelId}>{label}</label>
      <input
        inputMode="numeric"
        autoComplete="off"
        {...inputProps}
        id={inputId}
        dir="ltr"
        type={visible ? "text" : "password"}
      />
      <button
        type="button"
        className="access-pin-toggle"
        aria-label={toggleLabel}
        aria-describedby={labelId}
        onClick={() => onVisibilityChange(!visible)}
      >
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
      </button>
    </div>
  );
}
