import { questions } from "./data/questions.js";
import { checkAnswers, generateExam, summarizeExam, validateProgressBackup } from "./data/logic.js";

const app = document.querySelector("#app");
const nav = document.querySelector("#nav");
const navToggle = document.querySelector(".nav-toggle");
const storage = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
};
const progress = () => storage.get("swe-progress", {answered:{},bookmarks:[],examResults:[],incorrect:[]});

navToggle.addEventListener("click", () => {
  const open = nav.classToggle?.("open") ?? nav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});

const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;" }[c]));
const topicNames = [...new Set(questions.map(q => q.topic))];

function saveAnswer(q, selected, correct) {
  const p = progress();
  p.answered[q.id] = {selected,correct,topic:q.topic,at:Date.now()};
  p.incorrect = p.incorrect.filter(id => id !== q.id);
  if (!correct) p.incorrect.push(q.id);
  storage.set("swe-progress", p);
}

function toggleBookmark(id) {
  const p = progress();
  p.bookmarks = p.bookmarks.includes(id) ? p.bookmarks.filter(x => x !== id) : [...p.bookmarks,id];
  storage.set("swe-progress", p);
}

function statAccuracy() {
  const vals = Object.values(progress().answered);
  const correct = vals.filter(v => v.correct).length;
  return vals.length ? Math.round(correct / vals.length * 100) : 0;
}

const lessonData = {
  "Development Models": ["Requirements first","Sequential delivery","Agile feedback"],
  "Requirements": ["Functional and non-functional","User and system views","WRSPM and traceability"],
  "WRSPM": ["World assumptions","Requirements","Specification","Program and machine"],
  "Architecture": ["Subsystem partitioning","Buy or build","Pipe-and-filter","Client-server","Blackboard"],
  "Modularity": ["High cohesion","Low coupling","Information hiding","Data encapsulation"],
  "Deployment": ["Recovery plans","Cutover","Rollback","Environment concerns"],
  "Testing": ["Test data","Oracles","Fault, error, failure","Black-box testing"],
  "Process Models": ["Predictive and adaptive","Incremental delivery","Unified Process","Risk-driven iteration"]
};

function home() {
  const verifiedCount = questions.filter(q => q.verificationStatus === "verified").length;
  const p = progress(), answered = Object.keys(p.answered).length, pct = Math.round(answered / verifiedCount * 100);
  return `<section class="hero">
    <div><div class="eyebrow">SWE201c learning platform</div><h1>Understand software engineering. Practice with confidence.</h1>
    <p>Explore verified exam concepts, identify weak areas, and run a timed practice examination.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="#questions">Start practice</a><a class="btn btn-secondary" href="#exam">Launch exam</a></div></div>
    <aside class="hero-card"><div class="progress-ring" style="--pct:${pct}%"><span>${pct}%<br><small>progress</small></span></div>
      <div class="hero-stats"><div><strong>${verifiedCount}</strong><small>verified questions</small></div><div><strong>${answered}</strong><small>answered</small></div><div><strong>${p.examResults.length}</strong><small>exams</small></div></div>
    </aside></section>
    <section class="container"><div class="section-heading"><div><div class="eyebrow">Study workspace</div><h2>Everything you need</h2></div></div>
      <div class="cards">
        <article class="card feature-card"><h3>Course materials</h3><p>Structured summaries of development models, requirements, architecture, testing, and deployment.</p><a class="btn btn-outline" href="#materials">Explore topics</a></article>
        <article class="card feature-card alt"><h3>Interactive question bank</h3><p>Answer single-choice and multiple-choice items with immediate explanations.</p><a class="btn btn-outline" href="#questions">Practice now</a></article>
        <article class="card feature-card blue"><h3>Exam simulator</h3><p>Configure a timed, randomized exam and review every result by topic.</p><a class="btn btn-outline" href="#exam">Configure exam</a></article>
      </div>
    </section>`;
}

function materials() {
  const selected = sessionStorage.getItem("material-topic") || topicNames[0];
  const topics = topicNames.map(t => `<button data-topic="${escapeHtml(t)}" class="${t===selected?"active":""}">${escapeHtml(t)}</button>`).join("");
  const points = lessonData[selected] || ["Review repository source material"];
  return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Course materials</div><h2>Course map</h2></div></div>
    <div class="toolbar"><input id="material-search" type="search" placeholder="Search topics and concepts"><select id="material-source"><option value="all">All source types</option><option>Verified source</option></select></div>
    <div class="material-layout"><aside class="topic-list">${topics}</aside><article class="lesson">
      <h2>${escapeHtml(selected)}</h2><p>${escapeHtml(getLessonSummary(selected))}</p>
      <div class="lesson-grid"><div class="lesson-box"><h3>Learning objectives</h3><ul>${points.map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ul></div>
      <div class="lesson-box"><h3>Practice</h3><p>${questions.filter(q=>q.topic===selected).length} source-derived questions</p><a class="btn btn-primary" href="#questions">Practice this topic</a></div></div>
      <p style="margin-top:18px"><b>Source:</b> <a href="https://github.com/minhmchn/SWE201c" target="_blank" rel="noreferrer">minhmchn/SWE201c</a> — ${escapeHtml(selected)}.</p>
    </article></div></section>`;
}
function getLessonSummary(topic) {
  return ({
    "Development Models":"Compare sequential, predictive, adaptive, iterative, and incremental approaches to software delivery.",
    "Requirements":"Distinguish stakeholder needs from implementation specifications and identify functional and quality requirements.",
    "WRSPM":"Use the World, Requirement, Specification, Program, and Machine model to relate the environment and system.",
    "Architecture":"Partition systems into subsystems and select architecture styles based on data, communication, and integration needs.",
    "Modularity":"Improve maintainability through cohesion, coupling, encapsulation, and information hiding.",
    "Deployment":"Plan safe delivery, rollback, recovery, environment needs, and cutover strategies.",
    "Testing":"Understand test data, oracles, defects, validation, verification, and test approaches.",
    "Process Models":"Choose process structures and recognize risk, adaptation, validation, and delivery trade-offs."
  })[topic] || "Review the repository source material and practice the associated concepts.";
}

let quizIndex = 0;
let quizSet = null;
function questionsPage() {
  const p = progress();
  quizSet ||= questions;
  const q = quizSet[Math.max(0,Math.min(quizIndex,quizSet.length-1))];
  if (!q) return `<section class="container"><div class="empty">No questions match this filter.</div></section>`;
  const checked = p.answered[q.id];
  return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Question bank</div><h2>Practice questions</h2></div></div>
    <div class="toolbar"><input id="question-search" type="search" placeholder="Search questions"><select id="topic-filter"><option value="">All topics</option>${topicNames.map(t=>`<option>${escapeHtml(t)}</option>`).join("")}</select><select id="difficulty-filter"><option value="">All difficulties</option><option>easy</option><option>medium</option><option>hard</option></select><select id="verification-filter"><option value="">All verification statuses</option><option value="verified">Verified</option><option value="uncertain">Uncertain</option></select><button class="btn btn-outline" id="random-question">Random</button></div>
    <div class="quiz-layout"><article class="question-card"><div class="question-meta"><span>${escapeHtml(q.topic)} · ${q.type==="multiple"?"Multiple answer":"Single answer"} · ${escapeHtml(q.difficulty||"general")}</span><span>${quizIndex+1} / ${quizSet.length}</span></div>
      <h2>${escapeHtml(q.question)}</h2><form id="answer-form"><div class="options">${q.options.map(o=>`<label class="option ${answerClass(q,o.id,checked)}"><input type="${q.type==="multiple"?"checkbox":"radio"}" name="answer" value="${o.id}" ${checked?.selected?.includes(o.id)?"checked":""}><span><b>${o.id.toUpperCase()}.</b> ${escapeHtml(o.text)}</span></label>`).join("")}</div>
      ${q.verificationStatus==="uncertain"?`<div class="feedback bad"><b>Answer uncertain</b><br>This question has an incomplete or unverifiable source answer. It is excluded from automatic scoring.</div>`:checked?`<div class="feedback ${checked.correct?"good":"bad"}"><b>${checked.correct?"Correct":"Incorrect"}</b><br>${escapeHtml(q.explanation)}</div>`:`<button class="btn btn-primary" type="submit" style="margin-top:16px">Check answer</button>`}
      </form><div class="quiz-actions"><button class="btn btn-outline" id="prev-question" ${quizIndex===0?"disabled":""}>Previous</button><button class="btn btn-primary" id="next-question">${quizIndex===quizSet.length-1?"Review first":"Next"}</button></div>
    </article><aside class="side-card"><button class="bookmark ${p.bookmarks.includes(q.id)?"on":""}" id="bookmark">${p.bookmarks.includes(q.id)?"★ Bookmarked":"☆ Bookmark"}</button><div class="question-dots">${quizSet.map((item,i)=>`<button class="${i===quizIndex?"current":""} ${p.answered[item.id]?"done":""}" data-q-index="${i}" title="${escapeHtml(item.topic)}">${i+1}</button>`).join("")}</div></aside></div></section>`;
}
function answerClass(q,id,checked) {
  if (!checked) return "";
  if (q.correctAnswers.includes(id)) return "correct";
  if (checked.selected.includes(id) && !q.correctAnswers.includes(id)) return "incorrect";
  return "";
}

let exam = null;
let examTimer = null;
function examPage() {
  if (!exam) return `<section class="container"><div class="exam-settings"><div class="eyebrow">Exam simulator</div><h1>Configure practice exam</h1><p>Choose a topic and timer. Answers are randomized only when they are safe for a single question.</p><div class="settings-grid"><div class="field"><label for="exam-count">Number of questions</label><select id="exam-count"><option value="10">10 questions</option><option value="20">20 questions</option><option value="40">40 questions</option></select></div><div class="field"><label for="exam-time">Duration</label><select id="exam-time"><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="60">60 minutes</option></select></div><div class="field"><label for="exam-topic">Topic</label><select id="exam-topic"><option value="">All topics</option>${topicNames.map(t=>`<option>${escapeHtml(t)}</option>`).join("")}</select></div></div><button class="btn btn-primary" id="start-exam" style="margin-top:20px">Start examination</button></div></section>`;
  const q = exam.questions[exam.index];
  return `<section class="container"><div class="exam-head"><div><b>Question ${exam.index+1} of ${exam.questions.length}</b></div><div class="timer" id="exam-timer">${formatTime(exam.remaining)}</div></div><div class="exam-wrap"><article class="question-card"><div class="question-meta"><span>${escapeHtml(q.topic)}</span><span>${q.type==="multiple"?"Select all that apply":"Select one"}</span></div><h2>${escapeHtml(q.question)}</h2><div class="options">${q.options.map(o=>`<label class="option"><input type="${q.type==="multiple"?"checkbox":"radio"}" name="exam-answer" value="${o.id}" ${exam.answers[q.id]?.includes(o.id)?"checked":""}><span><b>${o.id.toUpperCase()}.</b> ${escapeHtml(o.text)}</span></label>`).join("")}</div></article><div class="quiz-actions"><button class="btn btn-outline" id="exam-prev" ${exam.index===0?"disabled":""}>Previous</button><button class="btn btn-primary" id="exam-next">${exam.index===exam.questions.length-1?"Submit exam":"Next"}</button></div></div></section>`;
}
function formatTime(seconds){const m=Math.floor(seconds/60),s=seconds%60;return `${m}:${String(s).padStart(2,"0")}`}
function startExam(count,minutes,topic){
  const pool = generateExam(questions,count,topic);
  pool.sort(()=>Math.random()-0.5);
  exam={questions:pool.slice(0,Math.min(count,pool.length)),index:0,remaining:minutes*60,answers:{}};
  clearInterval(examTimer); examTimer=setInterval(()=>{if(!exam)return;exam.remaining--;if(exam.remaining<=0)submitExam();else{const el=document.querySelector("#exam-timer");if(el)el.textContent=formatTime(exam.remaining)}},1000);render();
}
function submitExam(){
  if(!exam)return;
  clearInterval(examTimer);
  const result=summarizeExam(exam.questions,exam.answers);
  result.at=Date.now();
  const p=progress();p.examResults.push(result);storage.set("swe-progress",p);
  exam={...exam,result,finished:true};render();
}
function exportProgress(){
  const backup={version:1,exportedAt:new Date().toISOString(),progress:progress()};
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;link.download="swe201c-progress-backup.json";link.click();
  URL.revokeObjectURL(url);
}
async function importProgress(file){
  if(!file)return;
  try{
    const backup=JSON.parse(await file.text());
    if(!validateProgressBackup(backup))throw new Error("Invalid backup");
    const p=backup.progress;
    storage.set("swe-progress",p);
    alert("Progress backup restored.");
    render();
  }catch(error){alert(`Could not restore backup: ${error.message}`)}
}

function dashboard(){
  const p=progress(),vals=Object.values(p.answered),correct=vals.filter(v=>v.correct).length,incorrect=vals.length-correct;
  const topics={};vals.forEach(v=>{topics[v.topic] ||= {correct:0,total:0};topics[v.topic].total++;if(v.correct)topics[v.topic].correct++});
  const weak=Object.entries(topics).map(([topic,v])=>[topic, v.total?Math.round(v.correct/v.total*100):0]).sort((a,b)=>a[1]-b[1]).slice(0,5);
  const recent=[...p.examResults].reverse().slice(0,5);
  return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Personal learning dashboard</div><h2>Your progress</h2></div><div><button class="btn btn-outline" id="export-progress">Export backup</button> <button class="btn btn-outline" id="import-progress">Restore backup</button> <button class="btn btn-outline" id="reset-progress">Reset progress</button></div></div>
    <div class="stat-grid"><div class="card"><span class="metric">${vals.length}</span><p>Answered</p></div><div class="card"><span class="metric">${correct}</span><p>Correct</p></div><div class="card"><span class="metric">${incorrect}</span><p>Incorrect</p></div><div class="card"><span class="metric">${statAccuracy()}%</span><p>Accuracy</p></div></div>
    <div class="dashboard-grid" style="margin-top:18px"><div class="card"><h3>Weak topics</h3>${weak.length?`<ul class="weak-list">${weak.map(([t,v])=>`<li><span>${escapeHtml(t)}</span><b>${v}%</b></li>`).join("")}</ul>`:`<div class="empty">Practice a few questions to see weak topics.</div>`}</div><div class="card"><h3>Bookmarks</h3><p class="metric">${p.bookmarks.length}</p><a class="btn btn-outline" href="#review">Review incorrect</a></div></div>
    <div class="card" style="margin-top:18px"><h3>Recent examinations</h3>${recent.length?`<div class="cards">${recent.map(r=>`<div class="card"><b>${r.percentage}%</b><p>${r.score}/${r.total} correct</p><small>${new Date(r.at).toLocaleString()}</small></div>`).join("")}</div>`:`<div class="empty">No examinations completed yet.</div>`}</div></section>`;
}
function review(){
  const p=progress();let set=questions.filter(q=>p.incorrect.includes(q.id)||p.bookmarks.includes(q.id));
  if(!set.length)return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Answer review</div><h2>Review center</h2></div></div><div class="empty"><h3>Nothing to review yet</h3><p>Incorrect answers and bookmarked questions will appear here.</p><a class="btn btn-primary" href="#questions">Practice questions</a></div></section>`;
  quizSet=set;quizIndex=0;return questionsPage();
}
function about(){
  return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Source and attribution</div><h2>About this project</h2></div></div><div class="cards"><article class="card"><h3>Original source</h3><p>This platform preserves and organizes the public repository.</p><a class="btn btn-outline" href="https://github.com/minhmchn/SWE201c" target="_blank" rel="noreferrer">Open GitHub repository</a></article><article class="card"><h3>Verified content</h3><p>Structured questions were extracted from the repository's course document. Every answer retains a source reference and was marked verified only against that document.</p></article><article class="card"><h3>Run locally</h3><pre>npm run dev</pre><p>Open <b>http://localhost:4173</b></p></article></div></section>`;
}

function bindRoute(){
  if(location.hash==="#materials"){
    app.querySelectorAll("[data-topic]").forEach(b=>b.addEventListener("click",()=>{sessionStorage.setItem("material-topic",b.dataset.topic);render()}));
    app.querySelector("#material-search")?.addEventListener("input",e=>{
      const term=e.target.value.toLowerCase();app.querySelectorAll("[data-topic]").forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(term));
    });
  }
  if(location.hash==="#questions"||location.hash==="#review"){
    app.querySelector("#answer-form")?.addEventListener("submit",e=>{
      e.preventDefault();const q=quizSet[quizIndex];if(q.verificationStatus==="uncertain")return;
      const selected=[...e.target.querySelectorAll("input:checked")].map(i=>i.value);if(!selected.length)return;
      const result=checkAnswers(q,selected);saveAnswer(q,selected,result.correct);render();
    });
    app.querySelector("#prev-question")?.addEventListener("click",()=>{quizIndex=Math.max(0,quizIndex-1);render()});
    app.querySelector("#next-question")?.addEventListener("click",()=>{quizIndex=(quizIndex+1)%quizSet.length;render()});
    app.querySelectorAll("[data-q-index]").forEach(b=>b.addEventListener("click",()=>{quizIndex=Number(b.dataset.qIndex);render()}));
    app.querySelector("#bookmark")?.addEventListener("click",()=>{toggleBookmark(quizSet[quizIndex].id);render()});
    app.querySelector("#topic-filter")?.addEventListener("change",e=>applyFilters());
    app.querySelector("#difficulty-filter")?.addEventListener("change",e=>applyFilters());
    app.querySelector("#verification-filter")?.addEventListener("change",e=>applyFilters());
    app.querySelector("#question-search")?.addEventListener("input",()=>applyFilters());
    app.querySelector("#random-question")?.addEventListener("click",()=>{quizSet=[...quizSet].sort(()=>Math.random()-0.5);quizIndex=0;render()});
  }
  if(location.hash==="#exam"){
    app.querySelector("#start-exam")?.addEventListener("click",()=>startExam(Number(app.querySelector("#exam-count").value),Number(app.querySelector("#exam-time").value),app.querySelector("#exam-topic").value));
    app.querySelectorAll('input[name="exam-answer"]').forEach(input=>input.addEventListener("change",()=>{
      if(!exam)return;const q=exam.questions[exam.index];exam.answers[q.id]=[...app.querySelectorAll('input[name="exam-answer"]:checked')].map(i=>i.value);
    }));
    app.querySelector("#exam-prev")?.addEventListener("click",()=>{exam.index--;render()});
    app.querySelector("#exam-next")?.addEventListener("click",()=>{exam.index===exam.questions.length-1?submitExam():exam.index++;render()});
  }
  if(location.hash==="#dashboard"){
    app.querySelector("#reset-progress")?.addEventListener("click",()=>{if(confirm("Reset all progress?")){localStorage.removeItem("swe-progress");render()}});
    app.querySelector("#export-progress")?.addEventListener("click",exportProgress);
    app.querySelector("#import-progress")?.addEventListener("click",()=>app.querySelector("#restore-input")?.click());
    const input=document.createElement("input");input.type="file";input.accept="application/json";input.id="restore-input";input.hidden=true;
    input.addEventListener("change",()=>importProgress(input.files[0]));
    app.appendChild(input);
  }
  if(location.hash==="#exam"&&exam?.finished){
    app.querySelector("#exam-retake")?.addEventListener("click",()=>{exam=null;clearInterval(examTimer);render()});
  }
}
function applyFilters(){
  const topic=app.querySelector("#topic-filter")?.value||"",difficulty=app.querySelector("#difficulty-filter")?.value||"",verification=app.querySelector("#verification-filter")?.value||"",term=(app.querySelector("#question-search")?.value||"").toLowerCase();
  quizSet=questions.filter(q=>(!topic||q.topic===topic)&&(!difficulty||q.difficulty===difficulty)&&(!verification||q.verificationStatus===verification)&&(!term||q.question.toLowerCase().includes(term)||q.topic.toLowerCase().includes(term)));
  quizIndex=0;render();
}

function render(){
  const route=(location.hash||"#home").slice(1);
  nav.querySelectorAll("a").forEach(a=>a.classList.toggle("active",a.hash===`#${route}`));
  if(route==="materials")app.innerHTML=materials();
  else   if(route==="questions")app.innerHTML=questionsPage();
  else if(route==="exam"){if(exam?.finished)app.innerHTML=examResult();else app.innerHTML=examPage()} 
  else if(route==="dashboard")app.innerHTML=dashboard();
  else if(route==="review"){app.innerHTML=review()}
  else if(route==="about")app.innerHTML=about();
  else app.innerHTML=home();
  bindRoute();app.focus({preventScroll:true});
}
function examResult(){
  const r=exam.result;
  return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Exam complete</div><h2>Your result</h2></div></div><div class="result-grid"><div class="card"><span class="metric">${r.percentage}%</span><p>Percentage</p></div><div class="card"><span class="metric">${r.score}</span><p>Correct</p></div><div class="card"><span class="metric">${r.total-r.score}</span><p>Incorrect</p></div><div class="card"><span class="metric">${r.total}</span><p>Questions</p></div></div><div class="card" style="margin-top:18px"><h3>Performance by topic</h3>${Object.entries(r.byTopic).map(([t,v])=>`<p><b>${escapeHtml(t)}:</b> ${v.correct}/${v.total} (${Math.round(v.correct/v.total*100)}%)</p>`).join("")}</div><div class="quiz-actions"><button class="btn btn-outline" id="exam-retake">Retake examination</button><a class="btn btn-primary" href="#review">Review weak areas</a></div></section>`;
}

window.addEventListener("hashchange",()=>{if(location.hash!=="#exam"&&!exam?.finished){};quizSet=null;quizIndex=0;render()});
render();
