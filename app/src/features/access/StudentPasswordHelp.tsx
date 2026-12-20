import { useInterfaceLanguage } from "../../InterfaceLanguage";
const text = {
  title: { en: "Forgot PIN / password?", ur: "PIN یا پاس ورڈ بھول گئے؟" },
  teacher: { en: "Tell your teacher your Student ID and class. Your teacher can reset your login from Students & progress → Reset PIN / password.", ur: "اپنے استاد کو اسٹوڈنٹ آئی ڈی اور کلاس بتائیں۔ استاد طلبہ اور پیش رفت میں جا کر PIN / پاس ورڈ ری سیٹ کر سکتے ہیں۔" },
  temporary: { en: "Your teacher will give you temporary login details. Return here and sign in with them.", ur: "استاد آپ کو عارضی لاگ اِن تفصیلات دیں گے۔ یہاں واپس آ کر ان سے سائن اِن کریں۔" },
  change: { en: "If asked, choose a new password after signing in. Your saved lessons and results stay with your account.", ur: "سائن اِن کے بعد کہا جائے تو نیا پاس ورڈ چنیں۔ محفوظ اسباق اور نتائج آپ کے اکاؤنٹ میں رہیں گے۔" },
};
export function StudentPasswordHelp() {
  const { language } = useInterfaceLanguage();
  return <details className="access-password-help"><summary>{text.title[language]}</summary><ol><li>{text.teacher[language]}</li><li>{text.temporary[language]}</li><li>{text.change[language]}</li></ol></details>;
}
