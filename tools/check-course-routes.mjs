import assert from "node:assert/strict";
import {createServer} from "vite";
import React from "react";
import {renderToString} from "react-dom/server";
import {JSDOM} from "jsdom";
const dom=new JSDOM('',{url:'http://localhost/#/home'});
for(const key of ['window','document','localStorage','sessionStorage','CustomEvent','Event'])globalThis[key]=dom.window[key];
const language=process.argv[2]==='ur'?'ur':'en';
localStorage.setItem('learnai.interface-language',language);
window.matchMedia=()=>({matches:true,addEventListener(){},removeEventListener(){}});
const server=await createServer({root:new URL('../app',import.meta.url).pathname.replace(/^\/(\w:)/,'$1'),configFile:false,server:{middlewareMode:true}});
try {
  const {App}=await server.ssrLoadModule('/src/App.tsx');
  const {CourseWorkspace}=await server.ssrLoadModule('/src/CourseWorkspace.tsx');
  const {InterfaceProvider}=await server.ssrLoadModule('/src/InterfaceLanguage.tsx');
  const {practiceActivities,practiceHref}=await server.ssrLoadModule('/src/features/chapter-practice/catalog.ts');
  const routes=['1.1','1.2','1.3','2.0','2.1','2.2','2.3','3.1','3.2','3.3','4.1','4.2','4.3'];
  let count=0;
  function page(hash){window.location.hash=hash;const markup=renderToString(React.createElement(InterfaceProvider,null,React.createElement(CourseWorkspace,null,React.createElement(App))));return new JSDOM(markup).window.document;}
  for(const lesson of routes){
    let doc=page('#/lesson/'+lesson);
    assert.equal(doc.querySelectorAll('.story-player').length,1,lesson+' shared player');
    if(doc.querySelector('.story-theatre')){
      assert.ok(doc.querySelectorAll('.story-theatre .story-chapters button').length>=4,lesson+' story chapters');
      assert.ok(doc.querySelector('.story-theatre .theatre-screen'),lesson+' stage');
      assert.ok(!doc.querySelector('.story-theatre .theatre-start'),lesson+' no start button');
    }else assert.ok(doc.querySelector('.story-player audio')?.getAttribute('src'),lesson+' bundled narration source');
    assert.equal(doc.querySelectorAll('.lecture-heading').length,1,lesson+' shared heading');
    assert.equal(doc.querySelectorAll('.lecture-footer').length,1,lesson+' shared navigation');
    for(const phase of ['activity','quiz']){
      assert.ok(doc.querySelector(`a[href="#/lesson/${lesson}/${phase}"]`),lesson+' '+phase+' link');
      const target=page(`#/lesson/${lesson}/${phase}`);
      assert.ok(target.querySelector('h1'),lesson+' '+phase+' heading');
      assert.ok(!target.querySelector('.learning-dashboard'),lesson+' '+phase+' must not fall back to home');
      if(phase==='quiz')assert.ok(target.querySelector('.mixed-quiz'),lesson+' mixed quiz');
      count++;
    }
    count++;
  }
  for(let chapter=1;chapter<=10;chapter++){
    const doc=page('#/chapter/'+chapter);
    assert.ok(doc.querySelector('.course-chapter-layout'),chapter+' overview layout');
    assert.ok(doc.querySelector('h1').textContent.trim(),chapter+' title');
    assert.equal(doc.querySelectorAll('.chapter-extra-practice a').length,practiceActivities.filter(a=>a.chapter===chapter).length,chapter+' extra practice links');
    count++;
  }
  for(const activity of practiceActivities){
    const doc=page(practiceHref(activity));
    assert.ok(doc.querySelector('.practice-main-grid'),activity.id+' calculator');
    assert.ok(doc.querySelector('.course-workspace[data-phase="activity"]'),activity.id+' active phase');
    assert.equal(doc.querySelectorAll('.lecture-heading').length,1,activity.id+' one heading');
    assert.equal(doc.querySelectorAll('.activity-page-footer').length,1,activity.id+' one footer');
    assert.ok(doc.querySelector(`a[href="${practiceHref(activity)}"][aria-current="page"]`),activity.id+' selected task');
    assert.equal(doc.querySelector('.practice-run').hasAttribute('disabled'),true,activity.id+' no automatic answer');
    count++;
  }
  assert.equal(page('#/lesson/1.1/activity/traffic-demand').querySelector('.practice-main-grid'),null,'a task must not open under the wrong lesson');
  console.log(`PASS ${language}: ${count} lecture/activity/quiz/overview routes; all 13 lectures share one heading/player/footer and all lesson navigation targets render without a home fallback.`);
} finally {await server.close();dom.window.close();}
