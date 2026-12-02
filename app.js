import { apiRequest } from '/api.js';
import { academicTreeStore } from '/academic-tree.js';

const pageContent = document.querySelector('#pageContent');
const pageTitle = document.querySelector('#pageTitle');
const sidebar = document.querySelector('#sidebar');
let treeSelection = { gradeId: '', termId: '' };
let treeEditorState = null;
let treeDeleteId = null;
const pages = {
  home: 'الرئيسية',
  history: 'تاريخ بلدك',
  questions: 'الأسئلة المفتوحة',
  bank: 'بنك الأسئلة',
  schedule: 'جدولي الذكي',
  lab: 'مختبر الأكواد',
  admin: 'الشجرة الأكاديمية',
  enroll: 'إضافة الطلاب',
};

function dashboard() {
  const days = [['س', '29'], ['ح', '30'], ['ن', '1'], ['ث', '2'], ['ر', '3'], ['خ', '4'], ['ج', '5']];
  const today = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  return `<div class="welcome-line"><div><span class="eyebrow">${today}</span><h1>أهلاً بك في مساحتك التعليمية</h1><p>خطوة صغيرة كل يوم، تصنع فرقاً كبيراً في رحلتك.</p></div><div class="date-chip">الفصل الدراسي الأول　⌄</div></div>
    <section class="hero"><div class="hero-copy"><span class="eyebrow">معاً نحو مستقبل أكثر إشراقاً</span><h2>كل يوم فرصة جديدة<br>لتكتشف ما تستطيع</h2><p>تعلّم، جرّب، وتقدّم. رحلتك التعليمية تبدأ من هنا.</p><button class="primary-button" data-navigate="history">استكشف تاريخ بلدك <span>←</span></button></div></section>
    <div class="stats-grid">
      <div class="stat-card"><span class="stat-icon">▤</span><span><strong>12</strong><small>درساً هذا الأسبوع</small></span></div>
      <div class="stat-card"><span class="stat-icon">✳</span><span><strong>84%</strong><small>متوسط التقدّم</small></span></div>
      <div class="stat-card"><span class="stat-icon">◷</span><span><strong>6.5</strong><small>ساعات تعلّم</small></span></div>
      <div class="stat-card"><span class="stat-icon">♧</span><span><strong>4</strong><small>أيام من التعلّم المتواصل</small></span></div>
    </div>
    ${renderStudentCurriculum()}
    <div class="section-heading"><h2>مسارك اليوم</h2><button class="text-button" data-navigate="bank">عرض جميع الدروس ←</button></div>
    <div class="dashboard-grid"><section class="panel"><h3>دروس مقرراتك</h3><div class="lesson-list">${renderStudentLessonRows()}</div></section>
    <section class="panel"><h3>جدولك الدراسي</h3><div class="week-strip">${days.map(([day,date],i) => `<span class="week-day ${i===3?'today':''}">${day}<b>${date}</b></span>`).join('')}</div><div class="schedule-event"><b>مراجعة: قوانين الحركة</b><small>10:30 ص　·　فيزياء</small></div><div class="schedule-event"><b>حل تدريب: الدوال</b><small>12:00 م　·　رياضيات</small></div><button class="text-button" data-navigate="schedule">نظّم جدولك الذكي ←</button></section></div>
    <div class="section-heading"><h2>اكتشف أدواتك</h2><span class="date-chip">مساحة استكشافية</span></div>
    <div class="feature-grid"><article class="feature-card"><span class="stat-icon">𓂀</span><h3>تاريخ بلدك</h3><p>حكايات مصر عبر العصور، في تجربة تفاعلية تجعلك أقرب إلى جذورك.</p></article><article class="feature-card"><span class="stat-icon">⌘</span><h3>مختبر الأكواد</h3><p>جرّب أفكارك البرمجية وتعلّم أساسيات JavaScript وPython.</p></article><article class="feature-card"><span class="stat-icon">✳</span><h3>اسأل وتعلّم</h3><p>مساحة آمنة لأسئلتك التعليمية، بإرشاد يناسب رحلتك.</p></article></div>
    <div class="warning-callout">هذه معاينة للواجهة ببيانات توضيحية فقط. تتطلب بيانات الطلاب والصلاحيات تسجيل الدخول وربط الخادم وقاعدة البيانات قبل الإطلاق.</div>`;
}

function historyPage() {
  return `<section class="history-page"><div class="history-content"><span class="eyebrow">من أرض الحضارة إلى أفق المستقبل</span><h1>تاريخ بلدك<br>حكاية وطن لا تنتهي</h1><p>من ضفاف النيل بدأت حكايات أدهشت العالم. اكتشف محطات من تاريخ مصر، وتعرّف على الشخصيات والأفكار التي صنعت حضارتنا.</p>
    <article class="history-video-card"><div><h3>مصر القديمة: رحلة عبر الزمن</h3><p>محتوى الفيديو يضاف من لوحة الوزارة بعد ربط واجهة إدارة الوسائط.</p></div><button class="play-button" aria-label="تشغيل الفيديو" data-message="سيظهر الفيديو هنا بعد ربط مكتبة الوزارة.">▶</button></article>
    <form class="history-quiz" data-ai-form="tutor"><label for="historyQuestion">سؤال للتفكير · ما الذي يثير فضولك في تاريخ مصر؟</label><input id="historyQuestion" name="question" placeholder="اكتب سؤالك التعليمي هنا..." required><button class="primary-button" type="submit">اسأل المساعد الذكي <span>←</span></button><div class="form-message" role="status"></div><div class="answer-box" hidden></div></form>
    <p class="form-message" style="color:#d5dce7;margin-top:12px">إجابة المساعد تتطلب تسجيل دخول وربط مزوّد الذكاء الاصطناعي عبر الخادم.</p></div></section>`;
}

function questionsPage() {
  return `<div class="welcome-line"><div><span class="eyebrow">كل سؤال بداية لاكتشاف جديد</span><h1>مساحة أسئلتك المفتوحة</h1><p>اكتب سؤالك الدراسي واحصل على شرح موجّه مرتبط بدروسك.</p></div></div>
  <section class="content-card"><h2>ماذا تريد أن تعرف؟</h2><p>اسأل عن درس أو مفهوم، أو اربط سؤالك بمقطع من ركن «تاريخ بلدك». لن تُرسل البيانات إلا إلى خادم المنصة.</p><form data-ai-form="tutor"><label class="form-label" for="openQuestion">سؤالك التعليمي</label><textarea class="question-input" id="openQuestion" name="question" placeholder="مثال: كيف أثّر نهر النيل في نشأة الحضارة المصرية؟" required maxlength="2000"></textarea><div class="form-actions"><select class="field" name="context"><option value="عام">سؤال عام</option><option value="تاريخ بلدك">تاريخ بلدك</option><option value="الرياضيات">الرياضيات</option><option value="العلوم">العلوم</option></select><button class="primary-button" type="submit">إرسال السؤال ←</button></div><div class="form-message" role="status"></div><div class="answer-box" hidden></div></form></section>
  <div class="section-heading"><h2>جرّب هذه الأسئلة</h2></div><div class="feature-grid"><article class="feature-card"><h3>التاريخ والحضارة</h3><p>ما أوجه التشابه بين المعابد المصرية القديمة ومراكز التعلّم اليوم؟</p></article><article class="feature-card"><h3>العلوم من حولنا</h3><p>كيف تفسّر قوانين الحركة حركة جسم على سطح مائل؟</p></article><article class="feature-card"><h3>الرياضيات</h3><p>ما الطرق المختلفة لتمثيل الدالة بيانياً وجبرياً؟</p></article></div>`;
}

function bankPage() {
  return `<div class="welcome-line"><div><span class="eyebrow">تعلّم وتدرّب وتقدّم</span><h1>بنك الأسئلة</h1><p>أسئلة مرتبطة بدروس المنهج، مع ملاحظات تساعدك على فهم نقاط التحسين.</p></div></div>
    <div class="stats-grid"><div class="stat-card"><span class="stat-icon">∑</span><span><strong>الرياضيات</strong><small>تدريبات حسب الدرس</small></span></div><div class="stat-card"><span class="stat-icon">⌬</span><span><strong>العلوم</strong><small>أسئلة متنوعة</small></span></div><div class="stat-card"><span class="stat-icon">𓂀</span><span><strong>التاريخ</strong><small>تحليل وإجابات مقالية</small></span></div><div class="stat-card"><span class="stat-icon">◈</span><span><strong>اللغة العربية</strong><small>فهم وتطبيق</small></span></div></div>
    <section class="content-card" style="margin-top:16px"><h2>تدريب مقالي · أثر النيل في مصر القديمة</h2><p>اكتب إجابة من إنشائك، وستتلقى — بعد تهيئة الخادم — درجة كسرية وملاحظات تعليمية مرتبطة بنموذج المعلم.</p><form data-ai-form="essay-grade"><label class="form-label">إجابتك</label><textarea class="question-input" name="answer" placeholder="اكتب إجابتك هنا..." required maxlength="5000"></textarea><input type="hidden" name="questionId" value="history-nile-impact-demo"><div class="form-actions"><button class="primary-button" type="submit">قيّم إجابتي ←</button><span class="form-message" role="status"></span></div><div class="answer-box" hidden></div></form><div class="warning-callout">التصحيح الآلي إرشادي ومصمم لمساندة التعلّم، ولا يحل محل تقييم المعلم. نموذج الإجابة الفعلي يقدّمه المعلم من قاعدة البيانات.</div></section>`;
}

function schedulePage() {
  return `<div class="welcome-line"><div><span class="eyebrow">خطّة تناسب إيقاعك</span><h1>جدولي الذكي</h1><p>شارك موادك ووقتك المتاح لبناء اقتراح مبدئي لتنظيم الدراسة.</p></div></div>
  <section class="content-card"><h2>خطّط أسبوعك</h2><p>المساعد يقترح، وأنت تختار ما يناسبك. يمكنك تعديل الخطة في أي وقت.</p><form data-ai-form="schedule"><label class="form-label">المواد التي تريد تنظيمها</label><input class="field" name="subjects" placeholder="مثال: رياضيات، علوم، تاريخ" required maxlength="300"><label class="form-label" style="margin-top:13px">الوقت المتاح يومياً (بالساعات)</label><input class="field" name="hours" type="number" min="1" max="16" value="3" required><div class="form-actions"><button class="primary-button" type="submit">اقترح جدولاً ←</button><span class="form-message" role="status"></span></div><div class="answer-box" hidden></div></form></section>
  <div class="section-heading"><h2>اقتراحات تساعدك</h2></div><div class="feature-grid"><article class="feature-card"><h3>جلسات قصيرة</h3><p>قسّم المراجعة إلى فترات مركّزة وخذ استراحات منتظمة.</p></article><article class="feature-card"><h3>وازن بين المواد</h3><p>نوّع موضوعات يومك لتجديد التركيز.</p></article><article class="feature-card"><h3>راجع تقدّمك</h3><p>عدّل خطتك حسب ما أنجزته فعلياً.</p></article></div>`;
}

function labPage() {
  return `<div class="welcome-line"><div><span class="eyebrow">تعلّم بالاستكشاف والتجربة</span><h1>مختبر الأكواد</h1><p>جرّب JavaScript في مساحة معزولة داخل المتصفح. لا تدخل معلومات حساسة.</p></div></div>
  <section class="content-card"><h2>مساحة JavaScript</h2><p>يعمل المثال داخل iframe معزول عن بيانات المنصة. تشغيل Python يحتاج خدمة تنفيذ منفصلة ومعزولة على الخادم.</p><textarea class="code-editor" id="codeEditor" spellcheck="false" aria-label="محرر أكواد JavaScript">const message = "مرحباً من مختبر EGY Nexus!";
console.log(message);
console.log(2 + 3);</textarea><div class="form-actions"><button class="primary-button" id="runCode">تشغيل JavaScript ←</button><button class="text-button" id="pythonMode">Python · قريباً</button></div><pre class="code-output" id="codeOutput">نتيجة التشغيل تظهر هنا.</pre></section>
  <div class="warning-callout">شغّل فقط الأكواد التي تفهمها. البيئة المحدودة تقلل الوصول إلى الصفحة لكنها ليست بديلاً عن حاوية تنفيذ آمنة.</div>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function treeActionButtons(id) {
  return `<span class="tree-actions"><button type="button" class="tree-action" data-tree-edit="${escapeHtml(id)}" aria-label="تعديل">تعديل</button><button type="button" class="tree-action delete" data-tree-delete="${escapeHtml(id)}" aria-label="حذف">حذف</button></span>`;
}

function subjectTreeCard(subject, scopeLabel) {
  return `<details class="tree-subject" open><summary><span class="tree-node-title"><b>📘</b>${escapeHtml(subject.name)}<small>${escapeHtml(scopeLabel)}</small></span>${treeActionButtons(subject.id)}</summary>
    <div class="tree-units">${subject.units.map(unit => `<section class="tree-unit"><header><span>▣ ${escapeHtml(unit.name)}</span><div>${treeActionButtons(unit.id)}<button type="button" class="tree-action add" data-tree-add="lesson" data-parent="${escapeHtml(unit.id)}">＋ درس</button></div></header>
      ${unit.lessons.length ? `<ul>${unit.lessons.map(lesson => `<li><span>◦ ${escapeHtml(lesson.name)}</span>${treeActionButtons(lesson.id)}</li>`).join('')}</ul>` : '<p class="tree-empty">لا توجد دروس بعد.</p>'}
    </section>`).join('')}
      <button type="button" class="tree-action add" data-tree-add="unit" data-parent="${escapeHtml(subject.id)}">＋ إضافة وحدة</button>
    </div></details>`;
}

function curriculumOption(value, label, selected = false) {
  return `<option value="${escapeHtml(value)}" ${selected ? 'selected' : ''}>${escapeHtml(label)}</option>`;
}

function adminPage() {
  let tree;
  try { tree = academicTreeStore.getTree(); }
  catch (error) { return `<div class="warning-callout">${escapeHtml(error.message)}</div>`; }
  const grade = tree.grades.find(item => item.id === treeSelection.gradeId) || tree.grades[0] || null;
  const term = grade?.terms.find(item => item.id === treeSelection.termId) || grade?.terms[0] || null;
  treeSelection = { gradeId: grade?.id || '', termId: term?.id || '' };
  const sharedSubjects = term?.sharedSubjects || [];
  const tracks = term?.tracks || [];
  return `<div class="welcome-line"><div><span class="eyebrow">إدارة المناهج · الوزارة</span><h1>الشجرة الأكاديمية</h1><p>أضف أي عدد من الصفوف والفصول والمسارات والمواد والوحدات والدروس.</p></div><button type="button" class="primary-button" data-tree-add="grade">＋ إضافة صف دراسي</button></div>
    <section class="content-card tree-manager"><div class="tree-context">
      <label>الصف الدراسي<select class="field" id="treeGradeSelect">${tree.grades.length ? tree.grades.map(item => curriculumOption(item.id, item.name, item.id === grade?.id)).join('') : curriculumOption('', 'لا توجد صفوف بعد')}</select></label>
      ${grade ? treeActionButtons(grade.id) : ''}
      <label>الفصل الدراسي<select class="field" id="treeTermSelect" ${grade ? '' : 'disabled'}>${grade?.terms.length ? grade.terms.map(item => curriculumOption(item.id, item.name, item.id === term?.id)).join('') : curriculumOption('', 'أضف فصلاً دراسياً')}</select></label>
      ${term ? treeActionButtons(term.id) : ''}
      ${grade ? `<button type="button" class="tree-action add" data-tree-add="term" data-parent="${escapeHtml(grade.id)}">＋ إضافة فصل</button>` : ''}
    </div>
    ${!tree.grades.length ? '<div class="tree-empty large">ابدأ بإضافة صف دراسي لبناء المنهج.</div>' : ''}
    ${grade && !grade.terms.length ? '<div class="tree-empty large">أضف فصلاً دراسياً لهذا الصف.</div>' : ''}
    ${term ? `<div class="tree-sections">
      <section class="tree-group"><header class="tree-group-heading"><div><h2>المواد المشتركة</h2><p>تظهر لجميع طلاب هذا الصف والفصل.</p></div><button type="button" class="tree-action add" data-tree-add="sharedSubject" data-parent="${escapeHtml(term.id)}">＋ إضافة مادة مشتركة</button></header>
      ${sharedSubjects.length ? sharedSubjects.map(subject => subjectTreeCard(subject, 'مشتركة')).join('') : '<p class="tree-empty">لا توجد مواد مشتركة. أضف المواد العامة هنا.</p>'}</section>
      <section class="tree-group"><header class="tree-group-heading"><div><h2>المسارات والمواد التخصصية</h2><p>أنشئ أسماء المسارات بحرية، ثم أضف مواد كل مسار على حدة.</p></div><button type="button" class="tree-action add" data-tree-add="track" data-parent="${escapeHtml(term.id)}">＋ إضافة مسار</button></header>
      ${tracks.length ? tracks.map(track => `<article class="tree-track"><header class="tree-track-heading"><h3>◇ ${escapeHtml(track.name)}</h3><div>${treeActionButtons(track.id)}<button type="button" class="tree-action add" data-tree-add="trackSubject" data-parent="${escapeHtml(track.id)}">＋ مادة تخصصية</button></div></header>
        ${track.subjects.length ? track.subjects.map(subject => subjectTreeCard(subject, `مسار ${track.name}`)).join('') : '<p class="tree-empty">لا توجد مواد لهذا المسار بعد.</p>'}
      </article>`).join('') : '<p class="tree-empty">لا توجد مسارات. يمكن إضافة مسارات غير محدودة حسب احتياج المنهج.</p>'}</section>
    </div>` : ''}
    <div class="warning-callout">المعاينة تحفظ بيانات الشجرة في هذا المتصفح فقط. يلزم ربط API موثّق وقاعدة بيانات الوزارة لجعلها مركزية بين المدارس والأجهزة.</div></section>
    <dialog class="tree-dialog" id="treeEditorDialog"><form id="treeEditorForm"><h2 id="treeEditorTitle">تحرير عنصر الشجرة</h2><label class="form-label" for="treeEditorName">الاسم</label><input class="field" id="treeEditorName" name="name" required autocomplete="off"><p class="form-message" id="treeEditorError" role="alert"></p><div class="form-actions"><button type="button" class="secondary-button" data-tree-cancel>إلغاء</button><button type="submit" class="primary-button">حفظ</button></div></form></dialog>
    <dialog class="tree-dialog" id="treeDeleteDialog"><form id="treeDeleteForm"><h2>تأكيد الحذف</h2><p id="treeDeleteMessage"></p><div class="form-actions"><button type="button" class="secondary-button" data-tree-cancel>إلغاء</button><button type="submit" class="danger-button">حذف نهائياً</button></div></form></dialog>`;
}

function enrollmentContext() {
  const tree = academicTreeStore.getTree();
  const saved = readEnrollmentFilters();
  const grade = tree.grades.find(item => item.id === saved.gradeId) || tree.grades[0] || null;
  const term = grade?.terms.find(item => item.id === saved.termId) || null;
  const track = term?.tracks.find(item => item.id === saved.trackId) || null;
  return { tree, grade, term, track };
}

function readEnrollmentFilters() {
  try { return JSON.parse(sessionStorage.getItem('enrollmentFilters') || '{}'); }
  catch (error) {
    console.error('تعذّر قراءة فلاتر التسجيل المحفوظة:', error);
    return {};
  }
}

function saveEnrollmentFilters(filters) {
  sessionStorage.setItem('enrollmentFilters', JSON.stringify(filters));
}

function enrollmentSubjects(context) {
  if (!context.term) return [];
  return [
    ...context.term.sharedSubjects.map(subject => ({ ...subject, category: 'مشتركة' })),
    ...(context.track?.subjects || []).map(subject => ({ ...subject, category: `تخصصية · ${context.track.name}` })),
  ];
}

function enrollmentSelectors(context) {
  const { tree, grade, term, track } = context;
  const saved = readEnrollmentFilters();
  return `<div class="form-grid">
    <label>الصف الدراسي<select class="field" id="enrollGrade" name="gradeId" required>${curriculumOption('', 'اختر الصف', !grade)}${tree.grades.map(item => curriculumOption(item.id, item.name, item.id === grade?.id)).join('')}</select></label>
    <label>الفصل الدراسي<select class="field" id="enrollTerm" name="termId" required ${grade ? '' : 'disabled'}>${curriculumOption('', 'اختر الفصل', !term)}${(grade?.terms || []).map(item => curriculumOption(item.id, item.name, item.id === term?.id)).join('')}</select></label>
    <label>المسار / التفريع<select class="field" id="enrollTrack" name="trackId" ${term?.tracks.length ? 'required' : 'disabled'}>${curriculumOption('', term?.tracks.length ? 'اختر المسار' : 'لا يوجد مسار', !track)}${(term?.tracks || []).map(item => curriculumOption(item.id, item.name, item.id === track?.id)).join('')}</select></label>
    <label>اللغة الأجنبية<select class="field" name="language">${['الإنجليزية', 'الفرنسية', 'الألمانية'].map(language => `<option ${language === (saved.language || 'الإنجليزية') ? 'selected' : ''}>${language}</option>`).join('')}</select></label>
    <label>اسم الطالب<input class="field" name="studentName" required maxlength="100" placeholder="الاسم الكامل"></label>
  </div>`;
}

function enrollmentSubjectSummary(context) {
  const subjects = enrollmentSubjects(context);
  if (!context.grade || !context.term) return '<p class="tree-empty">اختر الصف والفصل لعرض المواد المرتبطة بهما.</p>';
  if (context.term.tracks.length && !context.track) return '<p class="tree-empty">اختر المسار لضم مواده التخصصية مع المواد المشتركة.</p>';
  return subjects.length
    ? `<div class="assigned-subjects">${subjects.map(subject => `<span class="assigned-subject"><b>${escapeHtml(subject.name)}</b><small>${escapeHtml(subject.category)}</small></span>`).join('')}</div>`
    : '<p class="tree-empty">لا توجد مواد مرتبطة بهذا الاختيار بعد.</p>';
}

function enrollPage() {
  let context;
  try { context = enrollmentContext(); }
  catch (error) { return `<div class="warning-callout">${escapeHtml(error.message)}</div>`; }
  return `<div class="welcome-line"><div><span class="eyebrow">تسجيل سريع · صلاحيات المدرسة فقط</span><h1>إضافة الطلاب</h1><p>اختيارات متدرجة من الشجرة الأكاديمية، مع إسناد المواد المشتركة ومواد المسار تلقائياً.</p></div></div>
    <section class="content-card"><h2>بيانات المجموعة</h2><p>تُحفظ الفلاتر لهذه الجلسة وتُعاد عند بدء جلسة جديدة.</p><form id="enrollForm">
    ${enrollmentSelectors(context)}
    <div class="assigned-panel"><h3>المواد التي ستُسند للطالب تلقائياً</h3><div id="assignedSubjects">${enrollmentSubjectSummary(context)}</div></div>
    <div class="form-actions"><button class="primary-button" type="submit">معاينة الإسناد ←</button><span class="form-message" role="status"></span></div><div class="answer-box" hidden></div></form>
    <div class="warning-callout">معاينة فقط: إنشاء حساب الطالب الفعلي يتطلب API موثّقاً؛ لا تُنشأ بيانات دخول في الواجهة.</div></section>`;
}

function studentCurriculumSubjects(subjects, groupName) {
  if (!subjects.length) return `<p class="tree-empty">لا توجد مواد في ${escapeHtml(groupName)}.</p>`;
  return subjects.map(subject => `<details class="student-subject"><summary><span><b>📘</b>${escapeHtml(subject.name)}</span><small>${subject.units.length} وحدات</small></summary>
    ${subject.units.length ? subject.units.map(unit => `<div class="student-unit"><b>▣ ${escapeHtml(unit.name)}</b>${unit.lessons.length ? `<ul>${unit.lessons.map(lesson => `<li>${escapeHtml(lesson.name)} <button type="button" class="text-button" data-navigate="bank">بنك الأسئلة ←</button></li>`).join('')}</ul>` : '<small>لا توجد دروس بعد.</small>'}</div>`).join('') : '<p class="tree-empty">أضف وحدات من لوحة إدارة المنهج.</p>'}
  </details>`).join('');
}

function renderStudentCurriculum() {
  try {
    const selection = currentStudentCurriculum();
    if (!selection) return '';
    const { grade, term, track, curriculum } = selection;
    const missingTrack = term.tracks.length > 0 && !track;
    return `<section class="student-curriculum"><div class="section-heading"><div><h2>مقرراتك حسب الشجرة الأكاديمية</h2><p>${escapeHtml(grade.name)} · ${escapeHtml(term.name)}${track ? ` · ${escapeHtml(track.name)}` : missingTrack ? ' · اختر مسارك' : ''}</p></div><button class="text-button" data-navigate="enroll">اختيار مسار الطالب ←</button></div>
      <section class="tree-group student-course-group"><h3>المواد المشتركة</h3>${studentCurriculumSubjects(curriculum.sharedSubjects, 'المواد المشتركة')}</section>
      ${track ? `<section class="tree-group student-course-group"><h3>المواد التخصصية · ${escapeHtml(track.name)}</h3>${studentCurriculumSubjects(curriculum.trackSubjects, 'مواد المسار')}</section>` : ''}
      ${missingTrack ? '<div class="warning-callout">اختر المسار في بيانات التسجيل لعرض مواده التخصصية.</div>' : ''}
      <div class="warning-callout">المقررات المعروضة معاينة من الشجرة المحفوظة في هذا المتصفح. ربط حساب الطالب الحقيقي ونقاط الضعف يحتاج API وقاعدة بيانات.</div></section>`;
  } catch (error) {
    console.error('تعذّر تحميل مقررات الطالب:', error);
    return `<div class="warning-callout">${escapeHtml(error.message)}</div>`;
  }
}

function currentStudentCurriculum() {
  const tree = academicTreeStore.getTree();
  const saved = readEnrollmentFilters();
  const grade = tree.grades.find(item => item.id === saved.gradeId) || tree.grades[0];
  const term = grade?.terms.find(item => item.id === saved.termId) || grade?.terms[0];
  const track = saved.trackId
    ? term?.tracks.find(item => item.id === saved.trackId)
    : term?.tracks[0];
  if (!grade || !term) return null;
  return {
    grade,
    term,
    track,
    curriculum: academicTreeStore.getStudentCurriculum(grade.id, term.id, track?.id),
  };
}

function renderStudentLessonRows() {
  try {
    const selection = currentStudentCurriculum();
    if (!selection) return '<p class="tree-empty">أضف صفاً وفصلاً ومواداً في الشجرة لعرض الدروس.</p>';
    const subjects = [...selection.curriculum.sharedSubjects, ...selection.curriculum.trackSubjects];
    const lessons = subjects.flatMap(subject => subject.units.flatMap(unit => unit.lessons.map(lesson => ({
      subject: subject.name, unit: unit.name, lesson: lesson.name,
    })))).slice(0, 5);
    if (!lessons.length) return '<p class="tree-empty">لا توجد دروس مضافة لهذه المقررات بعد.</p>';
    return lessons.map((item, index) => `<div class="lesson-row"><span class="lesson-mark">${index % 2 ? '∑' : '◈'}</span><span><strong>${escapeHtml(item.lesson)}</strong><small>${escapeHtml(item.subject)} · ${escapeHtml(item.unit)}</small></span><button data-navigate="bank">بنك الأسئلة</button></div>`).join('');
  } catch (error) {
    console.error('تعذّر تحميل قائمة الدروس:', error);
    return `<p class="tree-empty">${escapeHtml(error.message)}</p>`;
  }
}

const templates = { home: dashboard, history: historyPage, questions: questionsPage, bank: bankPage, schedule: schedulePage, lab: labPage, admin: adminPage, enroll: enrollPage };

function navigate(page) {
  if (!templates[page]) return;
  pageTitle.textContent = pages[page];
  pageContent.innerHTML = templates[page]();
  document.querySelectorAll('.nav-link').forEach(button => button.classList.toggle('active', button.dataset.page === page));
  sidebar.classList.remove('open');
  document.querySelector('#sidebarScrim').classList.remove('visible');
  window.location.hash = page === 'home' ? 'home' : page;
}

function refreshCurrentDataPage() {
  const activePage = document.querySelector('.nav-link.active')?.dataset.page;
  if (activePage === 'admin') pageContent.innerHTML = adminPage();
  if (activePage === 'enroll') pageContent.innerHTML = enrollPage();
}

const treeKindLabels = {
  grade: 'الصف الدراسي',
  term: 'الفصل الدراسي',
  track: 'المسار',
  sharedSubject: 'المادة المشتركة',
  trackSubject: 'المادة التخصصية',
  unit: 'الوحدة',
  lesson: 'الدرس',
};

function openTreeEditor(kind, parentId = '', itemId = '') {
  const dialog = document.querySelector('#treeEditorDialog');
  const input = document.querySelector('#treeEditorName');
  const item = itemId ? academicTreeStore.getItem(itemId) : null;
  const resolvedKind = itemId ? academicTreeStore.previewDelete(itemId).kind : kind;
  treeEditorState = { kind: resolvedKind, parentId, itemId };
  document.querySelector('#treeEditorTitle').textContent = `${item ? 'تعديل' : 'إضافة'} ${treeKindLabels[resolvedKind]}`;
  document.querySelector('#treeEditorError').textContent = '';
  input.value = item?.name || '';
  dialog.showModal();
  input.focus();
}

function createTreeItem({ kind, parentId }, name) {
  if (kind === 'grade') {
    const tree = academicTreeStore.addGrade(name);
    treeSelection = { gradeId: tree.grades[tree.grades.length - 1].id, termId: '' };
  } else if (kind === 'term') {
    const tree = academicTreeStore.addTerm(parentId, name);
    const grade = tree.grades.find(item => item.id === parentId);
    treeSelection = { gradeId: parentId, termId: grade.terms[grade.terms.length - 1].id };
  } else if (kind === 'track') {
    academicTreeStore.addTrack(parentId, name);
  } else if (kind === 'sharedSubject') {
    academicTreeStore.addSubject({ termId: parentId, name });
  } else if (kind === 'trackSubject') {
    academicTreeStore.addSubject({ trackId: parentId, name });
  } else if (kind === 'unit') {
    academicTreeStore.addUnit(parentId, name);
  } else if (kind === 'lesson') {
    academicTreeStore.addLesson(parentId, name);
  } else {
    throw new Error('نوع العنصر غير معروف.');
  }
}

function beginTreeDelete(id) {
  const item = academicTreeStore.previewDelete(id);
  const label = treeKindLabels[item.kind] || 'العنصر';
  treeDeleteId = id;
  document.querySelector('#treeDeleteMessage').textContent = item.descendants
    ? `هل تريد حذف "${item.name}" وكل ما يتبعه؟ سيُحذف ${item.descendants} عنصر متداخل من الشجرة. لا يمكن التراجع عن هذا الإجراء.`
    : `هل تريد حذف "${item.name}"؟ لا يمكن التراجع عن هذا الإجراء.`;
  document.querySelector('#treeDeleteDialog').setAttribute('aria-label', `تأكيد حذف ${label}`);
  document.querySelector('#treeDeleteDialog').showModal();
}

function populateSelect(select, items, placeholder, selectedId, disabled = false) {
  select.replaceChildren(new Option(placeholder, ''));
  for (const item of items) select.add(new Option(item.name, item.id));
  if (items.some(item => item.id === selectedId)) select.value = selectedId;
  select.disabled = disabled;
}

function syncEnrollmentSelection(changedLevel) {
  const tree = academicTreeStore.getTree();
  const gradeSelect = document.querySelector('#enrollGrade');
  const termSelect = document.querySelector('#enrollTerm');
  const trackSelect = document.querySelector('#enrollTrack');
  const saved = readEnrollmentFilters();
  const grade = tree.grades.find(item => item.id === gradeSelect.value) || null;
  const oldTerm = changedLevel === 'grade' ? '' : termSelect.value || saved.termId;
  const term = grade?.terms.find(item => item.id === oldTerm) || null;
  const oldTrack = changedLevel === 'grade' || changedLevel === 'term' ? '' : trackSelect.value || saved.trackId;
  const track = term?.tracks.find(item => item.id === oldTrack) || null;
  populateSelect(termSelect, grade?.terms || [], 'اختر الفصل', term?.id, !grade);
  populateSelect(trackSelect, term?.tracks || [], term?.tracks.length ? 'اختر المسار' : 'لا توجد مسارات لهذا الفصل', track?.id, !term?.tracks.length);
  trackSelect.required = Boolean(term?.tracks.length);
  const context = { tree, grade, term, track };
  document.querySelector('#assignedSubjects').innerHTML = enrollmentSubjectSummary(context);
  const language = document.querySelector('#enrollForm [name="language"]').value || saved.language || 'الإنجليزية';
  saveEnrollmentFilters({ gradeId: grade?.id || '', termId: term?.id || '', trackId: track?.id || '', language });
}

document.addEventListener('change', event => {
  if (event.target.id === 'treeGradeSelect') {
    const tree = academicTreeStore.getTree();
    const grade = tree.grades.find(item => item.id === event.target.value);
    treeSelection = { gradeId: grade?.id || '', termId: grade?.terms[0]?.id || '' };
    refreshCurrentDataPage();
  } else if (event.target.id === 'treeTermSelect') {
    treeSelection.termId = event.target.value;
    refreshCurrentDataPage();
  } else if (event.target.id === 'enrollGrade') {
    syncEnrollmentSelection('grade');
  } else if (event.target.id === 'enrollTerm') {
    syncEnrollmentSelection('term');
  } else if (event.target.id === 'enrollTrack') {
    syncEnrollmentSelection('track');
  } else if (event.target.name === 'language' && event.target.closest('#enrollForm')) {
    const saved = readEnrollmentFilters();
    saveEnrollmentFilters({ ...saved, language: event.target.value });
  }
});

document.querySelector('#pageContent').addEventListener('click', event => {
  const addButton = event.target.closest('[data-tree-add]');
  const editButton = event.target.closest('[data-tree-edit]');
  const deleteButton = event.target.closest('[data-tree-delete]');
  if (addButton) openTreeEditor(addButton.dataset.treeAdd, addButton.dataset.parent || '');
  if (editButton) openTreeEditor('', '', editButton.dataset.treeEdit);
  if (deleteButton) {
    try { beginTreeDelete(deleteButton.dataset.treeDelete); }
    catch (error) { window.alert(error.message); }
  }
  if (event.target.closest('[data-tree-cancel]')) {
    event.target.closest('dialog').close();
  }
});

document.addEventListener('submit', event => {
  if (event.target.id === 'treeEditorForm') {
    event.preventDefault();
    const name = document.querySelector('#treeEditorName').value.trim();
    if (!name || !treeEditorState) {
      document.querySelector('#treeEditorError').textContent = 'اكتب اسماً صالحاً قبل الحفظ.';
      return;
    }
    try {
      if (treeEditorState.itemId) academicTreeStore.updateName(treeEditorState.itemId, name);
      else createTreeItem(treeEditorState, name);
      document.querySelector('#treeEditorDialog').close();
      refreshCurrentDataPage();
    } catch (error) {
      document.querySelector('#treeEditorError').textContent = error.message;
    }
  }
  if (event.target.id === 'treeDeleteForm') {
    event.preventDefault();
    if (!treeDeleteId) return;
    try {
      const deleted = academicTreeStore.deleteItem(treeDeleteId);
      const tree = academicTreeStore.getTree();
      if (deleted.kind === 'grade' && treeSelection.gradeId === treeDeleteId) treeSelection = { gradeId: tree.grades[0]?.id || '', termId: tree.grades[0]?.terms[0]?.id || '' };
      if (deleted.kind === 'term' && treeSelection.termId === treeDeleteId) treeSelection.termId = '';
      treeDeleteId = null;
      document.querySelector('#treeDeleteDialog').close();
      refreshCurrentDataPage();
    } catch (error) {
      document.querySelector('#treeDeleteMessage').textContent = error.message;
    }
  }
});

document.addEventListener('click', event => {
  const nav = event.target.closest('[data-page], [data-navigate]');
  if (nav) navigate(nav.dataset.page || nav.dataset.navigate);
  const messageButton = event.target.closest('[data-message]');
  if (messageButton) window.alert(messageButton.dataset.message);
});

document.addEventListener('submit', async event => {
  const form = event.target;
  if (form.id === 'loginForm') {
    event.preventDefault();
    const message = document.querySelector('#loginMessage');
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    message.textContent = 'جارٍ التحقق من بيانات الدخول…';
    try {
      await apiRequest('/api/auth/login', { method: 'POST', body: { loginId: form.loginId.value, password: form.password.value } });
      message.textContent = 'تم تسجيل الدخول.';
    } catch (error) {
      message.textContent = error.message;
    } finally { button.disabled = false; }
    return;
  }
  if (form.id === 'enrollForm') {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const context = academicTreeStore.getStudentCurriculum(data.gradeId, data.termId, data.trackId);
    if (!context || (context.term.tracks.length && !context.track)) {
      form.querySelector('.form-message').textContent = 'اختر الصف والفصل والمسار قبل متابعة المعاينة.';
      return;
    }
    saveEnrollmentFilters({ gradeId: data.gradeId, termId: data.termId, trackId: data.trackId, language: data.language });
    const subjects = [...context.sharedSubjects, ...context.trackSubjects];
    const summary = subjects.map(subject => subject.name).join('، ') || 'لا توجد مواد مضافة بعد';
    const box = form.querySelector('.answer-box');
    form.querySelector('.form-message').textContent = 'هذه معاينة للإسناد التلقائي؛ لم يُنشأ حساب الطالب.';
    box.textContent = `الطالب: ${data.studentName}\nالصف: ${context.grade.name}\nالفصل: ${context.term.name}\nالمسار: ${context.track?.name || 'بدون مسار'}\nالمواد المشتركة والتخصصية: ${summary}`;
    box.hidden = false;
    return;
  }
  const endpoint = form.dataset.aiForm;
  if (!endpoint) return;
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('.form-message');
  const box = form.querySelector('.answer-box');
  const values = Object.fromEntries(new FormData(form));
  button.disabled = true;
  status.textContent = 'جارٍ إرسال طلبك بشكل آمن…';
  box.hidden = true;
  try {
    const result = await apiRequest(`/api/ai/${endpoint}`, { method: 'POST', body: values });
    const score = Number.isFinite(result.score) ? `الدرجة: ${result.score}/${result.maxScore || 10}\n` : '';
    const weaknesses = Array.isArray(result.weaknesses) && result.weaknesses.length
      ? `\nنقاط للتحسين:\n- ${result.weaknesses.join('\n- ')}`
      : '';
    box.textContent = `${score}${result.feedback || result.answer || JSON.stringify(result)}${weaknesses}`;
    box.hidden = false;
    status.textContent = 'اكتملت الإجابة.';
  } catch (error) {
    status.textContent = error.message;
  } finally { button.disabled = false; }
});

document.addEventListener('click', async event => {
  if (event.target.id === 'runCode') {
    const output = document.querySelector('#codeOutput');
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.srcdoc = `<!doctype html><script>const send=(type,value)=>parent.postMessage({channel:'egy-nexus-code',type,value:String(value)},'*');console.log=(...args)=>send('log',args.join(' '));window.onerror=(msg)=>send('error',msg);try{${document.querySelector('#codeEditor').value}\n}catch(error){send('error',error.message)}<\/script>`;
    const listener = e => {
      if (e.source !== frame.contentWindow || e.data?.channel !== 'egy-nexus-code') return;
      output.textContent = `${e.data.type === 'error' ? 'خطأ: ' : ''}${e.data.value}`;
    };
    window.addEventListener('message', listener);
    document.body.append(frame);
    output.textContent = 'جارٍ التشغيل…';
    window.setTimeout(() => { window.removeEventListener('message', listener); frame.remove(); }, 1800);
  }
  if (event.target.id === 'pythonMode') {
    document.querySelector('#codeOutput').textContent = 'تشغيل Python يحتاج خدمة تنفيذ معزولة على الخادم؛ لم يتم إرسال الكود.';
  }
  if (event.target.id === 'exportStudents') {
    const csv = '\uFEFFاسم الطالب,رقم الدخول,الصف,المادة\n(عينة توضيحية),غير متاح,غير محدد,غير محدد\n';
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    link.download = 'egy-nexus-student-sample.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  }
});

const loginDialog = document.querySelector('#loginDialog');
document.querySelector('#loginButton').addEventListener('click', () => loginDialog.showModal());
document.querySelector('#closeLogin').addEventListener('click', () => loginDialog.close());
document.querySelector('#togglePassword').addEventListener('click', event => {
  const input = document.querySelector('#loginPassword');
  input.type = input.type === 'password' ? 'text' : 'password';
  event.currentTarget.setAttribute('aria-label', input.type === 'password' ? 'إظهار كلمة المرور' : 'إخفاء كلمة المرور');
});
document.querySelector('#menuButton').addEventListener('click', () => {
  sidebar.classList.toggle('open');
  document.querySelector('#sidebarScrim').classList.toggle('visible');
});
document.querySelector('#sidebarScrim').addEventListener('click', () => {
  sidebar.classList.remove('open');
  document.querySelector('#sidebarScrim').classList.remove('visible');
});

const themeToggle = document.querySelector('#themeToggle');
function setTheme(theme) {
  document.body.classList.toggle('theme-dark', theme === 'dark');
  themeToggle.textContent = theme === 'dark' ? '☼' : '☾';
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0e1728' : '#101a30';
}
setTheme(localStorage.getItem('egy-nexus-theme') || 'light');
themeToggle.addEventListener('click', () => {
  const theme = document.body.classList.contains('theme-dark') ? 'light' : 'dark';
  localStorage.setItem('egy-nexus-theme', theme);
  setTheme(theme);
});

let installPrompt;
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  document.querySelector('#installButton').hidden = false;
});
const appleTouchDevice = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (appleTouchDevice && !window.matchMedia('(display-mode: standalone)').matches) {
  document.querySelector('#installButton').hidden = false;
}
document.querySelector('#installButton').addEventListener('click', async () => {
  if (!installPrompt && appleTouchDevice) {
    window.alert('لتثبيت EGY Nexus على جهاز Apple، افتح قائمة المشاركة ثم اختر «إضافة إلى الشاشة الرئيسية».');
    return;
  }
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  document.querySelector('#installButton').hidden = true;
});
window.addEventListener('appinstalled', () => { document.querySelector('#installButton').hidden = true; });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('/service-worker.js').catch(error => console.error('تعذّر تسجيل Service Worker:', error));
}

const initialPage = window.location.hash.slice(1);
navigate(templates[initialPage] ? initialPage : 'home');
