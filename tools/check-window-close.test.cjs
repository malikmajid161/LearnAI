const {test}=require('node:test');
const assert=require('node:assert/strict');
const {protectWindowClose}=require('../app/electron/confirm-close.cjs');
for (const choice of [0,1]) test(`unsaved login slips: ${choice ? 'allows closing' : 'keeps window open'}`,()=>{
 let listener, allowed=false;
 const window={webContents:{on:(name,fn)=>{assert.equal(name,'will-prevent-unload');listener=fn;}}};
 protectWindowClose(window,{showMessageBoxSync:(parent,options)=>{assert.equal(parent,window);assert.equal(options.defaultId,0);assert.equal(options.cancelId,0);return choice;}});
 listener({preventDefault:()=>{allowed=true;}});
 assert.equal(allowed,choice===1);
});
