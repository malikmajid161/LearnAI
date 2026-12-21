import { useEffect, useRef, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { readAccessSession } from "../access/preview-access";
import { onlineRequest } from "./online";
import "./algorithm-lab.css";
export function GroqSetup(){
 const {language}=useInterfaceLanguage();const t=(en:string,ur:string)=>language==="ur"?ur:en;
 const [configured,setConfigured]=useState(false),[busy,setBusy]=useState(false),[key,setKey]=useState(""),[message,setMessage]=useState("");
 const lock=useRef(false);
 useEffect(()=>{void onlineRequest<{groq:boolean}>("status").then(value=>setConfigured(value.groq)).catch(()=>{});},[]);
 async function connect(){
  const session=readAccessSession();if(lock.current||session?.role!=="teacher")return;
  const trimmed=key.trim();if(!/^gsk_[A-Za-z0-9_-]{16,196}$/.test(trimmed)){setMessage(t("Paste an API key beginning with gsk_, then press Connect key.","gsk_ سے شروع ہونے والی API key پیسٹ کریں، پھر Key جوڑیں دبائیں۔"));return;}
  lock.current=true;setBusy(true);setMessage(t("Checking your key…","آپ کی key چیک ہو رہی ہے…"));
  try{await onlineRequest("configure",{key:trimmed});let persistent=false;
   if(session.remote&&window.learnaiDesktop?.groq){try{persistent=(await window.learnaiDesktop.groq.remember({key:trimmed,token:session.remote.token,server:session.remote.server})).persistent;}catch{}}
   setConfigured(true);setKey("");
   setMessage(persistent?t("Key configured ✓ Saved securely on this teacher computer.","Key configured ✓ استاد کے کمپیوٹر پر محفوظ طریقے سے محفوظ ہے۔"):t("Key configured ✓ Connected for this server session.","Key configured ✓ سرور کے اس سیشن کے لیے جڑ گئی۔"));
  }catch(error){
   const reason=error instanceof Error?error.message:"";
   const messages:Record<string,[string,string]>={
    "groq-key-invalid":["Groq did not accept this key. Copy an active API key, paste it here and connect again.","Groq نے یہ key قبول نہیں کی۔ فعال API key یہاں پیسٹ کرکے دوبارہ جوڑیں۔"],
    "groq-permission-denied":["Groq blocked this request for the account. Check the account's access permissions.","Groq نے اکاؤنٹ کی یہ درخواست روکی ہے۔ اکاؤنٹ کی رسائی کی اجازت دیکھیں۔"],
    "groq-model-unavailable":["This Groq model is not available to the account. Ask the administrator to check its model setting.","یہ Groq ماڈل اس اکاؤنٹ پر دستیاب نہیں۔ منتظم سے ماڈل کی ترتیب دیکھنے کو کہیں۔"],
    "groq-rate-limit":["Groq's usage limit was reached. Wait, or check the account allowance.","Groq کے استعمال کی حد پوری ہو گئی۔ انتظار کریں یا اکاؤنٹ کی حد دیکھیں۔"],
    "online-rate-limit":["Please wait one minute before checking again.","دوبارہ چیک کرنے سے پہلے ایک منٹ انتظار کریں۔"]
   };
   const words=messages[reason]??["Could not reach Groq. Check the server internet, then try again. Your key remains hidden in the box.","Groq سے رابطہ نہیں ہوا۔ سرور کا انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔ آپ کی key خانے میں چھپی ہوئی موجود ہے۔"];
   setMessage(t(...words));
  }finally{lock.current=false;setBusy(false);}
 }
 if(readAccessSession()?.role!=="teacher")return null;
 return <details className="groq-setup"><summary>{configured?t("Online AI is connected ✓","آن لائن AI منسلک ہے ✓"):t("Connect online AI · quick teacher setup","آن لائن AI جوڑیں · استاد کے لیے آسان ترتیب")}</summary>
 <p>{t("Connect Groq for optional synthetic practice data and picture explanations. Your Groq account's usage limits and charges apply.","اختیاری فرضی مشقی ڈیٹا اور تصویر کی وضاحت کے لیے Groq جوڑیں۔ آپ کے Groq اکاؤنٹ کی استعمال کی حد اور فیس لاگو ہوگی۔")}</p>
 <ol><li>{t("Already have a key? Paste it below. Otherwise open Create key.","Key موجود ہے تو نیچے پیسٹ کریں۔ ورنہ Create key کھولیں۔")}</li><li>{t("Press Connect key. We only check the key when you press this button.","Key جوڑیں دبائیں۔ صرف یہ بٹن دبانے پر key چیک ہوگی۔")}</li></ol>
 <div className="groq-primary-actions"><a className="gl-link-button" href="https://console.groq.com/keys" target="_blank" rel="noreferrer">{t("Create key ↗","Create key ↗")}</a></div>
 <label>{t("Paste your Groq API key","اپنی Groq API key پیسٹ کریں")}<input type="password" autoComplete="off" placeholder="gsk_…" disabled={busy} maxLength={200} value={key} onChange={event=>setKey(event.target.value)}/></label>
 <button className="groq-connect" type="button" disabled={busy||!key.trim()} onClick={()=>void connect()}>{busy?t("Checking…","چیک ہو رہا ہے…"):t("Connect key","Key جوڑیں")}</button>
 {message&&<p role="status">{message}</p>}</details>;
}
