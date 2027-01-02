import { ExperimentView } from "./ExperimentView";
import { useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { WorkedExample } from "./WorkedExample";
import { bridges } from "./bridges";

// Teaching data. Each entry is [visible damage score, inspected damage].
// The threshold is inclusive. Nothing here is a model confidence.
const fruit = [[5,0],[12,0],[24,0],[30,0],[45,1],[52,0],[61,1],[73,1],[81,1],[94,1]];
export function inspectFruit(limit:number) {
  const rows=fruit.map(([score,actual])=>({score,damaged:Boolean(actual),flag:score>=limit}));
  const falseAlarms=rows.filter(x=>x.flag&&!x.damaged).length;
  const missed=rows.filter(x=>!x.flag&&x.damaged).length;
  return {rows,falseAlarms,missed,correct:rows.length-falseAlarms-missed};
}

export function LessonLab({prefix,finished,pause}:{prefix:string;finished:boolean;pause:()=>void}) {
  const {language}=useInterfaceLanguage();
  const t=(en:string,ur:string)=>language==="ur"?ur:en;
  const [value,setValue]=useState(45);
  const [changed,setChanged]=useState(false);
  const sorter=prefix==="l41"||prefix==="l42";
  const {rows,correct,falseAlarms,missed}=inspectFruit(value);
  if (!bridges[prefix]) return null;
  return <div className="lesson-lab">
    {!sorter && <ExperimentView prefix={prefix} change={()=>{pause();setChanged(true)}}/>}
    {sorter && <section className="fruit-lab">
      <h3>{t("Try the mango sorter","آم چھانٹنے کی مشین آزمائیں")}</h3>
      <p>{t("These ten sample mangoes were checked by hand. A brown spot marks real damage. The machine flags a mango when its score reaches the blue line. Move the line to see which decisions change.","دس نمونوں کو ہاتھ سے جانچا گیا۔ بھورا داغ اصل خرابی ہے۔ اسکور نیلی لکیر تک پہنچے تو مشین آم روک لیتی ہے۔ لکیر بدل کر فیصلے دیکھیں۔")}</p>
      <div className="fruit-plot" dir="ltr" aria-hidden="true">
        <i style={{bottom:value+"%"}}/>
        {rows.map(x=><div key={x.score} style={{height:x.score+"%"}} data-flag={x.flag}>
          <span data-damage={x.damaged} data-wrong={x.flag!==x.damaged}/>
          <b>{x.score}</b>
        </div>)}
      </div>
      <label>{t("Flag at or above","اس اسکور پر یا زیادہ ہو تو روکیں")} <bdi>{value}</bdi>
        <input type="range" min="0" max="100" value={value} dir="ltr" onChange={e=>{
          pause();setChanged(true);setValue(Number(e.target.value));
        }}/>
      </label>
      <output aria-live="polite">
        <span>{t("Correct","درست")} <bdi>{correct}/10 · {correct*10}%</bdi></span>
        <span>{t("Good fruit stopped","اچھے آم روکے")} <bdi>{falseAlarms}</bdi></span>
        <span>{t("Damage missed","خراب آم گزرے")} <bdi>{missed}</bdi></span>
      </output>
      <p>{value<=45?t("The damaged mango at 45 is caught. The good mango at 52 is stopped too.","۴۵ والا خراب آم رک گیا مگر ۵۲ والا اچھا آم بھی رک گیا۔")
        :value<=52?t("The damaged mango at 45 slips through while the good one at 52 is still flagged.","۴۵ والا خراب آم گزر گیا اور ۵۲ والا اچھا آم ابھی تک رک رہا ہے۔")
        :t("The good mango at 52 passes. The damaged one at 45 passes too.","۵۲ والا اچھا آم گزر گیا مگر ۴۵ والا خراب آم بھی گزر گیا۔")}</p>
    </section>}
    {(finished || changed) && <WorkedExample prefix={prefix}/>}
  </div>;
}
