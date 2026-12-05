import { questions } from "./data/questions.js";
import { checkAnswers, generateExam, summarizeExam, validateProgressBackup } from "./data/logic.js";

const app = document.querySelector("#app");
const nav = document.querySelector("#nav");
const navToggle = document.querySelector(".nav-toggle");
const storage = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
};
const STUDY_PROGRESS_KEY = "swe201c-progress";
const STUDY_THEME_KEY = "swe201c-theme";
const progress = () => storage.get("swe-progress", {answered:{},bookmarks:[],examResults:[],incorrect:[]});
const explanationsVisible = () => storage.get("swe-explanations-visible", false) === true;
const isDesktop = Boolean(window.sweDesktop);
document.querySelectorAll("[data-desktop-only]").forEach(element => { element.hidden = !isDesktop; });

function studyProgress() {
  const value = storage.get(STUDY_PROGRESS_KEY, {});
  return {
    viewedQuestions: Array.isArray(value.viewedQuestions) ? value.viewedQuestions : [],
    hardQuestions: Array.isArray(value.hardQuestions) ? value.hardQuestions : []
  };
}

function applyTheme(theme = storage.get(STUDY_THEME_KEY, "light")) {
  const dark = theme === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  const button = document.querySelector("#theme-toggle");
  if (button) {
    button.textContent = dark ? "Sáng" : "Tối";
    button.setAttribute("aria-pressed", String(dark));
  }
}

applyTheme();
document.querySelector("#theme-toggle").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  storage.set(STUDY_THEME_KEY, next);
  applyTheme(next);
});

navToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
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
    <div><div class="eyebrow">Nền tảng học SWE201c</div><h1>Hiểu software engineering. Luyện tập tự tin.</h1>
    <p>Khám phá các khái niệm đã xác minh, nhận diện điểm yếu và làm bài thi thử có tính giờ.</p>
    <div class="hero-actions"><a class="btn btn-primary" href="#questions">Bắt đầu luyện tập</a><a class="btn btn-secondary" href="#exam">Vào thi thử</a></div></div>
    <aside class="hero-card"><div class="progress-ring" style="--pct:${pct}%"><span>${pct}%<br><small>tiến độ</small></span></div>
      <div class="hero-stats"><div><strong>${verifiedCount}</strong><small>câu đã xác minh</small></div><div><strong>${answered}</strong><small>câu đã làm</small></div><div><strong>${p.examResults.length}</strong><small>bài thi</small></div></div>
    </aside></section>
    <section class="container"><div class="section-heading"><div><div class="eyebrow">Không gian học tập</div><h2>Mọi thứ bạn cần</h2></div></div>
      <div class="cards">
        <article class="card feature-card"><h3>Tài liệu môn học</h3><p>Tóm tắt có cấu trúc về mô hình phát triển, yêu cầu, kiến trúc, kiểm thử và triển khai.</p><a class="btn btn-outline" href="#materials">Khám phá chủ đề</a></article>
        <article class="card feature-card alt"><h3>Ngân hàng câu hỏi tương tác</h3><p>Luyện câu hỏi một đáp án và nhiều đáp án với giải thích ngay sau khi trả lời.</p><a class="btn btn-outline" href="#questions">Luyện ngay</a></article>
        <article class="card feature-card blue"><h3>Phòng thi thử</h3><p>Cấu hình bài thi có tính giờ, ngẫu nhiên và xem lại kết quả theo chủ đề.</p><a class="btn btn-outline" href="#exam">Cấu hình bài thi</a></article>
      </div>
    </section>
    <section class="container exam-catalog-home">
      <div class="section-heading"><div><div class="eyebrow">Ôn tập theo đề</div><h2>Thư viện đề PE/FE</h2><p>Tìm đề, xem số câu và tổng điểm đã biết. Đáp án không có mẫu được gắn nhãn AI đề xuất.</p></div><button class="btn btn-outline" id="reset-study-progress" type="button">Reset tiến độ</button></div>
      <div class="toolbar"><input id="home-exam-search" type="search" placeholder="Tìm theo tên đề"><select id="home-exam-type" aria-label="Lọc loại nguồn"><option value="all">Mọi loại nguồn</option><option value="image">Ảnh</option><option value="pdf">PDF</option><option value="docx">DOCX</option><option value="text">TXT/HTML</option></select></div>
      <p id="home-exam-status" aria-live="polite">Đang tải danh sách đề...</p>
      <div id="home-exam-list" class="solved-exam-grid"></div>
    </section>`;
}

function materials() {
  const selected = sessionStorage.getItem("material-topic") || topicNames[0];
  const topics = topicNames.map(t => `<button data-topic="${escapeHtml(t)}" class="${t===selected?"active":""}">${escapeHtml(t)}</button>`).join("");
  const points = lessonData[selected] || ["Ôn lại tài liệu nguồn trong kho"];
  return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Tài liệu môn học</div><h2>Bản đồ khóa học</h2></div></div>
    <div class="toolbar"><input id="material-search" type="search" placeholder="Tìm chủ đề và khái niệm"><select id="material-source"><option value="all">Tất cả nguồn</option><option>Nguồn đã xác minh</option></select></div>
    <div class="material-layout"><aside class="topic-list">${topics}</aside><article class="lesson">
      <h2>${escapeHtml(selected)}</h2><p>${escapeHtml(getLessonSummary(selected))}</p>
      <div class="lesson-grid"><div class="lesson-box"><h3>Mục tiêu học tập</h3><ul>${points.map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ul></div>
      <div class="lesson-box"><h3>Luyện tập</h3><p>${questions.filter(q=>q.topic===selected).length} câu hỏi từ nguồn</p><a class="btn btn-primary" href="#questions" data-practice-topic="${escapeHtml(selected)}">Luyện chủ đề này</a></div></div>
      <p style="margin-top:18px"><b>Nguồn:</b> <a href="https://github.com/minhmchn/SWE201c" target="_blank" rel="noreferrer">minhmchn/SWE201c</a> — ${escapeHtml(selected)}.</p>
    </article></div></section>`;
}
function getLessonSummary(topic) {
  return ({
    "Development Models":"So sánh các hướng tiếp cận tuần tự, dự đoán, thích nghi, lặp và tăng dần khi phát triển phần mềm.",
    "Requirements":"Phân biệt nhu cầu của stakeholder với đặc tả kỹ thuật, nhận diện yêu cầu chức năng và yêu cầu chất lượng.",
    "WRSPM":"Dùng mô hình World, Requirement, Specification, Program và Machine để liên hệ môi trường với hệ thống.",
    "Architecture":"Phân chia hệ thống thành subsystem và chọn kiểu kiến trúc theo dữ liệu, giao tiếp và nhu cầu tích hợp.",
    "Modularity":"Cải thiện khả năng bảo trì nhờ cohesion, coupling, encapsulation và information hiding.",
    "Deployment":"Lập kế hoạch phát hành an toàn, rollback, phục hồi, môi trường và chiến lược cutover.",
    "Testing":"Hiểu test data, oracle, defect, validation, verification và các hướng tiếp cận kiểm thử.",
    "Process Models":"Chọn cấu trúc quy trình và nhận diện đánh đổi về rủi ro, thích nghi, xác nhận và bàn giao.",
    "General Software Engineering":"Ôn các khái niệm nền tảng và câu hỏi tổng hợp của môn SWE201c."
  })[topic] || "Ôn tài liệu nguồn và luyện các khái niệm liên quan.";
}

let quizIndex = 0;
let quizSet = null;
let questionFilters = { topic: "", difficulty: "", verification: "", search: "" };
function filterQuestions() {
  const term = questionFilters.search.trim().toLowerCase();
  return questions.filter(q =>
    (!questionFilters.topic || q.topic === questionFilters.topic) &&
    (!questionFilters.difficulty || q.difficulty === questionFilters.difficulty) &&
    (!questionFilters.verification || q.verificationStatus === questionFilters.verification) &&
    (!term || q.question.toLowerCase().includes(term) || q.topic.toLowerCase().includes(term))
  );
}
function questionToolbar() {
  const option = (value, label, selected) => `<option value="${escapeHtml(value)}" ${selected ? "selected" : ""}>${escapeHtml(label)}</option>`;
  return `<div class="toolbar">
    <input id="question-search" type="search" placeholder="Tìm câu hỏi" value="${escapeHtml(questionFilters.search)}">
    <select id="topic-filter">${option("", "Tất cả chủ đề", !questionFilters.topic)}${topicNames.map(t => option(t, t, questionFilters.topic === t)).join("")}</select>
    <select id="difficulty-filter">${option("", "Mọi độ khó", !questionFilters.difficulty)}${["easy", "medium", "hard"].map(d => option(d, d, questionFilters.difficulty === d)).join("")}</select>
    <select id="verification-filter">${option("", "Mọi trạng thái xác minh", !questionFilters.verification)}${option("verified", "Đã xác minh", questionFilters.verification === "verified")}${option("uncertain", "Chưa chắc chắn", questionFilters.verification === "uncertain")}</select>
    <button class="btn btn-outline" id="random-question">Ngẫu nhiên</button>
  </div>`;
}
function questionsPage() {
  const p = progress();
  quizSet ||= filterQuestions();
  const q = quizSet[Math.max(0,Math.min(quizIndex,quizSet.length-1))];
  const toolbar = questionToolbar();
  if (!q) return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Ngân hàng câu hỏi</div><h2>Luyện tập câu hỏi</h2></div></div>${toolbar}<div class="empty"><h3>Không có câu hỏi phù hợp</h3><p>Thử từ khóa khác hoặc xóa bộ lọc hiện tại.</p><button class="btn btn-outline" id="clear-filters">Xóa bộ lọc</button></div></section>`;
  const checked = p.answered[q.id];
  const canRetry = location.hash === "#review";
  return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Ngân hàng câu hỏi</div><h2>Luyện tập câu hỏi</h2></div></div>
    ${toolbar}

    <div class="quiz-layout"><article class="question-card"><div class="question-meta"><span>${escapeHtml(q.topic)} · ${q.type==="multiple"?"Chọn nhiều đáp án":"Chọn một đáp án"} · ${escapeHtml(q.difficulty||"chung")}</span><span>${quizIndex+1} / ${quizSet.length}</span></div>
      <h2>${escapeHtml(q.question)}</h2><form id="answer-form"><div class="options">${q.options.map(o=>`<label class="option ${answerClass(q,o.id,checked)}"><input type="${q.type==="multiple"?"checkbox":"radio"}" name="answer" value="${o.id}" ${checked?.selected?.includes(o.id)?"checked":""}><span><b>${o.id.toUpperCase()}.</b> ${escapeHtml(o.text)}</span></label>`).join("")}</div>
      ${q.verificationStatus==="uncertain"?`<div class="feedback bad"><b>Đáp án chưa chắc chắn</b><br>${escapeHtml(q.reviewReason||"Câu hỏi này có đáp án nguồn chưa đầy đủ hoặc chưa kiểm chứng được.")} Câu hỏi không được tính điểm tự động.</div>`:checked?`<div class="feedback ${checked.correct?"good":"bad"}"><b>${checked.correct?"Đúng":"Sai"}</b>${q.explanation?`<p data-explanation-text class="${explanationsVisible()?"":"hidden"}">${escapeHtml(q.explanation)}</p><button class="btn btn-outline" type="button" data-toggle-explanation>${explanationsVisible()?"Ẩn giải thích":"Hiện giải thích"}</button>`:""}</div>`:""}
      ${q.verificationStatus!=="uncertain"&&(!checked||canRetry)?`<button class="btn btn-primary" type="submit" style="margin-top:16px">${checked?"Kiểm tra lại":"Kiểm tra đáp án"}</button>`:""}
      </form><div class="quiz-actions"><button class="btn btn-outline" id="prev-question" ${quizIndex===0?"disabled":""}>Câu trước</button><button class="btn btn-primary" id="next-question">${quizIndex===quizSet.length-1?"Về câu đầu":"Câu tiếp"}</button></div>
    </article><aside class="side-card"><button class="bookmark ${p.bookmarks.includes(q.id)?"on":""}" id="bookmark">${p.bookmarks.includes(q.id)?"★ Đã đánh dấu":"☆ Đánh dấu"}</button><div class="question-dots">${quizSet.map((item,i)=>`<button class="${i===quizIndex?"current":""} ${p.answered[item.id]?"done":""}" data-q-index="${i}" title="${escapeHtml(item.topic)}">${i+1}</button>`).join("")}</div></aside></div></section>`;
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
  if (!exam) return `<section class="container"><div class="exam-settings"><div class="eyebrow">Phòng thi thử</div><h1>Cấu hình bài thi thử</h1><p>Chọn chủ đề và thời gian. Đáp án chỉ được xáo trộn khi an toàn cho câu hỏi một đáp án.</p><div class="settings-grid"><div class="field"><label for="exam-count">Số câu hỏi</label><select id="exam-count"><option value="10">10 câu</option><option value="20">20 câu</option><option value="40">40 câu</option></select></div><div class="field"><label for="exam-time">Thời gian</label><select id="exam-time"><option value="15">15 phút</option><option value="30">30 phút</option><option value="60">60 phút</option></select></div><div class="field"><label for="exam-topic">Chủ đề</label><select id="exam-topic"><option value="">Tất cả chủ đề</option>${topicNames.map(t=>`<option>${escapeHtml(t)}</option>`).join("")}</select></div></div><button class="btn btn-primary" id="start-exam" style="margin-top:20px">Bắt đầu thi</button><p class="empty" style="margin-top:12px">Trong khi thi, giải thích bị khóa và không hiển thị.</p></div></section>`;
  const q = exam.questions[exam.index];
  return `<section class="container"><div class="exam-head"><div><b>Câu ${exam.index+1} / ${exam.questions.length}</b></div><div class="timer" id="exam-timer">${formatTime(exam.remaining)}</div></div><div class="exam-wrap"><article class="question-card"><div class="question-meta"><span>${escapeHtml(q.topic)}</span><span>${q.type==="multiple"?"Chọn tất cả đáp án đúng":"Chọn một đáp án"}</span></div><h2>${escapeHtml(q.question)}</h2><div class="options">${q.options.map(o=>`<label class="option"><input type="${q.type==="multiple"?"checkbox":"radio"}" name="exam-answer" value="${o.id}" ${exam.answers[q.id]?.includes(o.id)?"checked":""}><span><b>${o.id.toUpperCase()}.</b> ${escapeHtml(o.text)}</span></label>`).join("")}</div></article><div class="quiz-actions"><button class="btn btn-outline" id="exam-prev" ${exam.index===0?"disabled":""}>Câu trước</button><button class="btn btn-primary" id="exam-next">${exam.index===exam.questions.length-1?"Nộp bài":"Câu tiếp"}</button></div></div></section>`;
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
    alert("Đã khôi phục bản sao tiến độ.");
    render();
  }catch(error){alert(`Không thể khôi phục bản sao: ${error.message}`)}
}

function dashboard(){
  const p=progress(),vals=Object.values(p.answered),correct=vals.filter(v=>v.correct).length,incorrect=vals.length-correct;
  const topics={};vals.forEach(v=>{topics[v.topic] ||= {correct:0,total:0};topics[v.topic].total++;if(v.correct)topics[v.topic].correct++});
  const weak=Object.entries(topics).map(([topic,v])=>[topic, v.total?Math.round(v.correct/v.total*100):0]).sort((a,b)=>a[1]-b[1]).slice(0,5);
  const recent=[...p.examResults].reverse().slice(0,5);
  return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Bảng tiến độ cá nhân</div><h2>Tiến độ của bạn</h2></div><div><button class="btn btn-outline" id="export-progress">Xuất bản sao</button> <button class="btn btn-outline" id="import-progress">Khôi phục</button> <button class="btn btn-outline" id="reset-progress">Đặt lại tiến độ</button></div></div>
    <div class="stat-grid"><div class="card"><span class="metric">${vals.length}</span><p>Đã làm</p></div><div class="card"><span class="metric">${correct}</span><p>Đúng</p></div><div class="card"><span class="metric">${incorrect}</span><p>Sai</p></div><div class="card"><span class="metric">${statAccuracy()}%</span><p>Độ chính xác</p></div></div>
    <div class="dashboard-grid" style="margin-top:18px"><div class="card"><h3>Chủ đề còn yếu</h3>${weak.length?`<ul class="weak-list">${weak.map(([t,v])=>`<li><span>${escapeHtml(t)}</span><b>${v}%</b></li>`).join("")}</ul>`:`<div class="empty">Hãy luyện vài câu để xem chủ đề còn yếu.</div>`}</div><div class="card"><h3>Đã đánh dấu</h3><p class="metric">${p.bookmarks.length}</p><a class="btn btn-outline" href="#review">Ôn câu sai</a></div></div>
    <div class="card" style="margin-top:18px"><h3>Bài thi gần đây</h3>${recent.length?`<div class="cards">${recent.map(r=>`<div class="card"><b>${r.percentage}%</b><p>${r.score}/${r.total} câu đúng</p><small>${new Date(r.at).toLocaleString()}</small></div>`).join("")}</div>`:`<div class="empty">Chưa hoàn thành bài thi nào.</div>`}</div></section>`;
}
function review(){
  const p=progress();let set=questions.filter(q=>p.incorrect.includes(q.id)||p.bookmarks.includes(q.id));
  if(!set.length)return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Ôn lại đáp án</div><h2>Trung tâm ôn tập</h2></div></div><div class="empty"><h3>Chưa có gì để ôn</h3><p>Câu trả lời sai và câu đã đánh dấu sẽ xuất hiện ở đây.</p><a class="btn btn-primary" href="#questions">Luyện câu hỏi</a></div></section>`;
  quizSet=set;quizIndex=0;return questionsPage();
}
function about(){
  return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Nguồn và ghi nhận</div><h2>Giới thiệu dự án</h2></div></div><div class="cards"><article class="card"><h3>Nguồn gốc</h3><p>Nền tảng này lưu giữ và sắp xếp lại kho tài liệu công khai.</p><a class="btn btn-outline" href="https://github.com/minhmchn/SWE201c" target="_blank" rel="noreferrer">Mở GitHub repository</a></article><article class="card"><h3>Nội dung đã xác minh</h3><p>Câu hỏi được trích từ tài liệu môn học. Mỗi đáp án giữ nguồn tham chiếu và chỉ được đánh dấu xác minh khi đối chiếu được với tài liệu.</p></article><article class="card"><h3>Chạy cục bộ</h3><pre>npm start</pre><p>Mở <b>http://localhost:3000</b></p></article></div></section>`;
}

const memoryNotes = [
  {
    topic: "Development Models",
    title: "Mô hình phát triển",
    points: [
      "Waterfall: tuần tự, hợp khi yêu cầu rõ và ít thay đổi; thay đổi muộn rất tốn kém.",
      "Incremental: chia hệ thống thành phần, giao từng phần chạy được; phù hợp ngân sách hạn chế và hệ thống legacy.",
      "Iterative: lặp để làm rõ yêu cầu và thiết kế; Agile là hướng thích nghi, phản hồi nhanh.",
      "V-model: nhấn mạnh kiểm chứng/xác nhận tương ứng ở từng pha; hợp hệ thống cần độ tin cậy cao."
    ],
    tip: "Chọn mô hình theo 3 nhóm tiêu chí: đặc điểm yêu cầu, đội phát triển và mức tham gia của người dùng."
  },
  {
    topic: "Requirements",
    title: "Yêu cầu",
    points: [
      "Functional requirement: hệ thống phải làm gì, gắn với actor và luồng nghiệp vụ.",
      "Non-functional requirement: hệ thống phải như thế nào (performance, security, usability, reliability).",
      "User requirement dùng ngôn ngữ người dùng; system specification dùng ngôn ngữ hệ thống, chi tiết và kiểm chứng được.",
      "User story có dạng: As a <role>, I want <goal> so that <benefit>."
    ],
    tip: "Mỗi yêu cầu nên có chủ thể, hành động và tiêu chí đo được; tránh gộp nhiều chức năng vào một câu."
  },
  {
    topic: "WRSPM",
    title: "WRSPM",
    points: [
      "W = World assumptions: giả định về môi trường.",
      "R = Requirements: điều người dùng cần.",
      "S = Specification: đặc tả hệ thống phải làm.",
      "P = Program: chương trình hiện thực; M = Machine: nền tảng chạy.",
      "Mục tiêu: bảo đảm specification thỏa requirements trong bối cảnh world assumptions."
    ],
    tip: "Nhớ thứ tự W → R → S → P → M và câu hỏi kiểm tra: specification có thỏa requirement không?"
  },
  {
    topic: "Architecture",
    title: "Kiến trúc phần mềm",
    points: [
      "Kiến trúc phân chia hệ thống thành subsystem và xác định quan hệ giữa chúng.",
      "Pipe-and-filter: dữ liệu chảy qua các filter tuần tự; hợp xử lý luồng dữ liệu.",
      "Client-server: client gửi yêu cầu, server cung cấp dịch vụ; hợp ứng dụng mạng.",
      "Blackboard: nhiều nguồn tri thức cùng đọc/ghi trên một kho dữ liệu chung.",
      "Quality attributes: performance, reliability, testability, security, usability."
    ],
    tip: "Chọn kiểu kiến trúc theo cách dữ liệu và điều khiển di chuyển, không theo tên công nghệ."
  },
  {
    topic: "Modularity",
    title: "Tính mô-đun",
    points: [
      "Cohesion: mức độ các phần bên trong module cùng phục vụ một mục tiêu; càng cao càng tốt.",
      "Coupling: mức độ phụ thuộc giữa các module; càng thấp càng tốt.",
      "Information hiding: che giấu chi tiết hiện thực sau giao diện công khai.",
      "Data encapsulation: đóng gói dữ liệu và thao tác trên dữ liệu.",
      "Phân loại cohesion: functional > sequential > communicational > temporal > logical > coincidental."
    ],
    tip: "Công thức dễ nhớ: high cohesion, low coupling, rõ interface, giấu implementation."
  },
  {
    topic: "Testing",
    title: "Kiểm thử",
    points: [
      "Test data đi vào cả system under test và oracle.",
      "Fault/error/failure: lỗi tiềm ẩn trong code, trạng thái sai khi chạy và hành vi quan sát được sai.",
      "Black-box: dựa trên hành vi quan sát và kỳ vọng người dùng; white-box: dựa trên cấu trúc bên trong.",
      "Verification: làm đúng đặc tả; validation: làm đúng nhu cầu người dùng.",
      "Acceptance test, regression test, usability test và exploratory test phục vụ các mục tiêu khác nhau."
    ],
    tip: "Phân biệt verification/validation và fault/error/failure là dạng câu hỏi rất dễ mất điểm."
  },
  {
    topic: "Process Models",
    title: "Mô hình quy trình",
    points: [
      "Predictive (plan-driven) phù hợp khi yêu cầu ổn định; adaptive phù hợp khi yêu cầu thay đổi.",
      "Unified Process: iterative, incremental, use-case driven, architecture-centric.",
      "Spiral: lặp theo vòng, nhấn mạnh phân tích rủi ro.",
      "Incremental delivery giảm rủi ro tích hợp và cho phép phản hồi sớm."
    ],
    tip: "Trong đề PE, luôn phân tích requirements + team + user involvement trước khi kết luận mô hình."
  },
  {
    topic: "Agile",
    title: "Agile",
    points: [
      "4 giá trị: cá nhân và tương tác; phần mềm chạy được; hợp tác với khách hàng; phản hồi thay đổi.",
      "Sprint ngắn, backlog ưu tiên, review/demo và retrospective.",
      "Definition of Done nên gồm kiểm thử tự động và CI nếu đội chưa quen.",
      "Agile không xóa bỏ ràng buộc; phải điều chỉnh planning, estimation và tracking."
    ],
    tip: "Khi đề nói 'manager yêu cầu Agile', hãy trả lời cả lý do phù hợp và ràng buộc cần quản lý."
  },
  {
    topic: "Scrum & XP",
    title: "Scrum và XP",
    points: [
      "Scrum: Product Owner, Scrum Master, Development Team; Sprint, Daily Scrum, Sprint Review, Retrospective.",
      "Product Backlog, Sprint Backlog, Increment là ba artifact chính.",
      "XP: pair programming, test-driven development, continuous integration, small releases, refactoring.",
      "Scrum quản lý quy trình; XP tập trung vào kỹ thuật và chất lượng code."
    ],
    tip: "Phân biệt artifact của Scrum với thực hành kỹ thuật của XP."
  },
  {
    topic: "Lean & Kanban",
    title: "Lean và Kanban",
    points: [
      "Lean: tối đa hóa giá trị, loại bỏ waste, tối ưu value stream, học nhanh.",
      "Kanban: trực quan hóa công việc, giới hạn WIP, quản lý luồng, đo lead time.",
      "Pull system: làm theo năng lực thay vì đẩy việc quá tải.",
      "Lean phù hợp startup vì trì hoãn cam kết và học từ phản hồi thực tế."
    ],
    tip: "Nhớ 3 nguyên tắc Kanban: visualize, limit WIP, measure flow."
  },
  {
    topic: "Design Patterns & Principles",
    title: "Design patterns và nguyên lý thiết kế",
    points: [
      "SOLID: Single responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion.",
      "Creational patterns: Factory, Singleton, Builder...",
      "Structural patterns: Adapter, Decorator, Facade...",
      "Behavioral patterns: Observer, Strategy, Command...",
      "Nguyên lý quan trọng: lập trình theo interface, ưu tiên composition hơn inheritance."
    ],
    tip: "Đừng học thuộc tên pattern; hãy nhớ vấn đề mà pattern giải quyết."
  },
  {
    topic: "Object-Oriented Paradigm",
    title: "Lập trình hướng đối tượng",
    points: [
      "4 trụ cột: encapsulation, abstraction, inheritance, polymorphism.",
      "Class là khuôn mẫu; object là thực thể cụ thể.",
      "Inheritance tái sử dụng nhưng tăng coupling; composition thường linh hoạt hơn.",
      "Polymorphism cho phép cùng interface, nhiều cách hiện thực."
    ],
    tip: "Phân biệt overloading (cùng tên, khác tham số) và overriding (ghi đè phương thức lớp cha)."
  },
  {
    topic: "Deployment",
    title: "Triển khai",
    points: [
      "Kế hoạch triển khai gồm môi trường vật lý, các bước thực hiện, khu vực rủi ro và phục hồi.",
      "Rollback: đảo ngược thao tác để quay về trạng thái chạy được trước đó.",
      "Cutover: hot failover, warm standby, cold backup.",
      "Recovery plan cần được kiểm thử trước khi phát hành."
    ],
    tip: "Đừng nhầm rollback (quay lui) với recovery (phục hồi sau sự cố)."
  },
  {
    topic: "General Software Engineering",
    title: "Tổng hợp",
    points: [
      "Đọc kỹ câu hỏi để xác định yêu cầu chức năng, phi chức năng hay ràng buộc.",
      "Với đề PE, luôn bám case study: actor, mục tiêu, ràng buộc và bối cảnh đội dự án.",
      "Khi viết user story, nêu đủ role, goal và benefit.",
      "Khi vẽ story map, cần ít nhất 3 cấp: backbone, bước nghiệp vụ, task chi tiết."
    ],
    tip: "Nếu đề hỏi 'vì sao chọn mô hình', hãy trả lời theo 3 tiêu chí: requirements, team, user involvement."
  }
];

function memoryPage(){
  return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Ôn nhanh trước khi thi</div><h2>Điểm cần nhớ</h2><p>Tổng hợp các ý chính theo chủ đề. Mở từng thẻ để đọc nhanh trước khi luyện đề hoặc thi thử.</p></div></div>
    <div class="memory-grid">${memoryNotes.map(note=>`<article class="card memory-card">
      <h3>${escapeHtml(note.title)}</h3>
      <ul>${note.points.map(point=>`<li>${escapeHtml(point)}</li>`).join("")}</ul>
      <details class="study-section"><summary>Mẹo làm bài</summary><p>${escapeHtml(note.tip)}</p></details>
    </article>`).join("")}</div></section>`;
}

let visionImages = [];
let visionIndex = -1;
let visionViewer = null;
let visionAnswers = null;
let visionLoading = false;
let visionRequestId = 0;
let overlayEnabled = true;
let toastTimer;
let solvedRequestId = 0;
let examCatalogPromise = null;
let customExamEntries = [];
let currentStudyExam = null;
let activeStudyIndex = 0;
let pendingStudyExamId = "";

function visionUnavailable(){
  return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Tính năng đã tắt</div><h2>Phân tích ảnh không khả dụng trên bản web</h2></div></div><div class="empty"><h3>Chế độ học tĩnh</h3><p>Bản web chỉ phục vụ dữ liệu JSON tĩnh và không phụ thuộc API key. Tính năng phân tích ảnh bằng AgentRouter chỉ có trong bản desktop cục bộ.</p><a class="btn btn-primary" href="#solved">Mở thư viện đề</a></div></section>`;
}

function visionPage(){
  return `<section class="container">
    <div class="section-heading"><div><div class="eyebrow">Phân tích ảnh AI</div><h2>Phân tích ảnh đề SWE201c</h2><p>Chọn ảnh đề, phóng to để kiểm tra và yêu cầu trích xuất đáp án.</p></div></div>
    <div class="vision-layout">
      <div class="vision-main card">
        <div class="vision-controls">
          <button class="btn btn-outline" id="vision-prev" type="button" disabled>Ảnh trước</button>
          <select id="vision-select" aria-label="Chọn ảnh đề" disabled><option>Đang tải ảnh...</option></select>
          <button class="btn btn-outline" id="vision-next" type="button" disabled>Ảnh tiếp</button>
        </div>
        <div class="viewer-stage"><img id="vision-image" alt="Trang đề SWE201c đã chọn" hidden></div>
        <p id="vision-empty" class="empty">Đang tải ảnh đề...</p>
        <div class="vision-actions"><button class="btn btn-primary" id="vision-solve" type="button" disabled>Phân tích ảnh này</button></div>
      </div>
      <aside class="card vision-info"><h3>Phân tích ảnh</h3><p>AI trích xuất các lựa chọn đáp án từ ảnh đã chọn. Dùng điều khiển của trình xem ảnh để phóng to và di chuyển.</p><p id="vision-status" aria-live="polite">Đang chờ chọn ảnh.</p></aside>
    </div>
  </section>`;
}

function solvedExamsPage(){
  return `<section class="study-shell">
    <aside id="study-sidebar" class="study-sidebar" aria-label="Danh sách đề">
      <div class="sidebar-brand"><span>SWE201C</span><h1>Thư viện đề thi</h1><strong>Study Library</strong></div>
      <p class="study-only-note">Các bộ PE chỉ để học, không có đồng hồ hay nộp bài.</p>
      <div class="sidebar-search"><input id="solved-exam-search" type="search" placeholder="Tìm đề trong danh mục"><select id="solved-exam-type" aria-label="Lọc loại đề"><option value="all">Tất cả</option><option value="theory">Lý thuyết</option><option value="pe">PE</option><option value="quiz">Quiz</option></select></div>
      <p id="solved-exam-status" aria-live="polite">Đang tải danh mục...</p>
      <nav id="solved-exam-list" class="sidebar-list"></nav>
    </aside>
    <main class="study-main">
      <div class="mobile-study-tabs" role="tablist" aria-label="Chế độ xem">
        <button type="button" data-mobile-tab="source" class="active" role="tab">Đề</button>
        <button type="button" data-mobile-tab="answer" role="tab">Giải</button>
      </div>
      <article id="solved-exam-detail" class="study-detail hidden" aria-live="polite">
        <div class="study-empty">Chọn một đề ở sidebar để bắt đầu.</div>
      </article>
      <footer class="study-footer">
        <button class="btn btn-outline" id="study-footer-prev" type="button" disabled>← Đề trước</button>
        <div class="study-footer-progress"><span id="study-footer-progress-text">Chưa chọn đề</span><div class="study-progress-track"><span id="study-footer-progress-bar"></span></div></div>
        <button class="btn btn-primary" id="study-footer-next" type="button" disabled>Đề tiếp →</button>
      </footer>
    </main>
  </section>`;
}

function isSolvedExamEntry(entry){
  return entry && typeof entry.exam_name==="string" &&
    (entry.exam_type==="PE"||entry.exam_type==="FE") &&
    typeof entry.file==="string" && /^solved-exams\/[a-zA-Z0-9._-]+\.json$/.test(entry.file);
}

function isCustomExamEntry(entry){
  return entry && typeof entry.examId==="string" &&
    typeof entry.examTitle==="string" &&
    /^data\/exams\/[a-zA-Z0-9._-]+\.json$/.test(entry.path||"");
}

async function getExamCatalog(){
  if(!examCatalogPromise){
    examCatalogPromise=fetch("/data/index.json").then(response=>{
      if(!response.ok)throw new Error(`Không tải được danh sách đề (${response.status}).`);
      return response.json();
    }).then(entries=>{
      if(!Array.isArray(entries))throw new Error("Danh sách đề phải là một mảng.");
      return entries.filter(isCustomExamEntry);
    }).catch(error=>{
      examCatalogPromise=null;
      throw error;
    });
  }
  return examCatalogPromise;
}

function examSourceLabel(sourceType){
  return ({image:"Ảnh",pdf:"PDF",docx:"DOCX",txt:"TXT",html:"HTML"})[sourceType]||"Không rõ nguồn";
}

function renderExamCatalogCards(entries,term="",sourceType="all"){
  const normalized=term.trim().toLocaleLowerCase();
  const filtered=entries.filter(entry=>
    (!normalized||entry.examTitle.toLocaleLowerCase().includes(normalized)) &&
    (sourceType==="all"||entry.sourceType===sourceType||(sourceType==="text"&&["txt","html"].includes(entry.sourceType)))
  );
  if(!filtered.length)return '<p class="empty">Không tìm thấy đề phù hợp.</p>';
  return filtered.map(entry=>{
    const answerLabel=entry.hasAnswerKey
      ? (entry.hasAiSuggestedAnswers?"Có đáp án nguồn · một số AI đề xuất":"Có đáp án nguồn")
      : "AI đề xuất";
    const pointLabel=Number.isFinite(entry.totalPoints)?`${entry.totalPoints} điểm`:"Chưa nêu điểm";
    const statusLabel=entry.status==="incomplete"?"Nguồn chưa đầy đủ":entry.status==="partial"?"Chỉ trích xuất được một phần":"";
    const incomplete=statusLabel?`<span class="badge warning-badge">${statusLabel}</span>`:"";
    return `<button class="card solved-exam-card" type="button" data-study-exam="${escapeHtml(entry.examId)}">
      <span class="eyebrow">${escapeHtml(examSourceLabel(entry.sourceType))} · ${Number(entry.questionCount)||0} câu</span>
      <strong>${escapeHtml(entry.examTitle)}</strong>
      <span>${pointLabel} · ${escapeHtml(answerLabel)}</span>${incomplete}
    </button>`;
  }).join("");
}

async function loadHomeExamCatalog(){
  const list=app.querySelector("#home-exam-list");
  const status=app.querySelector("#home-exam-status");
  if(!list||!status)return;
  try{
    const entries=await getExamCatalog();
    if((location.hash!==""&&location.hash!=="#home")||!app.querySelector("#home-exam-list"))return;
    list.innerHTML=renderExamCatalogCards(entries);
    status.textContent=`Đã nạp ${entries.length} đề.`;
    const render=()=>{list.innerHTML=renderExamCatalogCards(entries,app.querySelector("#home-exam-search").value,app.querySelector("#home-exam-type").value);};
    app.querySelector("#home-exam-search").addEventListener("input",render);
    app.querySelector("#home-exam-type").addEventListener("change",render);
  }catch(error){
    if((location.hash!==""&&location.hash!=="#home")||!app.querySelector("#home-exam-status"))return;
    status.textContent="Không tải được thư viện đề.";
    showToast(error.message||"Không tải được thư viện đề.");
  }
}

async function loadSolvedExams(){
  try{
    const entries=await getExamCatalog();
    const fullIndex=await fetch("/data/index.json").then(response=>{
      if(!response.ok)throw new Error(`Không tải được danh sách đề (${response.status}).`);
      return response.json();
    });
    const validEntries=fullIndex.filter(isSolvedExamEntry).filter(entry=>
      !entries.some(custom=>custom.examTitle.trim().toLocaleLowerCase()===entry.exam_name.trim().toLocaleLowerCase())
    );
    if(location.hash!=="#solved"||!app.querySelector("#solved-exam-list"))return;
    customExamEntries=entries;
    const list=app.querySelector("#solved-exam-list");
    const status=app.querySelector("#solved-exam-status");
    if(!validEntries.length&&!entries.length){
      status.textContent="Chưa có bộ đề nào.";
      return;
    }
    status.textContent=`Đã nạp ${entries.length+validEntries.length} bộ đề.`;
    const isPe=entry=>/\\bpe\\b|pe\\s|babysitter|fall 2021|retake|summer 2021/i.test(`${entry.examTitle||""} ${entry.exam_name||""}`);
    const render=()=>{
      const term=(app.querySelector("#solved-exam-search")?.value||"").trim().toLocaleLowerCase();
      const sourceType=app.querySelector("#solved-exam-type")?.value||"all";
      const filteredCustom=entries.filter(entry=>(
        (!term||entry.examTitle.toLocaleLowerCase().includes(term)) &&
        (sourceType==="all"||(sourceType==="pe"&&isPe(entry))||(sourceType==="theory"&&!isPe(entry))||(sourceType==="quiz"&&false))
      ));
      const legacy=validEntries.filter(entry=>(
        (!term||entry.exam_name.toLocaleLowerCase().includes(term)) &&
        (sourceType==="all"||(sourceType==="pe"&&isPe(entry))||(sourceType==="theory"&&!isPe(entry)))
      ));
      const legacyPe=legacy.filter(isPe).map(entry=>`<button type="button" class="sidebar-item" data-solved-file="${escapeHtml(entry.file)}"><span class="sidebar-icon">📝</span><span><strong>${escapeHtml(entry.exam_name)}</strong><small>${Number(entry.question_count)||0} câu</small></span></button>`).join("");
      const legacyTheory=legacy.filter(entry=>!isPe(entry)).map(entry=>`<button type="button" class="sidebar-item" data-solved-file="${escapeHtml(entry.file)}"><span class="sidebar-icon">📚</span><span><strong>${escapeHtml(entry.exam_name)}</strong><small>${Number(entry.question_count)||0} câu</small></span></button>`).join("");
      const peItems=filteredCustom.filter(isPe).map(entry=>`<button type="button" class="sidebar-item" data-study-exam="${escapeHtml(entry.examId)}"><span class="sidebar-icon">📝</span><span><strong>${escapeHtml(entry.examTitle.replace(/^Các dạng đề PE[\\\\]/,""))}</strong><small>${Number(entry.questionCount)||0} câu</small></span></button>`).join("");
      const theoryItems=filteredCustom.filter(entry=>!isPe(entry)).map(entry=>`<button type="button" class="sidebar-item" data-study-exam="${escapeHtml(entry.examId)}"><span class="sidebar-icon">📚</span><span><strong>${escapeHtml(entry.examTitle)}</strong><small>${Number(entry.questionCount)||0} câu</small></span></button>`).join("");
      list.innerHTML=`<details open class="sidebar-group"><summary>📝 PE</summary>${peItems}${legacyPe||(!peItems?'<p class="sidebar-empty">Không có đề PE.</p>':"")}</details>
        <details open class="sidebar-group"><summary>📚 Lý thuyết / FE</summary>${theoryItems}${legacyTheory||(!theoryItems?'<p class="sidebar-empty">Không có đề lý thuyết.</p>':"")}</details>
        <details class="sidebar-group"><summary>🎯 Quiz</summary><a class="sidebar-item" href="#questions"><span class="sidebar-icon">🎯</span><span><strong>Ngân hàng câu hỏi</strong><small>284 câu</small></span></a></details>`;
      bindLegacyExamCards(list);
      list.querySelectorAll("[data-study-exam]").forEach(button=>{
        button.addEventListener("click",()=>loadStudyExam(button.dataset.studyExam));
      });
    };
    render();
    app.querySelector("#solved-exam-search").addEventListener("input",render);
    app.querySelector("#solved-exam-type").addEventListener("change",render);
    if(pendingStudyExamId){
      const examId=pendingStudyExamId;
      pendingStudyExamId="";
      await loadStudyExam(examId);
    }
  }catch(error){
    if(location.hash!=="#solved"||!app.querySelector("#solved-exam-status"))return;
    app.querySelector("#solved-exam-status").textContent="Không tải được thư viện đề.";
    showToast(error.message||"Không tải được thư viện đề.");
  }
}

function bindLegacyExamCards(list){
  list.querySelectorAll("[data-solved-file]").forEach(button=>{
    button.addEventListener("click",()=>loadSolvedExam(button.dataset.solvedFile));
  });
}

function answerLetters(answer){
  const values=Array.isArray(answer)?answer:[answer];
  return new Set(values.flatMap(value=>{
    const normalized=String(value).trim().toUpperCase();
    if(/^[A-Z]{2,}$/.test(normalized))return [...normalized];
    return normalized.split(/[^A-Z]+/).filter(Boolean);
  }));
}

function confidenceLabel(confidence){
  return ({high:"cao",medium:"trung bình",low:"thấp"})[confidence] || "chưa rõ";
}

function explanationHtml(explanation){
  if(typeof explanation==="string") return `<p>${escapeHtml(explanation)}</p>`;
  if(!explanation || typeof explanation!=="object") return "";
  const parts=[];
  if(explanation.whyCorrect) parts.push(`<p><b>Vì sao đúng:</b> ${escapeHtml(explanation.whyCorrect)}</p>`);
  if(explanation.whyOthersWrong && typeof explanation.whyOthersWrong==="object"){
    const entries=Object.entries(explanation.whyOthersWrong);
    if(entries.length) parts.push(`<ul>${entries.map(([letter,reason])=>`<li><b>${escapeHtml(letter)}:</b> ${escapeHtml(reason)}</li>`).join("")}</ul>`);
  }
  if(explanation.keyConcept) parts.push(`<p><b>Khái niệm chính:</b> ${escapeHtml(explanation.keyConcept)}</p>`);
  if(explanation.memoryTip) parts.push(`<p><b>Mẹo nhớ:</b> ${escapeHtml(explanation.memoryTip)}</p>`);
  return parts.join("");
}

function solvedExamHeader(exam, type){
  const warnings=Array.isArray(exam.warnings)&&exam.warnings.length
    ? `<details class="study-section exam-warnings"><summary>Cảnh báo khi trích xuất (${exam.warnings.length})</summary><ul>${exam.warnings.map(w=>`<li>${escapeHtml(w)}</li>`).join("")}</ul></details>`
    : "";
  return `<div class="solved-exam-head"><div><span class="eyebrow">${type==="PE"?"Đề PE · chỉ để học":"Đề FE · có đáp án"}</span><h2>${escapeHtml(exam.exam_name||"Đề đã giải")}</h2>
    <p>${exam.questions.length} câu${exam.source?` · Nguồn: ${escapeHtml(exam.source)}`:""}</p></div></div>${warnings}`;
}

function renderFeSolvedExam(exam){
  return exam.questions.map((question,index)=>{
    const answers=answerLetters(question.answer);
    const options=Array.isArray(question.options)?question.options:[];
    return `<section class="solved-question">
      <h3>Câu ${index+1}: ${escapeHtml(question.question||question.text||"")}</h3>
      ${question.code?`<pre><code>${escapeHtml(question.code)}</code></pre>`:""}
      <ul>${options.map(option=>{
        const label=String(option).match(/^\s*([A-Z]+)[.)]\s*/i)?.[1]?.toUpperCase();
        const correct=label?answers.has(label):answers.has(String(option).trim().toUpperCase());
        return `<li class="solved-option ${correct?"correct":""}">${escapeHtml(option)}${correct?` <strong>✓ Đúng</strong>`:""}</li>`;
      }).join("")}</ul>
      <p class="solved-answer"><b>Đáp án:</b> ${escapeHtml(Array.isArray(question.answer)?question.answer.join(", "):question.answer||"")}</p>
      ${question.explanation?`<div class="solved-explanation ${explanationsVisible()?"":"hidden"}" data-explanation-text>${explanationHtml(question.explanation)}</div><button class="btn btn-outline" type="button" data-toggle-explanation>${explanationsVisible()?"Ẩn giải thích":"Hiện giải thích"}</button>`:""}
      ${question.parseWarning?`<p class="parse-warning"><b>Cảnh báo:</b> ${escapeHtml(question.parseWarning)}</p>`:""}
    </section>`;
  }).join("");
}

function renderPeSolvedExam(exam){
  const scenario=exam.scenario?`<article class="card solved-scenario"><h3>Bối cảnh</h3>${exam.scenario.context.map(paragraph=>`<p>${escapeHtml(paragraph)}</p>`).join("")}</article>`:"";
  const questions=exam.questions.map(question=>{
    const solution=question.solution||{};
    const steps=Array.isArray(solution.steps)?solution.steps:[];
    return `<section class="solved-question pe-question">
      <div class="pe-question-head"><span class="badge">Câu ${question.number||""}</span><span class="badge subtle">${escapeHtml(question.topic||"")}</span><span class="badge subtle">Độ tin cậy: ${confidenceLabel(question.confidence)}</span></div>
      <h3>${escapeHtml(question.question||question.text||"")}</h3>
      ${question.parseWarning?`<p class="parse-warning"><b>Cảnh báo:</b> ${escapeHtml(question.parseWarning)}</p>`:""}
      <details class="study-section"><summary>Các bước giải</summary><ol>${steps.map(step=>`<li><b>${escapeHtml(step.title)}:</b> ${escapeHtml(step.detail)}</li>`).join("")}</ol></details>
      <details class="study-section"><summary>Đáp án cuối cùng</summary><p>${escapeHtml(solution.finalAnswer||"")}</p></details>
      ${solution.mermaid?`<details class="study-section"><summary>Sơ đồ Mermaid</summary><pre class="mermaid">${escapeHtml(solution.mermaid)}</pre></details>`:""}
      ${solution.code?`<details class="study-section"><summary>Code minh họa${solution.codeLanguage?` (${escapeHtml(solution.codeLanguage)})`:""}</summary><pre><code>${escapeHtml(solution.code)}</code></pre></details>`:""}
      <details class="study-section"><summary>Điểm cần nhớ</summary><ul>${(question.keyPoints||[]).map(point=>`<li>${escapeHtml(point)}</li>`).join("")}</ul></details>
      <details class="study-section"><summary>Lỗi thường gặp</summary><ul>${(question.commonMistakes||[]).map(point=>`<li>${escapeHtml(point)}</li>`).join("")}</ul></details>
      <details class="study-section"><summary>Nguồn đáp án</summary><p>${escapeHtml(question.answerSource||"Không rõ")}</p>${question.duplicateGroup?`<p>Nhóm trùng: ${escapeHtml(question.duplicateGroup)} · xuất hiện ${question.occurrences||1} lần.</p>`:""}</details>
    </section>`;
  }).join("");
  return `${scenario}<div class="pe-question-list">${questions}</div>`;
}

function renderSolvedExam(exam){
  const detail=app.querySelector("#solved-exam-detail");
  detail.classList.remove("study-exam-detail");
  const type=exam.exam_type||(exam.questions.some(question=>question.type==="essay")?"PE":"FE");
  const body=type==="PE"?renderPeSolvedExam(exam):renderFeSolvedExam(exam);
  detail.innerHTML=`${solvedExamHeader(exam,type)}${body||'<p class="empty">Không có câu hỏi nào được trích xuất.</p>'}`;
  detail.classList.remove("hidden");
}

async function loadSolvedExam(file){
  if(!/^solved-exams\/[a-zA-Z0-9._-]+\.json$/.test(file||""))return;
  const requestId=++solvedRequestId;
  const detail=app.querySelector("#solved-exam-detail");
  detail.innerHTML="<p>Đang tải đề...</p>";
  detail.classList.remove("hidden");
  try{
    const response=await fetch(`/data/${file}`);
    if(!response.ok)throw new Error(`Không tải được đề (${response.status}).`);
    const exam=await response.json();
    if(!Array.isArray(exam.questions)||exam.questions.some(question=>!question||typeof question!=="object")) {
      throw new Error("Dữ liệu đề không hợp lệ.");
    }
    if(location.hash==="#solved"&&requestId===solvedRequestId)renderSolvedExam(exam);
  }catch(error){
    if(location.hash!=="#solved"||requestId!==solvedRequestId)return;
    detail.innerHTML="<p>Không tải được đề này.</p>";
    showToast(error.message||"Không tải được đề này.");
  }
}

function markdownHtml(markdown){
  if(!window.marked||!window.DOMPurify)throw new Error("Không tải được thư viện Markdown.");
  return window.DOMPurify.sanitize(window.marked.parse(String(markdown||"")));
}

function studyQuestionKey(exam,question){
  return `${exam.examId}:q${question.number}`;
}

function updateStudyProgress(exam){
  const progress=studyProgress();
  const prefix=`${exam.examId}:q`;
  const viewed=progress.viewedQuestions.filter(key=>key.startsWith(prefix)).length;
  const count=exam.questions.length;
  const counter=app.querySelector("#study-view-progress");
  if(counter)counter.textContent=`Đã xem ${Math.min(viewed,count)} / ${count} câu`;
  const bar=app.querySelector("#study-progress-bar");
  if(bar)bar.style.width=`${count?Math.min(viewed,count)/count*100:0}%`;
  const footerText=document.querySelector("#study-footer-progress-text");
  const footerBar=document.querySelector("#study-footer-progress-bar");
  if(footerText)footerText.textContent=`Đã xem ${Math.min(viewed,count)} / ${count} câu · ${count?Math.round(Math.min(viewed,count)/count*100):0}%`;
  if(footerBar)footerBar.style.width=`${count?Math.min(viewed,count)/count*100:0}%`;
  app.querySelectorAll("[data-study-question]").forEach((section,index)=>{
    const question=exam.questions[index];
    if(!question)return;
    const key=studyQuestionKey(exam,question);
    section.classList.toggle("viewed",progress.viewedQuestions.includes(key));
    const button=section.querySelector("[data-mark-study-hard]");
    if(button){
      const hard=progress.hardQuestions.includes(key);
      button.classList.toggle("on",hard);
      button.setAttribute("aria-pressed",String(hard));
      button.textContent=hard?"Đã đánh dấu khó":"Đánh dấu khó";
    }
  });
}

function markStudyQuestionViewed(index){
  if(!currentStudyExam)return;
  const question=currentStudyExam.questions[index];
  if(!question)return;
  const progress=studyProgress();
  const key=studyQuestionKey(currentStudyExam,question);
  if(!progress.viewedQuestions.includes(key)){
    progress.viewedQuestions.push(key);
    storage.set(STUDY_PROGRESS_KEY,progress);
  }
  updateStudyProgress(currentStudyExam);
}

function sourceImageMarkup(exam,filenames){
  const allowed=new Set(Array.isArray(exam.sourceFiles)?exam.sourceFiles.map(String):[]);
  const safeFiles=[...new Set(filenames.map(filename=>String(filename).split(/[\\/]/).pop()))].filter(name=>
    allowed.has(name)&&/\.(png|jpe?g|webp)$/i.test(name)
  );
  if(!safeFiles.length)return "";
  return `<div class="source-image-grid">${safeFiles.map(filename=>`<a href="/exam-sources/${encodeURIComponent(exam.examId)}/${encodeURIComponent(filename)}" target="_blank" rel="noreferrer"><img loading="lazy" src="/exam-sources/${encodeURIComponent(exam.examId)}/${encodeURIComponent(filename)}" alt="Ảnh đề ${escapeHtml(exam.examTitle)}: ${escapeHtml(filename)}"><span>${escapeHtml(filename)}</span></a>`).join("")}</div>`;
}

function renderStudyExam(exam){
  const detail=app.querySelector("#solved-exam-detail");
  currentStudyExam=exam;
  activeStudyIndex=0;
  const entry=customExamEntries.find(item=>item.examId===exam.examId);
  const totalPoints=Number.isFinite(entry?.totalPoints)?entry.totalPoints:
    (exam.questions.every(question=>Number.isFinite(question.points))?exam.questions.reduce((sum,question)=>sum+question.points,0):null);
  const savedAt=entry?.solvedAt||exam.scrapedAt;
  const sources=Array.isArray(exam.sourceFiles)?exam.sourceFiles.filter(name=>/\.(png|jpe?g|webp)$/i.test(String(name))):[];
  const sourceImages=sources.length?`<details class="study-section source-images"><summary>Ảnh gốc của đề (${sources.length})</summary>${sourceImageMarkup(exam,sources)}</details>`:"";
  const statusWarning=entry?.statusReason?`<p class="parse-warning">${escapeHtml(entry.statusReason)}</p>`:"";
  const questions=exam.questions.map((question,index)=>{
    const number=Number.isInteger(question.number)?question.number:index+1;
    const answerSource=question.answerSource==="from_exam"?"Có trong đề/đáp án nguồn":question.answerSource==="skipped"?"Đã bỏ qua":"Đáp án do AI đề xuất";
    const points=Number.isFinite(question.points)?`${question.points} điểm`:"Chưa nêu điểm";
    const questionImages=Array.isArray(question.images)?sourceImageMarkup(exam,question.images):"";
    const diagram=typeof question.diagram==="string"&&question.diagram.trim()?`<details class="study-section"><summary>Sơ đồ Mermaid</summary><pre class="mermaid">${escapeHtml(question.diagram)}</pre></details>`:"";
    return `<section class="study-question" data-study-question="${index}" id="study-question-${index}">
      <header class="study-question-header"><div><span class="badge">Câu ${number}</span><span class="badge subtle">${escapeHtml(points)}</span><span class="badge subtle">${escapeHtml(question.type||"")}</span></div><button class="btn btn-outline" type="button" data-mark-study-hard>Đánh dấu khó</button></header>
      <h3>${escapeHtml(question.content||"")}</h3>
      ${questionImages}
      ${question.explanation?`<details class="study-section" open><summary>Ghi chú</summary>${markdownHtml(question.explanation)}</details>`:""}
      <div class="study-answer hidden" data-study-answer>${markdownHtml(question.answer||"")}</div>
      ${diagram}
      <p class="answer-source"><small>${escapeHtml(answerSource)}</small></p>
      ${question.notes?`<p class="exam-note">${escapeHtml(question.notes)}</p>`:""}
      <button class="btn btn-outline" type="button" data-toggle-study-answer aria-expanded="false">Hiện đáp án</button>
    </section>`;
  }).join("");
  detail.classList.add("study-exam-detail","study-split-view");
  detail.innerHTML=`<div class="split-panel source-panel" data-mobile-panel="source">
      <header class="panel-header"><div><span class="eyebrow">Đề gốc</span><h2>${escapeHtml(exam.examTitle)}</h2></div><button class="btn btn-outline" type="button" id="source-fullscreen">Xem full ảnh</button></header>
      ${statusWarning}<div class="source-score-list">${exam.questions.map((question,index)=>`<div><span>Câu ${index+1}</span><b>${Number.isFinite(question.points)?`${question.points}đ`:"?"}</b></div>`).join("")}</div>
      ${sourceImages}<div class="source-original-content">${exam.questions.map((question,index)=>`<article><h3>Câu ${index+1} (${Number.isFinite(question.points)?`${question.points} điểm`:"chưa nêu điểm"})</h3><p>${escapeHtml(question.content||"")}</p></article>`).join("")}</div>
    </div>
    <div class="split-resizer" id="split-resizer" role="separator" aria-orientation="vertical" tabindex="0"></div>
    <div class="split-panel answer-panel" data-mobile-panel="answer">
      <header class="panel-header"><div><span class="eyebrow">${escapeHtml(examSourceLabel(exam.sourceType))} · ${exam.questions.length} câu · ${Number.isFinite(totalPoints)?`${totalPoints} điểm`:"chưa nêu tổng điểm"}</span><h2>Giải chi tiết</h2></div><div class="study-panel-actions"><button class="btn btn-outline" type="button" id="study-previous" disabled>Câu trước</button><button class="btn btn-outline" type="button" id="study-next" ${exam.questions.length<2?"disabled":""}>Câu tiếp</button><button class="btn btn-outline" type="button" id="toggle-all-study-answers">Hiện tất cả đáp án</button><button class="btn btn-outline" type="button" id="reset-study-progress">Reset tiến độ</button></div></header>
      <div class="study-progress"><div class="study-progress-label"><span id="study-view-progress"></span></div><div class="study-progress-track"><span id="study-progress-bar"></span></div></div>
      <div class="study-question-list">${questions||'<p class="empty">Không có câu hỏi nào.</p>'}</div>
    </div>`;
  detail.classList.remove("hidden");
  updateStudyProgress(exam);
  detail.querySelectorAll("[data-study-question]").forEach(section=>{
    section.addEventListener("mouseenter",()=>markStudyQuestionViewed(Number(section.dataset.studyQuestion)),{once:true});
  });
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(items=>{
      items.forEach(item=>{if(item.isIntersecting)markStudyQuestionViewed(Number(item.target.dataset.studyQuestion));});
    },{threshold:0.25});
    detail.querySelectorAll("[data-study-question]").forEach(section=>observer.observe(section));
  }
  renderMermaidDiagrams(detail);
  setupStudySplitInteractions(detail,exam);
}

function setupStudySplitInteractions(detail,exam){
  const resizer=detail.querySelector("#split-resizer");
  if(resizer){
    let dragging=false;
    resizer.addEventListener("pointerdown",event=>{
      dragging=true;
      resizer.setPointerCapture(event.pointerId);
    });
    resizer.addEventListener("pointermove",event=>{
      if(!dragging)return;
      const rect=detail.getBoundingContentRect?.()||detail.getBoundingClientRect();
      const leftPct=Math.max(28,Math.min(62,(event.clientX-rect.left)/rect.width*100));
      detail.style.gridTemplateColumns=`${leftPct}% 8px minmax(0,1fr)`;
    });
    resizer.addEventListener("pointerup",()=>{dragging=false});
  }
  const fullscreen=detail.querySelector("#source-fullscreen");
  fullscreen?.addEventListener("click",()=>{
    const image=detail.querySelector(".source-image-grid img");
    if(image)window.open(image.src,"_blank","noopener,noreferrer");
  });
  document.querySelectorAll("[data-mobile-tab]").forEach(button=>{
    button.onclick=()=>{
      document.querySelectorAll("[data-mobile-tab]").forEach(tab=>tab.classList.toggle("active",tab===button));
      detail.dataset.mobileView=button.dataset.mobileTab;
    };
  });
  const prev=document.querySelector("#study-footer-prev");
  const next=document.querySelector("#study-footer-next");
  if(prev&&next){
    prev.disabled=true;
    next.disabled=exam.questions.length<2;
  }
  const catalogIndex=customExamEntries.findIndex(entry=>entry.examId===exam.examId);
  const footerPrev=document.querySelector("#study-footer-prev");
  const footerNext=document.querySelector("#study-footer-next");
  if(footerPrev)footerPrev.disabled=catalogIndex<=0;
  if(footerNext)footerNext.disabled=catalogIndex<0||catalogIndex>=customExamEntries.length-1;
}

async function loadStudyExam(examId){
  const entry=customExamEntries.find(item=>item.examId===examId);
  if(!entry)return;
  document.querySelector("#study-sidebar")?.classList.remove("open");
  document.querySelector("#sidebar-mobile-toggle")?.setAttribute("aria-expanded","false");
  const requestId=++solvedRequestId;
  const detail=app.querySelector("#solved-exam-detail");
  detail.classList.remove("hidden");
  detail.classList.remove("study-exam-detail");
  detail.innerHTML="<p>Đang tải đề...</p>";
  try{
    const response=await fetch(`/${entry.path}`);
    if(!response.ok)throw new Error(`Không tải được đề (${response.status}).`);
    const exam=await response.json();
    if(exam.examId!==entry.examId||!Array.isArray(exam.questions)||exam.questions.some(question=>!question||typeof question!=="object")){
      throw new Error("Dữ liệu đề không hợp lệ.");
    }
    if(location.hash==="#solved"&&requestId===solvedRequestId)renderStudyExam(exam);
  }catch(error){
    if(location.hash!=="#solved"||requestId!==solvedRequestId)return;
    detail.innerHTML="<p>Không tải được đề này.</p>";
    showToast(error.message||"Không tải được đề này.");
  }
}

function showToast(message){
  const toast=document.querySelector("#toast");
  toast.textContent=message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.add("hidden"),5000);
}

let mermaidLoadingPromise=null;
function ensureMermaid(){
  if(window.mermaid)return Promise.resolve(window.mermaid);
  if(mermaidLoadingPromise)return mermaidLoadingPromise;
  mermaidLoadingPromise=new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    script.src="/vendor/mermaid.min.js";
    script.onload=()=>{
      window.mermaid.initialize({startOnLoad:false,securityLevel:"strict",theme:"neutral"});
      resolve(window.mermaid);
    };
    script.onerror=()=>reject(new Error("Không tải được thư viện sơ đồ Mermaid."));
    document.head.appendChild(script);
  }).catch(error=>{mermaidLoadingPromise=null;throw error;});
  return mermaidLoadingPromise;
}

let mermaidErrorShown=false;
async function renderMermaidDiagrams(scope=app){
  const nodes=[...scope.querySelectorAll(".mermaid")].filter(node=>!node.dataset.processed&&node.offsetParent!==null);
  if(!nodes.length)return;
  try{
    const mermaid=await ensureMermaid();
    await mermaid.run({nodes});
  }catch{
    if(!mermaidErrorShown){mermaidErrorShown=true;showToast("Không tải được thư viện sơ đồ. Nội dung Mermaid vẫn hiển thị dạng văn bản.");}
  }
}

function updateAnswerOverlay(){
  const overlay=document.querySelector("#answer-overlay");
  const content=document.querySelector("#answer-overlay-content");
  content.innerHTML=(visionAnswers||[]).map((answer,index)=>`<div class="answer-overlay-line">Câu ${index+1}: ${escapeHtml(answer)}</div>`).join("");
  overlay.classList.toggle("hidden",!overlayEnabled||!visionAnswers?.length);
}

function setVisionImage(index){
  if(index<0||index>=visionImages.length)return;
  visionIndex=index;
  visionAnswers=null;
  updateAnswerOverlay();
  const image=app.querySelector("#vision-image");
  const empty=app.querySelector("#vision-empty");
  const select=app.querySelector("#vision-select");
  select.value=String(index);
  if(visionViewer){visionViewer.destroy();visionViewer=null;}
  image.hidden=false;
  empty.hidden=true;
  image.onload=()=>{
    if(window.Viewer)visionViewer=new window.Viewer(image,{navbar:false,title:false,toolbar:true,movable:true,zoomable:true});
  };
  image.onerror=()=>{empty.textContent="Không thể tải ảnh này.";empty.hidden=false;image.hidden=true;showToast("Không thể tải ảnh đã chọn.");};
  image.src=`/images/${encodeURIComponent(visionImages[index])}`;
  app.querySelector("#vision-status").textContent=visionImages[index];
  app.querySelector("#vision-prev").disabled=index===0;
  app.querySelector("#vision-next").disabled=index===visionImages.length-1;
  app.querySelector("#vision-solve").disabled=false;
}

async function loadVisionImages(){
  const select=app.querySelector("#vision-select");
  const empty=app.querySelector("#vision-empty");
  try{
    const response=await fetch("/api/images");
    if(!response.ok)throw new Error(`Không tải được danh sách ảnh (${response.status}).`);
    const images=await response.json();
    if(!Array.isArray(images)||images.some(name=>typeof name!=="string"))throw new Error("Dữ liệu danh sách ảnh không hợp lệ.");
    if(location.hash!=="#vision"||!app.querySelector("#vision-select"))return;
    visionImages=images;
    select.innerHTML=images.map((name,index)=>`<option value="${index}">${escapeHtml(name)}</option>`).join("");
    select.disabled=!images.length;
    if(!images.length){
      empty.textContent="Không tìm thấy ảnh đề .webp nào trong thư mục ứng dụng.";
      app.querySelector("#vision-status").textContent="Không có ảnh khả dụng.";
      return;
    }
    setVisionImage(0);
  }catch(error){
    if(location.hash!=="#vision"||!app.querySelector("#vision-status"))return;
    empty.textContent="Không thể tải ảnh đề.";
    app.querySelector("#vision-status").textContent="Danh sách ảnh không khả dụng.";
    showToast(error.message||"Không thể tải danh sách ảnh.");
  }
}

async function solveCurrentImage(){
  if(visionIndex<0||visionLoading)return;
  const button=app.querySelector("#vision-solve");
  if(!button)return;
  const selectedIndex=visionIndex;
  const requestId=++visionRequestId;
  visionLoading=true;
  button.disabled=true;
  app.querySelector("#vision-select").disabled=true;
  app.querySelector("#vision-prev").disabled=true;
  app.querySelector("#vision-next").disabled=true;
  button.innerHTML='<span class="spinner" aria-hidden="true"></span> Đang phân tích...';
  app.querySelector("#vision-status").textContent="AI đang phân tích ảnh...";
  try{
    const response=await fetch("/api/solve",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({imageUrl:new URL(`/images/${encodeURIComponent(visionImages[selectedIndex])}`,location.href).href})
    });
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||`Phân tích thất bại (${response.status}).`);
    if(!Array.isArray(result.answers)||result.answers.some(answer=>typeof answer!=="string"))throw new Error("AI trả về định dạng đáp án không hợp lệ.");
    if(location.hash!=="#vision"||selectedIndex!==visionIndex||requestId!==visionRequestId)return;
    visionAnswers=result.answers;
    updateAnswerOverlay();
    app.querySelector("#vision-status").textContent=`Phân tích xong: ${result.answers.length} đáp án.`;
  }catch(error){
    if(location.hash!=="#vision"||requestId!==visionRequestId)return;
    app.querySelector("#vision-status").textContent="Phân tích thất bại.";
    showToast(error.message||"Không thể phân tích ảnh. Hãy kiểm tra API key và kết nối.");
  }finally{
    if(requestId!==visionRequestId)return;
    visionLoading=false;
    const currentButton=app.querySelector("#vision-solve");
    if(currentButton){
      currentButton.disabled=visionIndex<0;
      currentButton.textContent="Phân tích ảnh này";
      app.querySelector("#vision-select").disabled=false;
      app.querySelector("#vision-prev").disabled=visionIndex===0;
      app.querySelector("#vision-next").disabled=visionIndex===visionImages.length-1;
    }
  }
}

window.solveCurrentImage=solveCurrentImage;
window.sweDesktop?.onSolveShortcut(()=>window.solveCurrentImage());
if(window.sweDesktop){
  document.querySelector("#desktop-controls").classList.remove("hidden");
  document.querySelector("#window-minimize").addEventListener("click",()=>window.sweDesktop.minimize());
  document.querySelector("#window-close").addEventListener("click",()=>window.sweDesktop.close());
}
document.querySelector("#overlay-toggle").addEventListener("click",event=>{
  overlayEnabled=!overlayEnabled;
  event.currentTarget.textContent=`Overlay: ${overlayEnabled?"Bật":"Tắt"}`;
  event.currentTarget.setAttribute("aria-pressed",String(overlayEnabled));
  updateAnswerOverlay();
});
document.querySelector("#overlay-close").addEventListener("click",()=>{
  overlayEnabled=false;
  const toggle=document.querySelector("#overlay-toggle");
  toggle.textContent="Overlay: Tắt";
  toggle.setAttribute("aria-pressed","false");
  updateAnswerOverlay();
});

document.querySelector("#header-reset-progress").addEventListener("click",resetStudyProgress);
document.querySelector("#global-exam-search").addEventListener("input",event=>{
  const term=event.target.value.trim().toLocaleLowerCase();
  if(location.hash!=="#solved"){
    location.hash="#solved";
  }
  setTimeout(()=>{
    const search=app.querySelector("#solved-exam-search");
    if(search){search.value=term;search.dispatchEvent(new Event("input"));}
  },50);
});
document.querySelector("#sidebar-mobile-toggle").addEventListener("click",event=>{
  const sidebar=document.querySelector("#study-sidebar");
  if(!sidebar)return;
  const open=sidebar.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded",String(open));
});

function bindRoute(){
  if(location.hash===""||location.hash==="#home"){
    loadHomeExamCatalog();
  }
  if(location.hash==="#materials"){
    app.querySelectorAll("[data-topic]").forEach(b=>b.addEventListener("click",()=>{sessionStorage.setItem("material-topic",b.dataset.topic);render()}));
    app.querySelector("[data-practice-topic]")?.addEventListener("click",event=>{questionFilters={topic:event.currentTarget.dataset.practiceTopic,difficulty:"",verification:"",search:""};quizSet=null;quizIndex=0;});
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
    app.querySelector("#clear-filters")?.addEventListener("click",()=>{questionFilters={topic:"",difficulty:"",verification:"",search:""};quizSet=null;quizIndex=0;render()});
    app.querySelector("#bookmark")?.addEventListener("click",()=>{toggleBookmark(quizSet[quizIndex].id);render()});
    app.querySelector("#topic-filter")?.addEventListener("change",e=>applyFilters());
    app.querySelector("#difficulty-filter")?.addEventListener("change",e=>applyFilters());
    app.querySelector("#verification-filter")?.addEventListener("change",e=>applyFilters());
    app.querySelector("#question-search")?.addEventListener("input",()=>applyFilters({focusSearch:true}));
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
    app.querySelector("#reset-progress")?.addEventListener("click",()=>{if(confirm("Đặt lại toàn bộ tiến độ?")){localStorage.removeItem("swe-progress");render()}});
    app.querySelector("#export-progress")?.addEventListener("click",exportProgress);
    app.querySelector("#import-progress")?.addEventListener("click",()=>app.querySelector("#restore-input")?.click());
    const input=document.createElement("input");input.type="file";input.accept="application/json";input.id="restore-input";input.hidden=true;
    input.addEventListener("change",()=>importProgress(input.files[0]));
    app.appendChild(input);
  }
  if(location.hash==="#exam"&&exam?.finished){
    app.querySelector("#exam-retake")?.addEventListener("click",()=>{exam=null;clearInterval(examTimer);render()});
  }
  if(location.hash==="#vision"&&isDesktop){
    app.querySelector("#vision-select")?.addEventListener("change",event=>setVisionImage(Number(event.target.value)));
    app.querySelector("#vision-prev")?.addEventListener("click",()=>setVisionImage(visionIndex-1));
    app.querySelector("#vision-next")?.addEventListener("click",()=>setVisionImage(visionIndex+1));
    app.querySelector("#vision-solve")?.addEventListener("click",solveCurrentImage);
    loadVisionImages();
  }
  if(location.hash==="#solved"){
    loadSolvedExams();
  }
}

app.addEventListener("click",event=>{
  const studyCard=event.target.closest("[data-study-exam]");
  if(studyCard){
    const examId=studyCard.dataset.studyExam;
    if(location.hash!=="#solved"){
      pendingStudyExamId=examId;
      location.hash="#solved";
    }else loadStudyExam(examId);
    return;
  }
  const answerButton=event.target.closest("[data-toggle-study-answer]");
  if(answerButton){
    const answer=answerButton.closest("[data-study-question]").querySelector("[data-study-answer]");
    const hidden=answer.classList.toggle("hidden");
    answerButton.textContent=hidden?"Hiện đáp án":"Ẩn đáp án";
    answerButton.setAttribute("aria-expanded",String(!hidden));
    const allVisible=[...app.querySelectorAll("[data-study-answer]")].every(item=>!item.classList.contains("hidden"));
    app.querySelector("#toggle-all-study-answers").textContent=allVisible?"Ẩn tất cả đáp án":"Hiện tất cả đáp án";
    return;
  }
  if(event.target.closest("#toggle-all-study-answers")){
    const answers=[...app.querySelectorAll("[data-study-answer]")];
    const show=answers.some(answer=>answer.classList.contains("hidden"));
    answers.forEach(answer=>answer.classList.toggle("hidden",!show));
    app.querySelectorAll("[data-toggle-study-answer]").forEach(button=>{
      button.textContent=show?"Ẩn đáp án":"Hiện đáp án";
      button.setAttribute("aria-expanded",String(show));
    });
    event.target.closest("#toggle-all-study-answers").textContent=show?"Ẩn tất cả đáp án":"Hiện tất cả đáp án";
    return;
  }
  const hardButton=event.target.closest("[data-mark-study-hard]");
  if(hardButton&&currentStudyExam){
    const index=Number(hardButton.closest("[data-study-question]").dataset.studyQuestion);
    const question=currentStudyExam.questions[index];
    const progress=studyProgress();
    const key=studyQuestionKey(currentStudyExam,question);
    progress.hardQuestions=progress.hardQuestions.includes(key)
      ? progress.hardQuestions.filter(item=>item!==key)
      : [...progress.hardQuestions,key];
    storage.set(STUDY_PROGRESS_KEY,progress);
    updateStudyProgress(currentStudyExam);
    return;
  }
  if(event.target.closest("#study-previous")||event.target.closest("#study-next")){
    const delta=event.target.closest("#study-next")?1:-1;
    activeStudyIndex=Math.max(0,Math.min(currentStudyExam.questions.length-1,activeStudyIndex+delta));
    const section=app.querySelector(`#study-question-${activeStudyIndex}`);
    section?.scrollIntoView({behavior:"smooth",block:"start"});
    markStudyQuestionViewed(activeStudyIndex);
    app.querySelector("#study-previous").disabled=activeStudyIndex===0;
    app.querySelector("#study-next").disabled=activeStudyIndex===currentStudyExam.questions.length-1;
    return;
  }
  if(event.target.closest("#study-footer-prev")||event.target.closest("#study-footer-next")){
    if(!currentStudyExam)return;
    const catalog=customExamEntries;
    const index=catalog.findIndex(entry=>entry.examId===currentStudyExam.examId);
    const delta=event.target.closest("#study-footer-next")?1:-1;
    const target=catalog[index+delta];
    if(target)loadStudyExam(target.examId);
    return;
  }
  if(event.target.closest("#reset-study-progress")){
    resetStudyProgress();
    return;
  }
  if(!event.target.closest("[data-toggle-explanation]"))return;
  const visible=!explanationsVisible();
  storage.set("swe-explanations-visible",visible);
  app.querySelectorAll("[data-explanation-text]").forEach(element=>element.classList.toggle("hidden",!visible));
  app.querySelectorAll("[data-toggle-explanation]").forEach(button=>{
    button.textContent=`${visible?"Ẩn":"Hiện"} giải thích`;
  });
});

function resetStudyProgress(){
  if(!confirm("Reset tiến độ xem và các câu đã đánh dấu khó?"))return;
  localStorage.removeItem(STUDY_PROGRESS_KEY);
  if(currentStudyExam)updateStudyProgress(currentStudyExam);
  showToast("Đã reset tiến độ ôn tập.");
}

app.addEventListener("toggle",event=>{
  if(event.target instanceof HTMLDetailsElement&&event.target.open){
    renderMermaidDiagrams(event.target);
  }
},true);

function readQuestionFilters(){
  questionFilters.topic=app.querySelector("#topic-filter")?.value||"";
  questionFilters.difficulty=app.querySelector("#difficulty-filter")?.value||"";
  questionFilters.verification=app.querySelector("#verification-filter")?.value||"";
  questionFilters.search=app.querySelector("#question-search")?.value||"";
}
function applyFilters({focusSearch=false}={}){
  readQuestionFilters();
  quizSet=filterQuestions();
  quizIndex=0;
  render();
  if(focusSearch){
    const search=app.querySelector("#question-search");
    if(search){search.focus();const end=search.value.length;search.setSelectionRange(end,end);}
  }
}

function render(){
  const route=(location.hash||"#home").slice(1);
  if(route!=="solved")solvedRequestId++;
  if(route!=="vision"){
    visionRequestId++;
    visionLoading=false;
    if(visionViewer){visionViewer.destroy();visionViewer=null;}
  }
  nav.querySelectorAll("a").forEach(a=>a.classList.toggle("active",a.hash===`#${route}`));
  if(route==="materials")app.innerHTML=materials();
  else   if(route==="questions")app.innerHTML=questionsPage();
  else if(route==="exam"){if(exam?.finished)app.innerHTML=examResult();else app.innerHTML=examPage()} 
  else if(route==="dashboard")app.innerHTML=dashboard();
  else if(route==="review"){app.innerHTML=review()}
  else if(route==="vision")app.innerHTML=isDesktop?visionPage():visionUnavailable();
  else if(route==="solved")app.innerHTML=solvedExamsPage();
  else if(route==="memory")app.innerHTML=memoryPage();
  else if(route==="about")app.innerHTML=about();
  else app.innerHTML=home();
  bindRoute();app.focus({preventScroll:true});
}
function examResult(){
  const r=exam.result;
  return `<section class="container"><div class="section-heading"><div><div class="eyebrow">Hoàn thành bài thi</div><h2>Kết quả của bạn</h2></div></div><div class="result-grid"><div class="card"><span class="metric">${r.percentage}%</span><p>Tỷ lệ đúng</p></div><div class="card"><span class="metric">${r.score}</span><p>Đúng</p></div><div class="card"><span class="metric">${r.total-r.score}</span><p>Sai</p></div><div class="card"><span class="metric">${r.total}</span><p>Số câu</p></div></div><div class="card" style="margin-top:18px"><h3>Kết quả theo chủ đề</h3>${Object.entries(r.byTopic).map(([t,v])=>`<p><b>${escapeHtml(t)}:</b> ${v.correct}/${v.total} (${Math.round(v.correct/v.total*100)}%)</p>`).join("")}</div><div class="quiz-actions"><button class="btn btn-outline" id="exam-retake">Thi lại</button><a class="btn btn-primary" href="#review">Ôn lại phần yếu</a></div></section>`;
}

window.addEventListener("hashchange",()=>{quizSet=null;quizIndex=0;render()});
render();
