const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createSchoolHost } = require("../app/electron/school-host.cjs");
const root = path.join(__dirname, "..");
const pictures = {"red": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAIAAABvFaqvAAAALElEQVR4nGP8ICLCQA3ARBVTGEYNIgaMBjZhMBpGhMFoGBEGo2FEGAy+MAIAJnwBSM0R3vQAAAAASUVORK5CYII=", "blue": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAIAAABvFaqvAAAALElEQVR4nGMUEfnAQA3ARBVTGEYNIgaMBjZhMBpGhMFoGBEGo2FEGAy+MAIAJMQBSOb0MocAAAAASUVORK5CYII="};
async function checkSchoolHost() {
  const dataDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "learnai-school-host-check-"));
  const host = createSchoolHost({ executable: path.join(root,"app/server-dist/school-server/school-server.exe"), dataDirectory, webDirectory: path.join(root,"app/dist") });
  const base = "http://127.0.0.1:8100";
  async function api(route, body, token) {
    const response = await fetch(base + route, { method: body ? "POST" : "GET", headers: { "Content-Type":"application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? {body:JSON.stringify(body)} : {}) });
    return { code: response.status, data: await response.json() };
  }
  try {
    assert.equal((await host.status()).configured, false);
    const credentials = await host.setup({school:"Runtime Test School",teacher:"Runtime Test Teacher"});
    assert.ok(credentials.teacherCode && credentials.teacherPin);
    assert.deepEqual(await host.setup({school:"Duplicate",teacher:"Duplicate"}), {configured:true});
    const started = await Promise.all([host.start(),host.start()]);
    assert.ok(started.every(s=>s.running));
    const web = await fetch(base); assert.equal(web.status,200); assert.match(await web.text(),/root/);
    const login = await api("/login",{code:credentials.teacherCode,pin:credentials.teacherPin}); assert.equal(login.code,200);
    const teacher = login.data.token;
    const group = await api("/teacher/classes",{name:"9-A",grade:"9"},teacher); assert.equal(group.code,201); assert.equal(group.data.grade,"9");
    const code=group.data.registrationCode;
    const tokens=[];
    for(const studentId of ["studentone","studenttwo"]){
      assert.equal((await api("/register",{classCode:code,studentId,password:"test-pass-123"})).code,201);
      const result=await api("/login",{classCode:code,studentId,pin:"test-pass-123"});assert.equal(result.code,200);tokens.push(result.data.token);
    }
    const items=[];for(const label of ["red","blue"])for(let i=0;i<10;i++)items.push({id:label+i,label,split:i<2?"test":i<4?"validation":"train",data:pictures[label]});
    const trained=await api("/training/image-train",{settings:{model:"knn",neighbours:1},items},tokens[0]);assert.equal(trained.code,202);
    const id=trained.data.id;assert.equal((await api(`/training/image-train/${id}`,null,tokens[1])).code,404);
    let result;for(let i=0;i<100;i++){result=(await api(`/training/image-train/${id}`,null,tokens[0])).data;if(result.state!=="running")break;await new Promise(r=>setTimeout(r,100));}
    assert.equal(result.state,"done");assert.equal(result.result.accuracy.test,1);
    assert.equal((await api(`/training/image-train/${id}/predict`,{images:[pictures.red]},tokens[0])).data[0].label,"red");
    host.stop();for(let i=0;i<50;i++){try{await fetch(base+"/health");}catch{break;}await new Promise(r=>setTimeout(r,100));}
    assert.equal((await host.status()).configured,true);assert.equal((await host.start()).running,true);
    const again=await api("/login",{code:credentials.teacherCode,pin:credentials.teacherPin});assert.equal(again.code,200);
    const classes=await api("/teacher/classes",null,again.data.token);assert.equal(classes.data[0].grade,"9");assert.equal(classes.data[0].students.length,2);
    console.log("Bundled runtime passed: setup, concurrent start, web app, teacher/class, two students, real image training, ownership, stop/restart and saved data.");
  } finally { host.stop(); }
}
if(require.main===module)checkSchoolHost().catch(error=>{console.error(error);process.exitCode=1;});
module.exports={checkSchoolHost};
