// Teaching examples. Where a lesson trains or measures something (4.3), the numbers come from the same functions as its Activity.
import {meanSquaredError,nearestRegression,wateringTrain,wateringValidation} from "../guided-learning/computation";
type Translate=(english:string,urdu:string)=>string;
// Urdu runs right to left: keep every number, and every sum with its signs, in one left-to-right piece so "200 − 40 = 160" is not mirrored.
export const isolateNumbers=(text:string,urdu:boolean)=>urdu?text.replace(/[(−-]?\d[\d\s.,+×÷−=()%→-]*[\d%)]|[(−-]?\d/g,m=>"\u2066"+m+"\u2069"):text;
export type Experiment={
 title:string; lesson:string; control:string; min?:number; max:number; start:number;
 options?:string[]; result:string; why:string;
 bars?:[string,number,number][]; pixels?:number[]; line?:number[];
 curves?:{label:string;values:number[]}[]; at?:number;
 ruler?:{max:number;marks:[number,string,0|1][];now:number;nearest:number[]};
};
export const experiments:Record<string,(n:number,t:Translate)=>Experiment>={
 l11(n,t){
  const same=10-n;
  return {title:t("Face match or calculator?","چہرے کی پہچان یا حساب؟"),
   lesson:t("A calculator always adds 2 and 3 the same way. Face matching compares clues learned from photos. Imagine ten clues and a rule that needs eight matches. A scarf can hide clues even when the person stays the same.","کیلکولیٹر ہمیشہ دو اور تین کو اسی طرح جمع کرتا ہے۔ چہرہ پہچاننے والا نظام تصویروں سے سیکھی ہوئی نشانیاں ملاتا ہے۔ فرض کریں دس میں آٹھ نشانیاں ملنا ضروری ہیں۔ اسکارف سے اسی شخص کی کچھ نشانیاں چھپ جاتی ہیں۔"),
   control:t("Hidden clues","چھپی نشانیاں"),max:10,start:1,
   bars:[[t("Matching clues","ملتی نشانیاں"),same,10],[t("Required","درکار"),8,10]],
   result:same>=8?t("Match accepted","پہچان منظور"):t("Try another check","دوسرے طریقے سے تصدیق کریں"),
   why:t("10 − "+n+" = "+same+" visible matches. Hide three to see a rejection. This simplified rule uses a score. A real model learns which visual patterns to compare.","دس میں سے "+n+" نشانیاں چھپیں تو "+same+" ملیں۔ تین چھپائیں تو پہچان رد ہوگی۔ یہاں سادہ اصول ہے۔ اصل ماڈل تصویروں سے سیکھتا ہے کہ کیا ملانا ہے۔")};
 },
 l12(n,t){
  const seconds=Math.min(20,6+2*n);
  return {title:t("A crossing at school time","چھٹی کے وقت چوراہا"),
   lesson:t("A camera model estimates how many cars are waiting. A separate controller gives six seconds plus two per car, up to twenty. With three cars it gives twelve seconds, just like the fixed timer.","کیمرے کا ماڈل گاڑیاں گنتا ہے۔ الگ کنٹرولر چھ سیکنڈ میں ہر گاڑی کے لیے دو سیکنڈ بڑھاتا ہے مگر کل بیس تک۔ تین گاڑیوں پر بارہ سیکنڈ ملتے ہیں، بالکل مقررہ ٹائمر جتنے۔"),
   control:t("Estimated cars","گاڑیوں کا اندازہ"),max:10,start:3,
   bars:[[t("Timer · s","ٹائمر · سیکنڈ"),12,20],[t("Controller · s","کنٹرولر · سیکنڈ"),seconds,20]],
   result:"6 + 2 × "+n+" = "+(6+2*n)+" → "+seconds+" s",
   why:n>7?t("The cap now limits the green time. Counting and deciding are two different jobs.","اب سبز بتی کی حد پوری ہے۔ گنتی کرنا اور وقت طے کرنا الگ کام ہیں۔"):t("A missed car can change this plan. The fixed timer never uses the count.","ایک گاڑی گننے سے رہ جائے تو وقت بدل سکتا ہے۔ مقررہ ٹائمر گنتی استعمال نہیں کرتا۔")};
 },
 l13(n,t){
  const a=t("Cricket","کرکٹ"),b=t("Drawing","ڈرائنگ");
  return {title:t("A shared phone’s next clip","مشترکہ فون پر اگلی ویڈیو"),
   lesson:t("Start with eight views. Give each topic one point per view and rank two possible clips. Six drawing views and two cricket views put drawing first. Move views between topics.","آٹھ ویڈیوز میں ہر بار دیکھنے پر اس موضوع کو ایک نمبر دیں۔ چھ بار ڈرائنگ اور دو بار کرکٹ دیکھیں تو ڈرائنگ پہلے آئے گی۔ دونوں کی تعداد بدلیں۔"),
   control:t("Cricket views out of eight","آٹھ میں کرکٹ کی تعداد"),max:8,start:2,bars:[[a,n,8],[b,8-n,8]],
   result:n===4?t("Equal scores","برابر نمبر"):t("First choice · ","پہلی ترجیح · ")+(n>4?a:b),
   why:n===4?t("The scores are equal, so the ranking needs a stated rule, such as showing the newer clip first. This ranking sees only the phone’s history.","نمبر برابر ہیں، اس لیے ترتیب کے لیے واضح اصول چاہیے، مثلاً نئی ویڈیو پہلے دکھانا۔ یہ ترتیب صرف فون کا ریکارڈ دیکھتی ہے۔"):t("This ranking sees the phone’s history. It cannot tell who watched. Real feeds may also mix in unfamiliar topics for variety.","یہ ترتیب فون کا ریکارڈ دیکھتی ہے۔ اسے معلوم نہیں کس نے دیکھا۔ اصل ایپ مختلف موضوعات بھی شامل کر سکتی ہے۔")};
 },
 l20(n,t){
  return {title:t("From a tally to a forecast","گنتی سے اندازے تک"),
   lesson:t("Count visitors for ten minutes. At four visitors per ten minutes, three equal intervals would give twelve. Only the first ten minutes have happened.","دس منٹ میں آنے والے گنیں۔ چار لوگ آئیں تو اسی رفتار سے تین وقفوں میں بارہ ہوں گے۔ ابھی صرف پہلے دس منٹ گزرے ہیں۔"),
   control:t("Visitors counted","گنے گئے لوگ"),max:12,start:4,
   bars:[[t("Seen in 10 min","دس منٹ میں آئے"),n,36],[t("Expected in 30 min","آدھے گھنٹے کا اندازہ"),3*n,36]],
   result:n+" × 3 = "+3*n,
   why:t("The forecast assumes a steady rate. A lunch bell can change the next two counts. Record those separately before checking the estimate.","اندازہ ایک جیسی رفتار پر ہے۔ کھانے کی گھنٹی سے اگلے دو وقفوں میں تعداد بدل سکتی ہے۔ اصل گنتی الگ لکھ کر اندازہ جانچیں۔")};
 },
 l21(n,t){
  const samples=[["042","018"],["12","18"],[t("Photo A","تصویر الف"),t("Photo B","تصویر ب")]];
  return {title:t("Inside a stall record","اسٹال کا ریکارڈ"),
   lesson:t("A field tells you what a value means. Stall 042 sold twelve cups. Another stall sold eighteen. Select a field to see which operation makes sense.","خانے کا نام قدر کا مطلب بتاتا ہے۔ اسٹال 042 نے بارہ اور دوسرے نے اٹھارہ کپ بیچے۔ خانہ بدل کر دیکھیں کہ کیا حساب بن سکتا ہے۔"),
   control:t("Field","خانہ"),options:[t("Stall ID","اسٹال نمبر"),t("Cups sold","فروخت شدہ کپ"),t("Image","تصویر")],max:2,start:0,
   result:samples[n].join(" + ")+(n===1?" = 30":""),
   why:[t("Keep the leading zero. These codes identify stalls. Their sum tells us nothing about sales.","شروع کا صفر رہنے دیں۔ یہ شناختی نمبر ہیں، جمع کرنے سے فروخت معلوم نہیں ہوتی۔"),t("Both numbers count cups. The total is 30 and the mean per stall is 30 ÷ 2 = 15.","دونوں میں کپ گنے ہیں۔ کل تیس اور فی اسٹال اوسط پندرہ ہے۔"),t("An image stores pixels. To count cups from photos, identify each cup first and avoid counting it twice.","تصویر میں پکسل ہوتے ہیں۔ کپ گننے کے لیے پہلے ہر کپ پہچانیں اور دوبارہ نہ گنیں۔")][n]};
 },
 l22(n,t){
  const options=[t("Can","ڈبہ"),t("Bottle","بوتل"),t("Silver","چاندی کا رنگ")];
  return {title:t("One photo, two possible tasks","ایک تصویر، دو الگ کام"),
   lesson:t("A recycling camera sees a silver drinks can. The input is its photo. The target is the container type. The model guessed can. Change the training label to see the feedback it would receive.","کیمرے میں چاندی کے رنگ کا ڈبہ ہے۔ تصویر ان پٹ ہے اور مطلوبہ جواب برتن کی قسم ہے۔ ماڈل کا اندازہ ڈبہ ہے۔ تربیتی لیبل بدل کر دیکھیں ماڈل کو کیا اشارہ ملے گا۔"),
   control:t("Assigned label","لگایا گیا لیبل"),options,max:2,start:0,
   result:options[0]+(n===0?" = ":" ≠ ")+options[n],
   why:[t("The label matches the prediction and the object. One correct example cannot prove the model works on new cans.","لیبل اندازے اور چیز دونوں سے ملتا ہے۔ ایک درست مثال نئے ڈبوں پر کامیابی ثابت نہیں کرتی۔"),t("The learner sees an error even though the guess was right. Correct the label before training.","درست اندازے پر بھی غلطی کا اشارہ ملا۔ تربیت سے پہلے لیبل درست کریں۔"),t("Silver describes colour. It belongs in a separate field if the task is to sort containers.","یہ رنگ بتاتا ہے۔ برتن الگ کرنے ہوں تو رنگ الگ خانے میں لکھیں۔")][n]};
 },
 l23(n,t){
  return {title:t("A leaf in the shade","سائے میں پتّا"),
   lesson:t("A camera records reflected light. Our sample leaf has brightness 180 in sunlight. Each shade step removes 30. A simple detector accepts 100 or above. Watch the same leaf cross that boundary.","کیمرہ منعکس روشنی ریکارڈ کرتا ہے۔ دھوپ میں پتے کی چمک 180 ہے۔ ہر قدم پر 30 کم ہوتی ہے۔ یہ سادہ مشین کم از کم 100 پر پتّا مانتی ہے۔ سایہ بڑھا کر دیکھیں۔"),
   control:t("Shade level","سائے کی شدت"),max:5,start:1,
   bars:[[t("Brightness","چمک"),180-30*n,255],[t("Minimum","کم از کم"),100,255]],
   result:n>=3?t("Leaf missed","پتّا نظر نہیں آیا"):t("Leaf detected","پتّا پہچان لیا"),
   why:n>=3?t("Brightness "+(180-30*n)+" is below 100, so this detector misses a leaf that is still there. Include real shaded leaves in training and keep different shaded leaves for testing.","چمک "+(180-30*n)+" ہے جو 100 سے کم ہے، اس لیے یہ ڈیٹیکٹر موجود پتّے کو بھی نہیں پہچانتا۔ تربیت میں سائے کے اصل پتے شامل کریں اور جانچ کے لیے مختلف سائے والے پتے الگ رکھیں۔"):t("Brightness "+(180-30*n)+" is still 100 or above, so the leaf is detected. Try level 3: the reading falls to 90 and the same leaf is missed.","چمک "+(180-30*n)+" ہے جو 100 یا اس سے زیادہ ہے، اس لیے پتّا پہچان لیا گیا۔ تیسرا قدم آزمائیں: چمک 90 رہ جاتی ہے اور وہی پتّا نظر نہیں آتا۔")};
 },
 l31(n,t){
  const near=Math.min(Math.abs(n-2),Math.abs(n-4)),far=Math.min(Math.abs(n-8),Math.abs(n-10));
  return {title:t("Robo’s nearest example","روبو کی قریب ترین مثال"),
   lesson:t("In the story Robo looks at width and weight. To keep one clue on the screen, use width only. Robo stores labelled ball sizes. Tray A has 2 and 4 cm, B has 8 and 10 cm. For a 5 cm ball the closest example is 4, so its label A is copied.","کہانی میں روبو چوڑائی اور وزن دیکھتا ہے۔ اسکرین پر ایک ہی سراغ رکھنے کے لیے صرف چوڑائی استعمال کریں۔ روبو کے پاس ٹرے A کے 2 اور 4، ٹرے B کے 8 اور 10 سینٹی میٹر کے گیند ہیں۔ 5 کے سب سے قریب 4 ہے، اس لیے اس کا لیبل A لیا۔"),
   control:t("New diameter · cm","نیا قطر · سینٹی میٹر"),max:12,start:5,
   ruler:{max:12,marks:[[2,"A",0],[4,"A",0],[8,"B",1],[10,"B",1]],now:n,nearest:near===far?[]:[near<far?(Math.abs(n-2)<=Math.abs(n-4)?2:4):(Math.abs(n-8)<=Math.abs(n-10)?8:10)]},
   bars:[[t("Distance to A","A سے فرق"),near,8],[t("Distance to B","B سے فرق"),far,8]],
   result:near===far?t("Tie · ask a person","برابر فاصلہ، کسی سے پوچھیں"):t("Closest tray ","قریب کی ٹرے ")+(near<far?"A":"B"),
   why:t("The shorter bar wins. At 6 cm both distances are 2. A tie needs a stated rule. A guess does not become a training label by itself.","چھوٹی پٹی قریب ہے۔ 6 پر دونوں فاصلے 2 ہیں۔ برابری پر الگ اصول چاہیے۔ اندازہ خود سے تربیتی لیبل نہیں بنتا۔")};
 },
 l32(n,t){
  return {title:t("Catch a leak in the test","جانچ میں دہرائی ہوئی مثالیں"),
   lesson:t("A memoriser always recognises its training photos. It gets half of fresh pairs right. Replace pairs in a ten-photo test with familiar pairs. The model itself stays frozen.","یاد کرنے والا ماڈل تربیت کی ہر تصویر پہچانتا ہے۔ نئی تصویروں کی ہر جوڑی میں ایک درست ہے۔ دس تصویروں میں نئی جوڑیاں پرانی سے بدلیں۔ ماڈل وہی ہے۔"),
   control:t("Repeated pairs","دہرائی گئی جوڑیاں"),max:5,start:1,
   bars:[[t("Fresh photos","نئی تصاویر"),10-2*n,10],[t("Total correct","کل درست"),5+n,10]],
   result:2*n+" + "+(5-n)+" = "+(5+n)+"/10",
   why:n===5?t("A perfect score with zero fresh photos tells us nothing about new cases.","کوئی نئی تصویر نہیں۔ مکمل نمبر بھی نئی مثالوں کے بارے میں کچھ نہیں بتاتے۔"):t("Each repeated pair adds one correct answer without learning. Keep crops and copies of one photo together before splitting.","ہر دہرائی جوڑی بغیر سیکھے ایک نمبر بڑھاتی ہے۔ تقسیم سے پہلے ایک تصویر کے تراشے اور نقول ساتھ رکھیں۔")};
 },
 l33(n,t){
  const a=Math.abs(n-1),b=Math.abs(n-7);
  return {title:t("Group books without labels","بغیر لیبل کتابوں کے گروہ"),
   lesson:t("In the story the books are grouped by pages and pictures. To keep one clue on the screen, count sports words on a page. Two groups currently average 1 and 7. A page with 2 is nearer 1. Move a new page between groups using only its count.","کہانی میں کتابیں صفحات اور تصویروں سے گروہوں میں رکھی گئیں۔ اسکرین پر ایک ہی سراغ رکھنے کے لیے صفحے پر کھیل کے الفاظ گنیں۔ دو گروہوں کی اوسط 1 اور 7 ہے۔ دو لفظ والا صفحہ 1 کے قریب ہے۔ نیا صفحہ صرف گنتی کے مطابق رکھیں۔"),
   control:t("Sports words","کھیل کے الفاظ"),max:8,start:2,
   ruler:{max:8,marks:[[1,"1",0],[7,"7",1]],now:n,nearest:a===b?[]:[a<b?1:7]},
   bars:[[t("Gap from 1","1 سے فرق"),a,7],[t("Gap from 7","7 سے فرق"),b,7]],
   result:a===b?t("Equal distance","برابر فاصلہ"):t("Nearest centre · ","قریب ترین مرکز · ")+(a<b?1:7),
   why:a===b?t("The page is exactly between the centres, so the rule needs a tie-break, such as asking a person. This is one assignment step with fixed centres.","صفحہ دونوں مراکز کے عین درمیان ہے، اس لیے فیصلے کے لیے واضح اصول چاہیے، مثلاً کسی انسان سے پوچھنا۔ یہ مقررہ مراکز کے ساتھ ایک مرحلہ ہے۔"):t("This is one assignment step with fixed centres. A clustering algorithm can then recompute each mean. A person checks the books before naming a group.","یہ مقررہ مراکز کے ساتھ ایک مرحلہ ہے۔ اگلے مرحلے میں ہر گروہ کی اوسط دوبارہ نکل سکتی ہے۔ نام دینے سے پہلے انسان کتابیں دیکھتا ہے۔")};
 },
 l43(n,t){
  const iso=(x:string)=>t(x,"\u2066"+x+"\u2069"),k=Math.max(1,n),fit=(j:number)=>{
    const predict=(train:typeof wateringTrain)=>(x:number)=>nearestRegression(train,x,j);
    return {training:meanSquaredError(wateringTrain,predict(wateringTrain)),validation:meanSquaredError(wateringValidation,predict(wateringTrain))};
  };
  const all=Array.from({length:17},(_,i)=>fit(i+1)),best=all.reduce((m,x,i)=>x.validation<all[m].validation?i:m,0)+1;
  const {training,validation}=fit(k),top=Math.max(...all.map(x=>Math.max(x.training,x.validation)));
  const scale=(x:number)=>Math.round(1000*x*10)/10;
  return {title:t("Choose k with the validation days","جانچ والے دنوں سے k چنیں"),
   lesson:t("Seventeen garden days teach the model. Sixteen different days, the validation days, check it. To guess the water for a day, average its k closest teaching days. The error is measured the same way as in the Activity. Try k = 1, then k = "+best+", then a large k.","سترہ باغ کے دن ماڈل کو سکھاتے ہیں۔ سولہ الگ دن، یعنی جانچ کے دن، اسے پرکھتے ہیں۔ کسی دن کا پانی معلوم کرنے کے لیے اس کے k قریب ترین سکھانے والے دنوں کی اوسط لیں۔ غلطی وہی ناپی جاتی ہے جو ایکٹیویٹی میں ہے۔ پہلے k = 1، پھر k = "+best+"، پھر بڑا k آزمائیں۔"),
   control:t("Days averaged (k)","اوسط میں دنوں کی تعداد (k)"),min:1,max:17,start:3,
   curves:[{label:t("Teaching error","سکھانے کی غلطی"),values:all.map(x=>x.training)},{label:t("Validation error","جانچ کی غلطی"),values:all.map(x=>x.validation)}],at:k-1,
   bars:[[t("Teaching error ×0.001","سکھانے کی غلطی ×0.001"),scale(training),scale(top)],[t("Validation error ×0.001","جانچ کی غلطی ×0.001"),scale(validation),scale(top)]],
   result:iso("k = "+k)+" · "+t("Teaching ","سکھانا ")+iso(training.toFixed(5))+" · "+t("Validation ","جانچ ")+iso(validation.toFixed(5)),
   why:k===best?t("Of all 17 choices this k has the lowest validation error. Keep the final test sealed until you have chosen.","سترہ میں سے اس k پر جانچ کی غلطی سب سے کم ہے۔ انتخاب کرنے تک آخری ٹیسٹ بند رکھیں۔"):
     k<best?t("Each teaching day finds itself or a close copy, so teaching error is low, but new days are guessed worse. This is overfitting.","ہر سکھانے والا دن خود کو یا اپنے قریبی دن کو پا لیتا ہے، اس لیے سکھانے کی غلطی کم ہے، مگر نئے دنوں کا اندازہ بگڑتا ہے۔ یہ اوور فٹنگ ہے۔"):
     t("Averaging so many days smooths away the real pattern, so both errors are high. This is underfitting.","اتنے زیادہ دنوں کی اوسط اصل رجحان مٹا دیتی ہے، اس لیے دونوں غلطیاں بڑی ہیں۔ یہ انڈر فٹنگ ہے۔")};
 },
 l51(n,t){
  const score=3*n+2;
  return {title:t("Build a watering signal","پانی دینے کا اشارہ"),
   lesson:t("Dryness reads 3 and light reads 2. Multiply each reading by its weight, then add. Light has weight 1. Our switch opens at 8. With dryness weight 1 the sum is 5.","خشکی 3 اور روشنی 2 ہے۔ ہر قدر کو اس کے وزن سے ضرب دے کر جمع کریں۔ روشنی کا وزن 1 ہے۔ 8 پر پانی کھلتا ہے۔ خشکی کا وزن 1 ہو تو کل 5 ہے۔"),
   control:t("Dryness weight","خشکی کا وزن"),max:5,start:1,
   bars:[[t("Dryness term","خشکی کا حصہ"),3*n,17],[t("Light term","روشنی کا حصہ"),2,17],[t("Total","کل"),score,17]],
   result:"3 × "+n+" + 2 = "+score+" · "+(score>=8?t("Water on","پانی کھلا"):t("Off","بند")),
   why:t("Each extra unit of weight adds 3 because the input is 3. At zero weight the sensor has no influence even though it still reads 3.","وزن ایک بڑھانے سے مجموعہ 3 بڑھتا ہے کیونکہ ان پٹ 3 ہے۔ وزن صفر ہو تو سینسر 3 دکھا کر بھی اثر نہیں ڈالتا۔")};
 },
 l52(n,t){
  const rate=n/10,line=[0];
  for(let i=0;i<6;i++)line.push(line[i]+rate*2*(4-line[i]));
  const last=line[6];
  return {title:t("Six steps toward four","چار تک چھ قدم"),
   lesson:t("One weight starts at 0. The target is 4. Loss is the squared gap. Each step adds twice the remaining gap times the learning rate. At 0.25 the first step would be 2. The dashed line marks the target.","وزن صفر سے شروع ہے۔ ہدف 4 اور نقصان فرق کا مربع ہے۔ ہر قدم پر باقی فرق کو دو اور سیکھنے کی شرح سے ضرب دے کر وزن میں جمع کریں۔ 0.25 پر پہلا قدم 2 ہوگا۔ ٹوٹی لکیر ہدف ہے۔"),
   control:t("Rate in tenths","شرح کے دسویں حصے"),max:11,start:2,line,
   result:t("Rate ","شرح ")+rate+" · "+t("Weight ","وزن ")+last.toFixed(3)+" · "+t("Loss ","نقصان ")+((last-4)**2).toPrecision(3),
   why:n===0?t("No update. The loss stays at 16.","وزن نہیں بدلا۔ نقصان 16 ہے۔"):n===5?t("One step lands on 4. The remaining gap is zero.","ایک قدم پر 4 ملا اور فرق صفر ہو گیا۔"):n>=10?t("The steps bounce across 4 without getting closer. Lower the rate.","قدم 4 کے دونوں طرف جا رہے ہیں مگر قریب نہیں آتے۔ شرح کم کریں۔"):t("The gap shrinks. Above 0.5 the weight crosses the target on each step. This shortcut applies to this particular loss.","فرق کم ہوتا ہے۔ 0.5 سے اوپر ہر قدم ہدف پار کرتا ہے۔ یہ طریقہ اسی خاص نقصان کے لیے ہے۔")};
 },
 l61(n,t){
  return {title:t("Light up one pixel","ایک پکسل روشن کریں"),
   lesson:t("A greyscale camera writes a number in each cell. Here 0 is black and 255 is white. Change the centre of this five by five patch while its neighbours stay at 80.","کیمرہ ہر خانے میں روشنی کا نمبر لکھتا ہے۔ صفر سیاہ اور 255 سفید ہے۔ پانچ قطاروں اور پانچ کالموں کے درمیان والا خانہ بدلیں۔ ساتھ والے 80 پر رہیں گے۔"),
   control:t("Centre brightness","درمیانی چمک"),max:255,start:40,pixels:Array.from({length:25},(_,i)=>i===12?n:80),
   result:t("Row 3 · Column 3 · ","قطار 3 · کالم 3 · ")+n,
   why:n===80?t("The centre blends in. Its address still exists.","درمیانی خانہ مل گیا مگر جگہ وہی ہے۔"):t("The outline locates the pixel. Its brightness differs from nearby cells by ","لکیر پکسل کی جگہ دکھاتی ہے۔ ساتھ والے خانوں سے چمک کا فرق ہے ")+Math.abs(n-80)+t(".","۔")};
 },
 l62(n,t){
  const diff=n-40;
  return {title:t("Find a vertical edge","عمودی کنارہ تلاش کریں"),
   lesson:t("Slide a two-cell filter across a row. Subtract the left value from the right. Equal neighbours give zero. At the outlined boundary the left side is 40. The same boundary repeats down five rows.","ہر قطار میں دو خانوں کا فلٹر چلائیں۔ دائیں قدر سے بائیں قدر نکالیں۔ ایک جیسی قدروں پر صفر ملتا ہے۔ لکیر کے بائیں 40 ہے۔ یہی حد پانچوں قطاروں میں ہے۔"),
   control:t("Right side brightness","دائیں طرف چمک"),max:255,start:200,pixels:Array.from({length:25},(_,i)=>i%5<2?40:n),
   result:n+" − 40 = "+diff,
   why:t("Edge strength here is the absolute difference, ","یہاں کنارے کی شدت فرق کی مطلق قدر ہے، ")+Math.abs(diff)+t(". At 40 the edge disappears. A negative sign means the right side is darker.", "۔ 40 پر کنارہ غائب ہے۔ منفی کا مطلب دائیں طرف زیادہ اندھیرا ہے۔")};
 },
 l81(n,t){
  const nine=t("Nine","نو"),ten=t("Ten","دس");
  return {title:t("Complete a library sentence","لائبریری کا جملہ مکمل کریں"),
   lesson:t("Read eight lines that begin ‘We open at’. Six end with nine and two with ten. Divide each count by eight to estimate what comes next. Here each word is one token. Real tokenizers can split a word.","آٹھ سطروں میں لائبریری کھلنے کا وقت لکھا ہے۔ چھ بار نو اور دو بار دس آیا۔ اگلے لفظ کا اندازہ لگانے کے لیے گنتی کو آٹھ سے تقسیم کریں۔ یہاں ایک لفظ ایک ٹوکن ہے۔ اصل نظام لفظ کو بھی توڑ سکتا ہے۔"),
   control:t("Lines ending in nine","نو والی سطریں"),max:8,start:6,
   bars:[[nine+" %",n*12.5,100],[ten+" %",(8-n)*12.5,100]],
   result:n+" ÷ 8 = "+n*12.5+"%",
   why:t("Changing one line shifts the estimate by 12.5 percentage points. This counts examples. To know when to visit, check the actual notice.","ایک سطر بدلنے سے اندازہ ساڑھے بارہ فیصد پوائنٹ بدلتا ہے۔ یہ صرف گنتی ہے۔ جانے کے لیے اصل اعلان دیکھیں۔")};
 },
 l82(n,t){
  const days=[t("Monday","پیر"),t("Friday","جمعہ"),t("Sunday","اتوار")];
  const notices=[{day:0,time:"09:00"},{day:1,time:"10:30"}];
  const match=notices.find(x=>x.day===n);
  return {title:t("Find evidence before replying","جواب دینے سے پہلے ثبوت"),
   lesson:t("A notice says Monday 09:00 and Friday 10:30. Our miniature search looks for the requested day. The answer can use only a matching row. Try a day that is missing.","اعلان میں پیر 09:00 اور جمعہ 10:30 ہے۔ چھوٹا سا تلاش کا نظام صرف اسی دن کی سطر سے جواب لیتا ہے۔ وہ دن بھی دیکھیں جو درج نہیں۔"),
   control:t("Day in the question","سوال کا دن"),options:days,max:2,start:0,
   result:days[n]+" → "+(match?match.time:t("No matching row","کوئی سطر نہیں ملی")),
   why:match?t("The time comes from the notice. A real retrieval system can find many passages, so check that the chosen one supports the answer.","وقت اعلان سے ملا۔ اصل نظام کئی عبارتیں لا سکتا ہے۔ دیکھیں کہ منتخب عبارت سے جواب ثابت ہوتا ہے۔"):t("Sunday is missing. We cannot infer either closed or open. Ask for a Sunday notice instead of copying Monday.","اتوار درج نہیں۔ کھلا یا بند ہونا معلوم نہیں۔ پیر کا وقت نقل کرنے کی بجائے اتوار کا اعلان لیں۔")};
 },
 l91(n,t){
  const words=[t("Join","شامل ہوں"),t("Visit","تشریف لائیں"),t("Explore","دریافت کریں")];
  const word=n<6?0:n<9?1:2;
  return {title:t("Draw a word for the fair","میلے کے لیے لفظ چنیں"),
   lesson:t("Imagine ten tickets numbered 0 to 9. Six say Join, three say Visit and one says Explore. A generator can sample a likely word instead of always picking the most common. Choose the ticket yourself here.","صفر سے نو تک دس پرچیاں ہیں۔ چھ پر شامل ہوں، تین پر تشریف لائیں اور ایک پر دریافت کریں ہے۔ نظام ہمیشہ عام ترین لفظ لینے کی بجائے امکان کے مطابق چن سکتا ہے۔ یہاں پرچی خود چنیں۔"),
   control:t("Ticket number","پرچی نمبر"),max:9,start:3,
   bars:words.map((x,i)=>[(word===i?"✓ ":"")+x,[6,3,1][i],10]),
   result:n+" → "+words[word],
   why:t("0–5, 6–8 and 9 cover every ticket. The chosen word changes the context for the next one. A convincing draft still needs a verified date.","ہر پرچی کا لفظ طے ہے۔ منتخب لفظ اگلے لفظ کا سیاق بدلتا ہے۔ اچھا مسودہ ہو تب بھی تاریخ کی تصدیق کریں۔")};
 },
 l92(n,t){
  const parts=[t("Write a fair invitation.","میلے کی دعوت لکھیں۔"),t("For Grade 7.","ساتویں جماعت کے لیے۔"),t("Use at most 20 words.","زیادہ سے زیادہ بیس الفاظ۔"),t("Use only Friday and Hall A from the brief.","تفصیل میں سے صرف جمعہ اور ہال اے استعمال کریں۔")];
  return {title:t("Build a checkable prompt","واضح ہدایت بنائیں"),
   lesson:t("A prompt tells a generator what to make. Begin with the task. Add the reader, a length limit and the facts it may use. Each addition gives you one more thing to check in the draft.","ہدایت بتاتی ہے کہ کیا بنانا ہے۔ پہلے کام بتائیں۔ پھر قاری، الفاظ کی حد اور درست معلومات شامل کریں۔ ہر اضافے سے مسودے کی ایک اور بات جانچ سکتے ہیں۔"),
   control:t("Extra instructions","مزید ہدایات"),max:3,start:0,result:parts.slice(0,n+1).join(" "),
   why:[t("The format is clear. The reader is unknown.","شکل واضح ہے مگر قاری معلوم نہیں۔"),t("Now check whether the words suit a seventh grader.","اب دیکھیں کہ الفاظ ساتویں جماعت کے مطابق ہیں۔"),t("Count the words. A short draft can still invent a venue.","الفاظ گنیں۔ مختصر مسودے میں بھی غلط جگہ ہو سکتی ہے۔"),t("Compare the day and hall with the brief. This builder assembles instructions. It does not generate or verify the invitation.","دن اور ہال اصل تفصیل سے ملائیں۔ یہاں صرف ہدایت بنتی ہے۔ دعوت بنتی یا جانچی نہیں جاتی۔")][n]};
 },
 l93(n,t){
  const fri=t("Friday","جمعہ"),sun=t("Sunday","اتوار");
  const text=n>=2?fri:sun,image=n%2?fri:sun;
  const count=Number(text===fri)+Number(image===fri);
  return {title:t("Check a poster against its brief","پوسٹر کو اصل اعلان سے ملائیں"),
   lesson:t("The signed notice says Friday. The caption and poster image both say Sunday. They agree with each other but both conflict with the notice. Select which parts to correct.","اصل اعلان میں جمعہ ہے۔ عبارت اور تصویر دونوں میں اتوار ہے۔ دونوں آپس میں ملتے ہیں مگر اعلان سے مختلف ہیں۔ درست کرنے والا حصہ چنیں۔"),
   control:t("Corrected parts","درست کیے گئے حصے"),options:[t("Neither","کوئی نہیں"),t("Image","تصویر"),t("Caption","عبارت"),t("Both","دونوں")],max:3,start:0,
   result:t("Caption · ","عبارت · ")+text+"\n"+t("Image · ","تصویر · ")+image,
   why:count+"/2 · "+(count===2?t("Both match the verified day. Check the venue next.","دونوں کا دن درست ہے۔ اب جگہ دیکھیں۔"):t("Check each part against the original separately before sharing.","بھیجنے سے پہلے ہر حصہ الگ اصل اعلان سے ملائیں۔"))};
 },
 l101(n,t){
  const overall=(18+n)*100/30;
  return {title:t("Look inside an average","اوسط کے اندر دیکھیں"),
   lesson:t("In sunlight 18 of 20 leaves were recognised. In shade 5 of 10 were recognised. The combined score counts all thirty leaves. Change only the shaded results.","دھوپ میں بیس میں سے اٹھارہ اور سائے میں دس میں سے پانچ پتے پہچانے گئے۔ مجموعی نمبر تیس پتوں پر نکلتا ہے۔ صرف سائے کے درست جواب بدلیں۔"),
   control:t("Correct in shade out of 10","سائے میں دس میں سے درست"),max:10,start:5,
   bars:[[t("Sun %","دھوپ ٪"),90,100],[t("Shade %","سایہ ٪"),10*n,100],[t("Overall %","مجموعی ٪"),+overall.toFixed(1),100]],
   result:"(18 + "+n+") ÷ 30 = "+overall.toFixed(1)+"%",
   why:t("Gap in percentage points · ","فیصد پوائنٹ کا فرق · ")+Math.abs(90-n*10)+t(". Sun has twice as many examples, so it weighs twice as much. Check more samples before explaining a gap.","۔ دھوپ کی مثالیں دوگنی ہیں اس لیے اثر بھی دوگنا ہے۔ وجہ بتانے سے پہلے مزید نمونے دیکھیں۔")};
 },
 l102(n,t){
  const fields=[t("Science fair · Hall A","سائنس میلہ · ہال اے"),t("[student name]","[طالب علم کا نام]"),t("[private phone]","[ذاتی فون]"),t("[home address]","[گھر کا پتہ]")];
  return {title:t("Prepare a public prompt","عوامی ہدایت تیار کریں"),
   lesson:t("A fair poster needs the event and public hall. A copied worksheet also contains private details. Remove those before sending anything. Here the brackets stand for pretend details and nothing is sent.","پوسٹر کو تقریب اور ہال کا نام چاہیے۔ نقل شدہ ورق میں ذاتی تفصیل بھی ہے۔ بھیجنے سے پہلے نکال دیں۔ یہاں قوسین میں فرضی خانے ہیں اور کچھ بھی نہیں بھیجا جاتا۔"),
   control:t("Private fields removed","ہٹائے گئے ذاتی خانے"),max:3,start:0,
   result:fields.slice(0,4-n).join(" · "),
   why:n===3?t("The useful event details remain. Confirm the public venue with the organiser.","ضروری معلومات باقی ہیں۔ منتظم سے جگہ کی تصدیق کریں۔"):t("Private fields still present · ","باقی ذاتی خانے · ")+(3-n)+t(". Removing a phone number alone can still leave a name.","۔ صرف فون ہٹانے سے نام باقی رہ سکتا ہے۔")};
 },
 l103(n,t){
  const origins=["A","A","A","B"];
  const distinct=new Set(origins.slice(0,n+1)).size;
  return {title:t("Trace a closure message","چھٹی کی خبر کا سراغ"),
   lesson:t("Three classmates send the same screenshot saying school is closed. All three copies lead back to last year’s post A. Open the school’s separately published notice B for today.","تین دوست اسکول بند ہونے کی ایک ہی تصویر بھیجتے ہیں۔ تینوں پچھلے سال کی پوسٹ A کی نقول ہیں۔ آج کے لیے اسکول کا الگ اصل اعلان B کھولیں۔"),
   control:t("Evidence opened","دیکھے گئے ثبوت"),options:[t("Original","اصل"),t("+ Copy 1","+ نقل 1"),t("+ Copy 2","+ نقل 2"),t("+ School notice","+ اسکول کا اعلان")],max:3,start:0,
   result:origins.slice(0,n+1).join(" · ")+" → "+distinct+t(" distinct source(s)"," الگ ماخذ"),
   why:n===3?t("B says school is open today. Check the official address and date. A describes a different year, so it cannot settle today’s question.","آج کے اعلان B میں اسکول کھلا ہے۔ اصل ویب پتہ اور تاریخ دیکھیں۔ A دوسرے سال کا ہے اس لیے آج کا جواب نہیں دیتا۔"):t("More forwards add no independent evidence. Check a current source outside the message.","مزید نقول الگ ثبوت نہیں۔ پیغام سے باہر موجودہ اصل اطلاع دیکھیں۔")};
 }
};
