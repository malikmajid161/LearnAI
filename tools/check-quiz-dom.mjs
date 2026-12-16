import assert from "node:assert/strict";
import { createServer } from "vite";
import { JSDOM } from "jsdom";
const dom = new JSDOM('<div id="test"></div>', { url: "http://localhost/#/lesson/1.1/quiz" });
for (const key of ["window", "document", "Element", "HTMLElement", "Event", "MouseEvent", "CustomEvent", "localStorage", "sessionStorage"]) globalThis[key] = dom.window[key];
Object.defineProperty(globalThis, "navigator", {value:dom.window.navigator,configurable:true});
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
document.hasFocus = () => true;
Object.defineProperty(document,"visibilityState",{value:"visible",configurable:true});
const React = await import("react");
const { createRoot } = await import("react-dom/client");
const server = await createServer({root:new URL('../app',import.meta.url).pathname.replace(/^\/(\w:)/,'$1'),configFile:false,server:{middlewareMode:true}});
let root;
try {
  const {MixedLessonQuiz}=await server.ssrLoadModule('/src/features/assessment/MixedLessonQuiz.tsx');
  const {useQuizFocus}=await server.ssrLoadModule('/src/features/assessment/useQuizFocus.tsx');
  let submits=0, latest;
  function Harness(){latest=useQuizFocus(true,'mounted-focus',()=>submits++);return React.createElement('a',{href:'#/home'},'Leave');}
  root=createRoot(document.getElementById('test'));
  await React.act(async()=>root.render(React.createElement(Harness)));
  await React.act(async()=>{window.dispatchEvent(new Event('blur'));window.dispatchEvent(new Event('blur'));});
  assert.equal(latest.warnings,1); assert.equal(submits,0);
  await React.act(async()=>window.dispatchEvent(new Event('focus')));
  await React.act(async()=>document.querySelector('a').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})));
  assert.equal(latest.warnings,2);
  await React.act(async()=>window.dispatchEvent(new Event('blur')));
  assert.equal(latest.warnings,3);assert.equal(submits,1);
  await React.act(async()=>window.dispatchEvent(new Event('blur')));
  assert.equal(submits,1);
  await React.act(async()=>root.unmount());
  const lessons=['1.1','1.2','1.3','2.0','2.1','2.2','2.3','3.1','3.2','3.3','4.1','4.2','4.3'];
  sessionStorage.setItem('learnai.mixed-quiz.v1.'+JSON.stringify(['preview','guest','guest','1.1']),JSON.stringify({started:true,submitted:true,answers:{legacy:['old-answer']}}));
  for(const lesson of lessons){
    root=createRoot(document.getElementById('test'));
    await React.act(async()=>root.render(React.createElement(MixedLessonQuiz,{lesson})));
    assert.ok(document.body.textContent.includes('Arrange steps'),lesson);
    const start=[...document.querySelectorAll('button')].find(b=>b.textContent==='Start quiz');
    await React.act(async()=>start.click());
    assert.ok(!document.body.textContent.includes('Your result'),lesson);
    for(let i=0;i<3;i++){
      await React.act(async()=>window.dispatchEvent(new Event('blur')));
      await React.act(async()=>window.dispatchEvent(new Event('focus')));
    }
    assert.match(document.querySelector('h1').textContent,/Your result: 0 \/ /,lesson);
    assert.ok(document.body.textContent.includes('third tab/window warning'),lesson);
    await React.act(async()=>root.unmount());
    root=createRoot(document.getElementById('test'));
    await React.act(async()=>root.render(React.createElement(MixedLessonQuiz,{lesson})));
    assert.ok(document.body.textContent.includes('third tab/window warning'),lesson+' restored reason');
    await React.act(async()=>root.unmount());
  }
  console.log('PASS: mounted focus deduplication, blocked navigation, exactly one third-warning callback; all 13 lesson quizzes start, automatically grade empty answers as zero, and restore submitted results.');
  const {StoryPlayer}=await server.ssrLoadModule('/src/features/narrated-learning/StoryPlayer.tsx');
  dom.window.HTMLMediaElement.prototype.pause=function(){};
  dom.window.HTMLMediaElement.prototype.play=function(){return Promise.resolve();};
  dom.window.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
  dom.window.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
  root=createRoot(document.getElementById('test'));
  const scenes=[{id:'a',speaker:'sana',chapter:0,visual:'card',text:{en:'A recorded example.',ur:'درج مثال۔'}}];
  await React.act(async()=>root.render(React.createElement(StoryPlayer,{scenes,chapters:[{en:'One',ur:'ایک'}],clips:[{id:'a',language:'en',path:'a.mp3',start:0,end:5}],urls:{'a.mp3':'/a.mp3'},renderBoard:()=>React.createElement('p',null,'Readable diagram'),onComplete:()=>true})));
  const zoom=document.querySelector('[aria-label="Enlarge lesson diagram"]');
  await React.act(async()=>zoom.click());
  assert.ok(document.querySelector('dialog[open]'));
  assert.equal(document.querySelector('.story-screen').dataset.playing,'false');
  await React.act(async()=>document.querySelector('dialog').dispatchEvent(new Event('cancel',{bubbles:false,cancelable:true})));
  assert.equal(document.querySelector('dialog'),null);
  assert.equal(document.activeElement,zoom);
  await React.act(async()=>root.unmount());
  console.log('PASS: diagram enlargement pauses the lesson, opens a modal, and Escape/cancel closes it and restores keyboard focus.');
  const {LessonOneActivity}=await server.ssrLoadModule('/../chapters/ch01_what_is_ai/activity/LessonOneActivity.tsx');
  root=createRoot(document.getElementById('test'));
  await React.act(async()=>root.render(React.createElement(LessonOneActivity)));
  assert.equal(document.querySelector('.object-lab'),null);
  assert.equal(document.querySelector('.lesson-one-school-gate'),null);
  assert.equal(document.querySelectorAll('.meaning-option,.meaning-slot').length,0,'no two-click card placement');
  assert.equal(document.querySelectorAll('.easy-ai-answer').length,2,'only two simple answers at a time');
  const answer=text=>[...document.querySelectorAll('.easy-ai-answer')].find(item=>item.textContent.includes(text));
  const action=text=>[...document.querySelectorAll('button')].find(item=>item.textContent.trim().replace(/\s*→$/, '')===text);
  await React.act(async()=>answer('A person living').click());
  assert.ok(document.body.textContent.includes('Try once more'));
  assert.equal(action('Next step'),undefined,'wrong answers cannot advance');
  const correctAnswers=['Software that helps','Recognising the spoken words','Check it with a trusted source'];
  for(let i=0;i<3;i++){
    await React.act(async()=>answer(correctAnswers[i]).click());
    assert.ok(document.body.textContent.includes('That’s right!'));
    if(i<2)assert.equal(Object.keys(localStorage).filter(key=>key.endsWith('.activity.1')).length,0);
    await React.act(async()=>action(i<2?'Next step':'Finish activity').click());
  }
  assert.ok(document.querySelector('.meaning-complete'));
  assert.equal(Object.keys(localStorage).filter(key=>key.endsWith('.activity.1')).length,1);
  await React.act(async()=>action('Practise again').click());
  assert.equal(document.querySelectorAll('.easy-ai-answer').length,2);
  assert.equal(document.querySelector('.easy-ai-feedback'),null);
  await React.act(async()=>root.unmount());
  console.log('PASS: simple Lesson 1.1 uses one question/two direct buttons, supports wrong-answer recovery, completes all three steps, saves only at the end and restarts cleanly.');
} finally { await server.close(); dom.window.close(); }
