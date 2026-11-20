import type { WeightUpdate } from "../engine/types";
export const romanDialogue: Record<string, string> = {
  welcome:
    "Bacho, aaj 10 aam ki misaalon se computer ko seekhna sikhayenge. Pehle board dekho, phir khud rang, size aur labels badal kar azmao.",
  "scene05.ali":
    "Har aam ka rang, size aur teacher ka diya hua label hai. Ab in aam ko board par unke numbers wali jagah rakhenge.",
  "scene05.narrator":
    "Zyada peela aam daayein jata hai; bara aam oopar. Hara halqa Good label aur surkh halqa Bad label dikhata hai. Yeh labels teacher ne diye hain, model ne nahin.",
  "scene06.intro":
    "Ab har aam par model ka andaza aur teacher ka jawab milayenge. Ghalat andazay par weights badlenge; line unhi naye weights se dobara banegi.",
  "scene06.robo":
    "Ab model training ki saari misaalon ko alag kar raha hai. Lekin yeh kaafi nahin: ab aik naya aam test karna hai.",
  "scene06.limit":
    "Training ki limit aa gayi, lekin kuch ghaltiyan baqi hain. Ho sakta hai aik seedhi line is data ko poori tarah alag na kar sake.",
  "scene06.next":
    "Ab tumhari bari! Test mein rang aur size badlo. Weights mein bias badlo. Examples mein label badal kar dobara sikhao, aur asal result ka muqabla karo.",
};
export const romanLesson = [
  {
    id: "intro",
    title: "1. Hum kya seekh rahe hain?",
    text: "Bacho, aaj hum computer ko misaalon se seekhna sikhayenge. Hum aam ko Good aur Bad ke do groups mein baant rahe hain. Yeh sirf taleemi misaal hai; asli aam ki quality sirf rang aur size se maloom nahin hoti.",
  },
  {
    id: "features",
    title: "2. Aam board par kahan aata hai?",
    text: "Har aam ke do numbers hain: rang aur size. Rang ka number bara ho to aam daayein jata hai. Size ka number bara ho to aam oopar jata hai. Hara halqa batata hai ke teacher ne Good label diya; surkh halqa Bad label dikhata hai.",
  },
  {
    id: "score",
    title: "3. Computer andaza kaise lagata hai?",
    text: "Computer rang ko pehle weight se, size ko doosre weight se multiply karta hai, phir bias jama karta hai. Is jawab ko score kehte hain. Score zero ya zyada ho to andaza Good hota hai. Score zero se kam ho to andaza Bad hota hai. Yeh imkaan ya yaqeen ka percentage nahin hai.",
  },
  {
    id: "line",
    title: "4. Line kis tarah chuni jati hai?",
    text: "Line un tamam jaghon ka border hai jahan score bilkul zero hota hai. Hum line ka sahi jawab pehle se nahin dete. Shuru mein weights ghalat ho sakte hain, is liye line bhi ghalat jagah hoti hai. Weights badalte hain to formula se line ki nayi jagah nikalti hai.",
  },
  {
    id: "error",
    title: "5. Ghalti par kya badalta hai?",
    text: "Har misaal par pehle computer ka andaza aata hai, phir teacher ke sahi label se muqabla hota hai. Good ko 1 aur Bad ko 0 samjho. Error barabar hai sahi label minus andaza. Error zero ho to weights nahin badalte. Error 1 ya minus 1 ho to rang aur size ke mutabiq dono weights aur bias update hote hain. Is se line hil sakti hai.",
  },
  {
    id: "epochs",
    title: "6. Epoch aur mistakes kya hain?",
    text: "Jab computer saari misaalon ko aik martaba dekh le, usay aik epoch kehte hain. Mistakes meter poore training data par maujooda ghaltiyan ginta hai. Aik update se zaroori nahin ke har misaal behtar ho. Hum phir poora chakkar lagate hain. Agar seedhi line se data alag na ho sake to limit par ruk kar wajah samjhate hain.",
  },
  {
    id: "test",
    title: "7. Ab tumhara experiment",
    text: "Ab Test tab kholo. Naye aam ka rang ya size badlo. Asli model naya score aur andaza foran bhejega. Weights tab mein bias badal kar line dekho. Examples tab mein aik label badlo, phir dobara sikhao. Test ki sirf tasveer ghumane se is model ke rang aur size ke numbers nahin badalte. Tasveer se doosri cheez pehchanne ke liye alag image classifier chahiye.",
  },
];
export function explainRomanStep(step: WeightUpdate) {
  const label = (n: number) => (n === 1 ? "Good" : "Bad");
  const target = step.target ?? step.prediction + step.error;
  const intro = `${step.sampleId}: computer ne ${label(step.prediction)} kaha; teacher ka jawab ${label(target)} tha. Error ${target} − ${step.prediction} = ${step.error}.`;
  const delta = step.before
    ? {
        w1: step.w1 - step.before.w1,
        w2: step.w2 - step.before.w2,
        b: step.b - step.before.b,
      }
    : null;
  const detail =
    step.error === 0
      ? "Andaza sahi tha, is liye weights aur bias nahin badle. Line bhi isi training step ki wajah se nahin badli."
      : `Andaza ghalat tha.${delta ? ` Rang ke weight mein ${delta.w1.toFixed(3)}, size ke weight mein ${delta.w2.toFixed(3)}, aur bias mein ${delta.b.toFixed(3)} ka farq aya.` : " Weights aur bias update hue."} Ab line naye weights se dobara nikli.`;
  return {
    intro,
    detail,
    delta,
    target,
    text: `${intro} ${detail} Ab poore data par ${step.mistakes} mistakes hain.`,
    short: `${step.sampleId}: andaza ${label(step.prediction)}, sahi ${label(target)}. Error=${step.error}. ${step.error === 0 ? "Weights nahin badle." : `w1 ${step.before?.w1.toFixed(3)}→${step.w1.toFixed(3)}, w2 ${step.before?.w2.toFixed(3)}→${step.w2.toFixed(3)}, bias ${step.before?.b.toFixed(3)}→${step.b.toFixed(3)}.`}`,
  };
}
