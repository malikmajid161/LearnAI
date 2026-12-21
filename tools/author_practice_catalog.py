"""Register each authored activity only after calculation and mounted UI checks pass."""
import argparse
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "app/src/features/chapter-practice/activities.json"
def C(en, ur): return {"en": en, "ur": ur}
def A(id, chapter, lesson, model, title, goal, input, metric, why, bounds):
    return dict(id=id, chapter=chapter, lesson=lesson, model=model,
                **{key:C(*value) for key,value in dict(title=title,goal=goal,input=input,metric=metric,why=why).items()},
                **dict(zip(("min","max","step","initial","suggested"), bounds)))

ACTIVITIES = [
 A("traffic-demand",1,"1.2","traffic",("One road, two timers","ایک سڑک، دو ٹائمر"),
   ("Add cars to one road. Compare a fixed timer with a camera-based timer.","ایک سڑک پر گاڑیاں بڑھائیں۔ مقررہ ٹائمر اور کیمرے کے اندازے والا وقت ملائیں۔"),
   ("Cars in the camera picture","کیمرے کی تصویر میں گاڑیاں"),("Camera-based green time (seconds)","کیمرے کے اندازے سے سبز وقت (سیکنڈ)"),
   ("The picture model estimates quiet or busy. Software chooses a green time from that guess; the fixed timer stays at 12 seconds.","تصویری ماڈل کم یا زیادہ ٹریفک کا اندازہ لگاتا ہے۔ سافٹ ویئر اس سے سبز وقت چنتا ہے؛ مقررہ ٹائمر ۱۲ سیکنڈ رہتا ہے۔"),(1,6,1,1,5)),
 A("traffic-labels",1,"1.2","traffic-labels",("Same road, wrong teaching labels","وہی سڑک، سکھانے کے غلط لیبل"),
   ("Keep the busy picture unchanged. Reverse the quiet/busy labels and test the same picture.","زیادہ ٹریفک کی تصویر وہی رکھیں۔ کم اور زیادہ کے لیبل الٹ کر وہی تصویر جانچیں۔"),
   ("Labels used to teach the picture model","تصویری ماڈل کو سکھانے والے لیبل"),("Chosen green time (seconds)","چنا گیا سبز وقت (سیکنڈ)"),
   ("The model learns from the labels it receives. Wrong labels can change its guess even though the road did not change.","ماڈل دیے گئے لیبل سے سیکھتا ہے۔ غلط لیبل سے اندازہ بدل سکتا ہے، چاہے سڑک وہی ہو۔"),(0,1,1,0,1)),
 A("sport-interest",1,"1.3","sport-share",("What do extra sports views change?","کھیلوں کے مزید ویوز سے کیا بدلتا ہے؟"),
   ("Start with one sports view and one art view. Add sports views and inspect the sports share.","پہلے کھیل اور آرٹ کا ایک ایک ویو ہے۔ کھیل کے ویوز بڑھا کر اس کا حصہ دیکھیں۔"),
   ("Extra sports views","کھیلوں کے مزید ویوز"),("Sports share in the history (%)","پچھلی پسند میں کھیلوں کا حصہ (٪)"),
   ("The recommender counts topics in the history. A larger share raises that topic's rank; it does not prove what a person will like.","تجویزی ماڈل پچھلی پسند کے موضوع گنتا ہے۔ زیادہ حصہ موضوع کی ترتیب بڑھاتا ہے؛ یہ انسان کی پسند کا ثبوت نہیں۔"),(0,4,1,0,3)),
 A("competing-interests",1,"1.3","art-share",("Can a new interest change the suggestion?","کیا نئی دلچسپی تجویز بدل سکتی ہے؟"),
   ("The history has two sports views and one science view. Add art views and watch the top topic.","پچھلی پسند میں کھیل کے دو اور سائنس کا ایک ویو ہے۔ آرٹ کے ویوز بڑھا کر پہلا موضوع دیکھیں۔"),
   ("New art views","آرٹ کے نئے ویوز"),("Art share in the history (%)","پچھلی پسند میں آرٹ کا حصہ (٪)"),
   ("The top topic follows the counted evidence. Equal top shares remain tied; the model does not invent a winner.","پہلا موضوع گنی ہوئی معلومات پر ہے۔ برابر حصے برابر رہتے ہیں؛ ماڈل اپنی طرف سے فاتح نہیں بناتا۔"),(0,4,1,0,3)),
 A("empty-history",1,"1.3","cold-start",("What if the phone has no history?","اگر فون کے پاس پچھلی پسند نہ ہو؟"),
   ("Begin with no views. Add a few science views and see whether there is evidence for a suggestion.","بغیر ویوز کے شروع کریں۔ سائنس کے کچھ ویوز شامل کر کے تجویز کی معلومات دیکھیں۔"),
   ("Science views available","دستیاب سائنس ویوز"),("Usable history records","قابل استعمال پچھلے ریکارڈ"),
   ("No history means no evidence for this small recommender. Adding views gives evidence, but a person still decides whether a suggestion is useful.","بغیر پچھلی پسند اس چھوٹے ماڈل کے پاس معلومات نہیں۔ ویوز سے معلومات ملتی ہیں، مگر تجویز کی افادیت انسان طے کرتا ہے۔"),(0,4,1,0,2)),
 A("visitor-average",2,"2.0","average",("A new count changes the estimate","نئی گنتی اندازہ بدلتی ہے"),
   ("Two rounds have 4 and 8 visitors. Change the third count, then calculate the average used as an estimate.","دو راؤنڈ میں ۴ اور ۸ آنے والے ہیں۔ تیسری گنتی بدل کر اندازے کے لیے اوسط نکالیں۔"),
   ("Third-round visitors","تیسرے راؤنڈ کے آنے والے"),("Average visitors per round","ہر راؤنڈ کے اوسط آنے والے"),
   ("The estimate is the sum of all three recorded counts divided by three. It is an estimate, not an observation of the next round.","اندازہ تینوں گنتیوں کا مجموعہ تقسیم تین ہے۔ یہ اندازہ ہے، اگلے راؤنڈ کا مشاہدہ نہیں۔"),(0,16,1,12,4)),
 A("image-pixels",2,"2.1","pixels",("Build a tiny image","چھوٹی تصویر بنائیں"),
   ("A square picture is made of pixels. Change its side length and count the small squares.","مربع تصویر پکسل سے بنتی ہے۔ ایک طرف کی لمبائی بدل کر چھوٹے خانے گنیں۔"),
   ("Pixels along one side","ایک طرف پکسل کی تعداد"),("Total pixels in the image","تصویر میں کل پکسل"),
   ("A square with n pixels on each side has n times n pixels. An image is one type of recorded information.","ہر طرف ن پکسل والے مربع میں ن ضرب ن پکسل ہوتے ہیں۔ تصویر درج معلومات کی ایک قسم ہے۔"),(2,8,1,2,4)),
 A("recycling-label",2,"2.2","recycling",("One wrong answer in the dataset","ڈیٹا میں ایک غلط جواب"),
   ("Keep widths and heights unchanged. Give one bottle example the wrong label, then check two new containers.","چوڑائی اور اونچائی وہی رکھیں۔ بوتل کی ایک مثال کو غلط لیبل دے کر دو نئی چیزیں جانچیں۔"),
   ("Label on one teaching example","سکھانے کی ایک مثال کا لیبل"),("Correct checks out of 2","۲ میں درست جواب"),
   ("Features describe an example; a label is its teaching answer. A wrong nearby label can change the prediction.","خصوصیات مثال بیان کرتی ہیں؛ لیبل سکھانے والا جواب ہے۔ قریب کی مثال کا غلط لیبل اندازہ بدل سکتا ہے۔"),(0,1,1,0,1)),
 A("repair-missing",2,"2.3","missing",("Restore one missing measurement","ایک خالی پیمائش مکمل کریں"),
   ("One garden record has no width. Restore the recorded width and count usable records again.","باغ کے ایک ریکارڈ کی چوڑائی خالی ہے۔ اصل چوڑائی واپس لکھ کر مکمل ریکارڈ گنیں۔"),
   ("Status of the missing width","خالی چوڑائی کی حالت"),("Usable garden records","باغ کے مکمل ریکارڈ"),
   ("A missing value is not zero. The record becomes usable when its genuine measurement is restored.","خالی قدر صفر نہیں۔ اصل پیمائش واپس آنے سے ریکارڈ قابل استعمال ہوتا ہے۔"),(0,1,1,0,1)),
 A("garden-coverage",2,"2.3","coverage",("Remember the shaded garden","سایہ دار باغ کو بھی دیکھیں"),
   ("The model starts with sunny leaves only. Add shaded-leaf examples and keep the four test leaves unchanged.","ماڈل کے پاس پہلے صرف دھوپ والے پتے ہیں۔ سائے کی مثالیں بڑھائیں؛ چار ٹیسٹ پتے وہی رہیں گے۔"),
   ("Shaded-leaf teaching records","سائے والے پتوں کی تربیتی مثالیں"),("Correct shaded-leaf checks out of 2","سائے کے ۲ پتوں میں درست جواب"),
   ("Adding the missing group gives the nearest-example model relevant evidence. Check both groups rather than trusting one combined score.","چھوٹا ہوا گروہ شامل کرنے سے متعلقہ معلومات ملتی ہیں۔ صرف مجموعی نمبر کے بجائے دونوں گروہ جانچیں۔"),(0,4,1,0,4)),
 A("training-updates",3,"3.1","training",("Teach the ball sorter a little longer","گیندوں کے ماڈل کو کچھ اور سکھائیں"),
   ("Use the same 24 labelled balls. Change only the number of learning updates and check its answers.","وہی ۲۴ لیبل والی گیندیں استعمال کریں۔ صرف سکھانے کے مراحل بدل کر جواب جانچیں۔"),
   ("Learning updates","سکھانے کے مراحل"),("Matches to checked labels out of 24","جانچے لیبل سے ملتے جواب، کل ۲۴"),
   ("The perceptron updates its rule when an example is misclassified. Matching teaching labels does not by itself prove performance on new examples.","پرسیپٹرون غلط مثال پر اپنا طریقہ بدلتا ہے۔ سکھانے کے لیبل سے ملنا اکیلا نئی مثالوں پر کامیابی کا ثبوت نہیں۔"),(0,160,10,0,80)),
 A("wrong-teaching",3,"3.1","wrong-labels",("What do wrong teaching answers do?","سکھانے کے غلط جواب کیا کرتے ہیں؟"),
   ("Keep all ball measurements and 80 learning updates. Reverse a few teaching labels, then compare with the checked answers.","گیندوں کی پیمائش اور سکھانے کے ۸۰ مراحل وہی رکھیں۔ کچھ لیبل الٹ کر اصل جانچے جواب سے ملائیں۔"),
   ("Teaching labels reversed","الٹے کیے گئے تربیتی لیبل"),("Matches to checked labels out of 24","جانچے لیبل سے ملتے جواب، کل ۲۴"),
   ("The learner follows the teaching answers it receives. Incorrect labels can produce a worse rule even with the same measurements.","سیکھنے والا دیے گئے جوابوں پر چلتا ہے۔ پیمائش وہی ہو تب بھی غلط لیبل طریقہ خراب کر سکتے ہیں۔"),(0,8,1,0,6)),
 A("reserved-test",3,"3.2","split",("Keep some balls for testing","کچھ گیندیں جانچ کے لیے رکھیں"),
   ("Split 24 balls into teaching and test trays. Increase the training share and inspect what remains for testing.","۲۴ گیندیں تربیتی اور ٹیسٹ حصے میں بانٹیں۔ تربیتی حصہ بڑھا کر دیکھیں ٹیسٹ کے لیے کتنی بچیں۔"),
   ("Training share (%)","تربیتی حصہ (٪)"),("Records reserved for testing","ٹیسٹ کے لیے الگ ریکارڈ"),
   ("The two trays contain different records and always total 24. More training records leave fewer held-out test records.","دونوں حصوں کے ریکارڈ الگ ہیں اور کل ۲۴ رہتے ہیں۔ زیادہ تربیتی مثالوں سے الگ ٹیسٹ مثالیں کم رہتی ہیں۔"),(20,80,10,50,70)),
 A("book-groups",3,"3.3","groups",("Ask for a different number of groups","گروہوں کی دوسری تعداد آزمائیں"),
   ("Use the same 24 book measurements. Change the number of groups and count books in each group.","کتابوں کی وہی ۲۴ پیمائش رکھیں۔ گروہوں کی تعداد بدل کر ہر گروہ کی کتابیں گنیں۔"),
   ("Requested groups","مطلوبہ گروہ"),("Groups produced","بننے والے گروہ"),
   ("Clustering organises by similarity without supplied subject labels. People inspect and name the resulting groups.","گروہ بندی دیے گئے موضوعاتی لیبل کے بغیر مماثلت دیکھتی ہے۔ انسان گروہ دیکھ کر ان کا مطلب اور نام طے کرتے ہیں۔"),(2,5,1,3,4)),
 A("settle-groups",3,"3.3","iterations",("Let group centres settle","گروہوں کے مرکز بہتر کریں"),
   ("Keep three groups and the same books. Repeat assign-and-average steps and measure how spread out the groups are.","تین گروہ اور کتابیں وہی رکھیں۔ بانٹنے اور اوسط کے مراحل دہرا کر گروہوں کا پھیلاؤ ناپیں۔"),
   ("Grouping iterations","گروہ بندی کے مراحل"),("Total squared distance to group centres","گروہی مرکزوں تک مربع فاصلوں کا مجموعہ"),
   ("Each iteration assigns books to nearby centres and averages their positions. A smaller within-group distance means tighter groups, not automatically meaningful subject names.","ہر مرحلہ کتابیں قریبی مرکز سے ملاتا اور اوسط نکالتا ہے۔ کم فاصلہ قریب گروہ دکھاتا ہے، خود بخود درست موضوعاتی نام نہیں۔"),(0,10,1,0,5)),
 A("test-more-fruit",4,"4.1","test-size",("Check more fruit before judging accuracy","درستگی سے پہلے زیادہ پھل جانچیں"),
   ("Keep the same model and decision threshold. Increase the number of checked test fruit and compare accuracy.","ماڈل اور فیصلے کی حد وہی رکھیں۔ جانچے گئے ٹیسٹ پھل بڑھا کر درستگی ملائیں۔"),
   ("Test fruit included","شامل ٹیسٹ پھل"),("Accuracy on the selected test fruit (%)","چنے گئے ٹیسٹ پھل پر درستگی (٪)"),
   ("Accuracy is correct predictions divided by tested cases. Changing the test sample can change the percentage without retraining the model.","درستگی درست اندازے تقسیم جانچی مثالیں ہے۔ ٹیسٹ کی مثالیں بدلنے سے ماڈل دوبارہ سکھائے بغیر فیصد بدل سکتا ہے۔"),(4,24,4,4,24)),
 A("test-representation",4,"4.1","balanced",("Does the test include damaged fruit?","کیا ٹیسٹ میں خراب پھل بھی ہیں؟"),
   ("Compare a test selection with fewer damaged cases against all 24 cases. Keep the model unchanged.","کم خراب پھل والے انتخاب اور تمام ۲۴ مثالوں کا ٹیسٹ ملائیں۔ ماڈل وہی رہے گا۔"),
   ("Test selection","ٹیسٹ کا انتخاب"),("Accuracy on the selected test (%)","چنے گئے ٹیسٹ پر درستگی (٪)"),
   ("A headline accuracy depends on which cases are tested. Compare the error counts as well as the percentage.","مجموعی درستگی اس پر ہے کہ کون سی مثالیں جانچی گئیں۔ فیصد کے ساتھ غلطیوں کی تعداد بھی ملائیں۔"),(0,1,1,0,1)),
 A("false-alarms",4,"4.2","false-alarms",("How many sound fruit are flagged?","کتنے ٹھیک پھل غلط پکڑے گئے؟"),
   ("Lower the damage threshold. Count sound fruit that the model flags as damaged.","خرابی کی حد کم کریں۔ ٹھیک پھل گنیں جنہیں ماڈل خراب کہتا ہے۔"),
   ("Damage decision threshold","خرابی کہنے کی حد"),("False positives: sound fruit flagged","غلط مثبت: ٹھیک پھل کو خراب کہنا"),
   ("A lower threshold flags more cases. Some additional flags may be false alarms on sound fruit.","کم حد پر زیادہ چیزیں پکڑی جاتی ہیں۔ ان میں کچھ ٹھیک پھل پر غلط خطرے ہو سکتے ہیں۔"),(.2,1,.2,.6,.2)),
 A("missed-damage",4,"4.2","misses",("How many damaged fruit are missed?","کتنے خراب پھل رہ گئے؟"),
   ("Raise the damage threshold. Count damaged fruit that the model lets through.","خرابی کی حد بڑھائیں۔ خراب پھل گنیں جنہیں ماڈل جانے دیتا ہے۔"),
   ("Damage decision threshold","خرابی کہنے کی حد"),("False negatives: damaged fruit missed","غلط منفی: خراب پھل نہ پکڑنا"),
   ("A higher threshold requires stronger evidence before flagging a case. This can miss some genuinely damaged fruit.","زیادہ حد پر پکڑنے کے لیے زیادہ ثبوت چاہیے۔ اس سے کچھ اصل خراب پھل رہ سکتے ہیں۔"),(.2,1,.2,.6,1)),
 A("watering-fit",4,"4.3","fit",("Check a watering rule on fresh records","پانی دینے کا طریقہ نئی مثالوں پر جانچیں"),
   ("Change how many nearby teaching readings are averaged. Compare training and validation error.","قریب کی کتنی تربیتی پیمائشوں کی اوسط لینی ہے، یہ بدلیں۔ تربیتی اور توثیق کی غلطی ملائیں۔"),
   ("Neighbours used for each estimate","ہر اندازے میں قریبی مثالیں"),("Validation mean squared error","توثیق کی اوسط مربع غلطی"),
   ("A rule that copies teaching detail can have low training error but worse validation error. Choose using validation; the separate final test stays untouched.","تربیتی تفصیل کی نقل سے تربیتی غلطی کم مگر توثیق کی غلطی زیادہ ہو سکتی ہے۔ توثیق سے چنیں؛ الگ آخری ٹیسٹ نہ چھیڑیں۔"),(1,17,2,1,3)),
]

def write(values): DEST.write_text(json.dumps(values,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seed",action="store_true",help="Write the already verified first activity")
    args=parser.parse_args()
    if args.seed:
        if DEST.exists(): raise SystemExit("Refusing to overwrite an existing catalogue")
        write(ACTIVITIES[:1]);return
    current=json.loads(DEST.read_text(encoding="utf-8"))
    while len(current)<len(ACTIVITIES):
        candidate=ACTIVITIES[len(current)];proposed=[*current,candidate];write(proposed)
        for command in (["node","tools/check-chapter-practice.mjs"],["node","tools/check-practice-ui.mjs"]):
            result=subprocess.run(command,cwd=ROOT,capture_output=True,text=True,encoding="utf-8")
            if result.returncode:
                write(current);print(result.stdout+result.stderr,flush=True);raise SystemExit("Activity not registered: "+candidate["id"])
        current=proposed
        print(f"VERIFIED {len(current)}/20 {candidate['id']}: real inputs, prediction/observation, retry and scoped completion.",flush=True)
    print("COMPLETE: five extra activities in each available chapter.",flush=True)

if __name__=="__main__":main()
