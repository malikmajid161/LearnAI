import { useInterfaceLanguage } from "../../InterfaceLanguage";
import type { NumericResult } from "../../../../packages/widgets/dataset-builder/src/numeric";

const palette=["#2878b5","#d47723","#26846b","#a35ca8","#bd4657","#6675bc"];
const number=(value:number)=>Number(value.toPrecision(3)).toString();
type Point={x:number;y:number;group?:number;row:number};
function Scatter({points,xLabel,yLabel,title,diagonal=false,zero=false}:{points:Point[];xLabel:string;yLabel:string;title:string;diagonal?:boolean;zero?:boolean}){
 const range=(values:number[])=>{const low=Math.min(...values),high=Math.max(...values),pad=(high-low||Math.max(Math.abs(low),1))*.08;return [low-pad,high+pad];};
 const xs=points.map(point=>point.x),ys=points.map(point=>point.y);
 const [xmin,xmax]=range(diagonal?[...xs,...ys]:xs),[ymin,ymax]=range(diagonal?[...xs,...ys]:zero?[...ys,0]:ys);
 const x=(value:number)=>68+(value-xmin)/(xmax-xmin)*400,y=(value:number)=>252-(value-ymin)/(ymax-ymin)*220;
 return <figure className="result-chart"><h4>{title}</h4><svg viewBox="0 0 520 320" role="img" aria-label={`${title}. ${xLabel}; ${yLabel}`} style={{direction:"ltr"}}>
 <rect x="68" y="32" width="400" height="220" fill="currentColor" opacity=".035"/>
 {Array.from({length:5},(_,index)=>{const xv=xmin+(xmax-xmin)*index/4,yv=ymin+(ymax-ymin)*index/4;return <g key={index}><path d={`M${x(xv)} 32V252 M68 ${y(yv)}H468`} stroke="currentColor" opacity=".13"/><text x={x(xv)} y="274" textAnchor="middle">{number(xv)}</text><text x="59" y={y(yv)+4} textAnchor="end">{number(yv)}</text></g>;})}
 {diagonal&&<path d={`M${x(xmin)} ${y(xmin)}L${x(xmax)} ${y(xmax)}`} stroke="currentColor" strokeDasharray="6 5" opacity=".6"/>}
 {zero&&<path d={`M68 ${y(0)}H468`} stroke="currentColor" strokeDasharray="6 5"/>}
 {points.map((point,index)=>point.group===-1?<path key={index} d={`M${x(point.x)-4} ${y(point.y)-4}l8 8m0 -8l-8 8`} stroke="currentColor"><title>{`${point.row}: ${number(point.x)}, ${number(point.y)}`}</title></path>:<circle key={index} cx={x(point.x)} cy={y(point.y)} r="4" fill={palette[(point.group??0)%palette.length]} fillOpacity=".75" stroke="currentColor" strokeWidth=".4"><title>{`${point.row}: ${number(point.x)}, ${number(point.y)}`}</title></circle>)}
 <text x="268" y="307" textAnchor="middle">{xLabel}</text><text transform="translate(16 142) rotate(-90)" textAnchor="middle">{yLabel}</text></svg></figure>;
}
export function ResultCharts({result,inputs}:{result:NumericResult;inputs:string[]}){
 const {language}=useInterfaceLanguage();const t=(en:string,ur:string)=>language==="ur"?ur:en;
 if(result.kind==="linear_regression"){
  const points=(result.predictions??[]).map((prediction,index)=>({x:result.actual![index],y:prediction,row:(result.testIndices?.[index]??index)+1}));
  if(!points.length)return null;
  return <section className="result-explanation"><h3>{t("Read your regression results","ریگریشن کے نتائج سمجھیں")}</h3><p>{t("Each dot is one unseen test example. The dashed diagonal means a perfect prediction. Dots further from it have larger errors.","ہر نقطہ ٹیسٹ کی ایک نئی مثال ہے۔ ترچھی لکیر بالکل درست پیش گوئی ہے۔ لکیر سے زیادہ دور نقطے کی غلطی زیادہ ہے۔")}</p><div className="result-chart-grid"><Scatter points={points} xLabel={t("Actual answer","اصل جواب")} yLabel={t("Predicted answer","پیش گوئی")} title={t("Actual vs predicted","اصل اور پیش گوئی کا موازنہ")} diagonal/><Scatter points={points.map(point=>({...point,x:point.y,y:point.x-point.y}))} xLabel={t("Predicted answer","پیش گوئی")} yLabel={t("Actual − predicted","اصل − پیش گوئی")} title={t("Residuals: where the model misses","باقی غلطی: ماڈل کہاں غلط ہے")} zero/></div><p>{t("MAE is the average absolute error in the answer's units. MSE squares errors, giving big misses more weight. R² compares against predicting the test-set mean: 1 is perfect, 0 matches that baseline, and negative is worse. A pattern in residuals suggests the model is missing structure.","MAE جواب کی اکائی میں اوسط مطلق غلطی ہے۔ MSE غلطیوں کا مربع لیتا ہے، اس لیے بڑی غلطی کا اثر زیادہ ہے۔ R² ٹیسٹ کے اوسط جواب سے موازنہ کرتا ہے: ۱ مکمل درست، ۰ اوسط کے برابر، منفی اس سے خراب۔ باقی غلطیوں میں ترتیب ہو تو ماڈل کوئی تعلق نہیں سیکھ پایا۔")}</p></section>;
 }
 const points=(result.projection??[]).map((row,index)=>({x:row[0],y:row[1]??0,group:result.labels?.[index],row:index+1}));
 if(!points.length)return null;
 const pca=result.kind==="pca",groups=[...new Set(result.labels??[])].sort((a,b)=>a-b);
 return <section className="result-explanation"><h3>{t("Explore the computed pattern","حساب شدہ ترتیب دیکھیں")}</h3><Scatter points={points} title={pca?t("PCA projection","PCA میں ڈیٹا"):t("Computed groups","حساب شدہ گروہ")} xLabel={pca?t("Component 1","کمپوننٹ ۱"):(inputs[0]??"1")} yLabel={pca?t("Component 2 (0 if absent)","کمپوننٹ ۲ (نہ ہو تو ۰)"):(inputs[1]??t("No second input (0)","دوسرا ان پٹ نہیں (۰)"))}/>
 {!!groups.length&&<ul className="result-legend">{groups.map(group=><li key={group}><span style={{background:group<0?"#718096":palette[group%palette.length]}}/>{group<0?t("Noise ×","شور ×"):t("Group","گروہ")+` ${group}`} · {result.labels!.filter(label=>label===group).length} {t("rows","قطاریں")}</li>)}</ul>}
 <p>{pca?t("PCA finds directions that preserve variation, without using answer labels. Nearby dots have similar projected coordinates. If only one component is kept, the vertical coordinate is zero.","PCA جواب کے لیبل کے بغیر تغیر محفوظ کرنے والی سمتیں ڈھونڈتا ہے۔ قریب نقطوں کے نئے نقاط ملتے جلتے ہیں۔ ایک کمپوننٹ رکھنے پر عمودی قیمت صفر ہے۔"):t("Colours show computed groups; crosses are DBSCAN noise. Axes show only the first two standardised inputs. The algorithm uses every selected input, so groups can overlap in this view. Group numbers are identifiers, not known answers.","رنگ حساب شدہ گروہ اور کراس DBSCAN کا شور ہیں۔ محور صرف پہلے دو معیاری ان پٹ دکھاتے ہیں۔ الگورتھم تمام منتخب ان پٹ استعمال کرتا ہے، اس لیے یہاں گروہ مل سکتے ہیں۔ گروہ کے نمبر شناخت ہیں، معلوم جواب نہیں۔")}</p>
 {result.explained&&<div className="variance-bars">{result.explained.map((value,index)=><div key={index}><span>{t("Component","کمپوننٹ")} {index+1}</span><meter min={0} max={1} value={value}/><strong>{(value*100).toFixed(1)}%</strong></div>)}<p>{t("Total variation retained","محفوظ کیا گیا کل تغیر")}: {(result.explained.reduce((sum,value)=>sum+value,0)*100).toFixed(1)}%</p></div>}</section>;
}
