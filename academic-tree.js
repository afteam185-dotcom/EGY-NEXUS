const STORAGE_KEY = 'egy-nexus-academic-tree-v1';

function makeId() {
  return crypto.randomUUID();
}

function makeLesson(name) {
  return { id: makeId(), name };
}

function makeUnit(name, lessons = []) {
  return {
    id: makeId(),
    name,
    lessons: lessons.map(lesson => typeof lesson === 'string' ? makeLesson(lesson) : lesson),
  };
}

function makeSubject(name, units = []) {
  return { id: makeId(), name, units };
}

function makeTerm(name, sharedSubjects = [], tracks = []) {
  return { id: makeId(), name, sharedSubjects, tracks };
}

function makeGrade(name, terms = []) {
  return { id: makeId(), name, terms };
}

function createExampleTree() {
  const firstTerm = makeTerm('الفصل الدراسي الأول', [
    makeSubject('اللغة العربية', [
      makeUnit('النصوص والقراءة', [makeLesson('قيمة العمل'), makeLesson('مصر تتحدث عن نفسها')]),
    ]),
    makeSubject('اللغة الإنجليزية', [
      makeUnit('الوحدة الأولى', [makeLesson('أساسيات التواصل')]),
    ]),
  ], [
    {
      id: makeId(),
      name: 'علمي علوم',
      subjects: [
        makeSubject('الأحياء', [makeUnit('الخلية', [makeLesson('تركيب الخلية')])]),
        makeSubject('الكيمياء', [makeUnit('بنية الذرة', [makeLesson('مكونات الذرة')])]),
      ],
    },
    {
      id: makeId(),
      name: 'علمي رياضة',
      subjects: [
        makeSubject('الرياضيات', [makeUnit('الدوال', [makeLesson('مفهوم الدالة'), makeLesson('تمثيل الدوال')])]),
        makeSubject('الفيزياء', [makeUnit('الحركة', [makeLesson('قوانين الحركة')])]),
      ],
    },
    {
      id: makeId(),
      name: 'أدبي',
      subjects: [
        makeSubject('التاريخ', [makeUnit('مصر القديمة', [makeLesson('الحضارة المصرية القديمة')])]),
        makeSubject('الجغرافيا', [makeUnit('السكان', [makeLesson('توزيع السكان')])]),
      ],
    },
  ]);
  return {
    schemaVersion: 1,
    grades: [
      makeGrade('الصف الأول الثانوي', [
        makeTerm('الفصل الدراسي الأول', [
          makeSubject('اللغة العربية'),
          makeSubject('اللغة الإنجليزية'),
        ], []),
        makeTerm('الفصل الدراسي الثاني', [], []),
      ]),
      makeGrade('الصف الثاني الثانوي', [
        firstTerm,
        makeTerm('الفصل الدراسي الثاني', [], []),
      ]),
    ],
  };
}

function assertTree(tree) {
  if (!tree || tree.schemaVersion !== 1 || !Array.isArray(tree.grades)) {
    throw new Error('بيانات الشجرة الأكاديمية غير صالحة.');
  }
}

function migrateLessonNames(tree) {
  let changed = false;
  for (const grade of tree.grades) {
    for (const term of grade.terms) {
      const subjects = [...term.sharedSubjects, ...term.tracks.flatMap(track => track.subjects)];
      for (const subject of subjects) {
        for (const unit of subject.units) {
          for (const lesson of unit.lessons) {
            if (typeof lesson.name === 'object' && typeof lesson.name?.name === 'string') {
              lesson.name = lesson.name.name;
              changed = true;
            }
          }
        }
      }
    }
  }
  return changed;
}

function locate(tree, id) {
  function search(collection, kind) {
    for (let index = 0; index < collection.length; index += 1) {
      const item = collection[index];
      if (item.id === id) return { item, kind, collection, index };

      let childCollections = [];
      if (kind === 'grade') childCollections = [['term', item.terms]];
      if (kind === 'term') childCollections = [['sharedSubject', item.sharedSubjects], ['track', item.tracks]];
      if (kind === 'track') childCollections = [['trackSubject', item.subjects]];
      if (['sharedSubject', 'trackSubject'].includes(kind)) childCollections = [['unit', item.units]];
      if (kind === 'unit') childCollections = [['lesson', item.lessons]];
      for (const [childKind, children] of childCollections) {
        const found = search(children, childKind);
        if (found) return found;
      }
    }
    return null;
  }
  return search(tree.grades, 'grade');
}

function countDescendants(item, kind) {
  if (kind === 'grade') {
    return item.terms.reduce((total, term) => total + 1 + countDescendants(term, 'term'), 0);
  }
  if (kind === 'term') {
    return item.sharedSubjects.reduce((sum, subject) => sum + 1 + countDescendants(subject, 'subject'), 0)
      + item.tracks.reduce((sum, track) => sum + 1 + countDescendants(track, 'track'), 0);
  }
  if (kind === 'track') {
    return item.subjects.reduce((sum, subject) => sum + 1 + countDescendants(subject, 'subject'), 0);
  }
  if (kind === 'subject' || kind === 'sharedSubject' || kind === 'trackSubject') {
    return item.units.reduce((sum, unit) => sum + 1 + countDescendants(unit, 'unit'), 0);
  }
  if (kind === 'unit') return item.lessons.length;
  return 0;
}

function resolveParent(tree, id, expectedKind) {
  const parent = locate(tree, id);
  if (!parent || parent.kind !== expectedKind) throw new Error('العنصر الأب غير موجود أو غير صالح.');
  return parent.item;
}

function resolveSubject(tree, id) {
  const subject = locate(tree, id);
  if (!subject || !['sharedSubject', 'trackSubject'].includes(subject.kind)) {
    throw new Error('المادة المطلوبة غير موجودة.');
  }
  return subject.item;
}

export class AcademicTreeStore {
  constructor(storage = globalThis.localStorage) {
    this.storage = storage;
  }

  getTree() {
    const raw = this.storage.getItem(STORAGE_KEY);
    if (raw === null) {
      const initialTree = createExampleTree();
      this.storage.setItem(STORAGE_KEY, JSON.stringify(initialTree));
      return initialTree;
    }
    let tree;
    try { tree = JSON.parse(raw); }
    catch { throw new Error('تعذّرت قراءة الشجرة المحفوظة. امسح بيانات المعاينة أو تواصل مع المسؤول.'); }
    assertTree(tree);
    if (migrateLessonNames(tree)) this.save(tree);
    return tree;
  }

  addGrade(name) {
    return this.mutate(tree => tree.grades.push(makeGrade(name)));
  }

  addTerm(gradeId, name) {
    return this.mutate(tree => resolveParent(tree, gradeId, 'grade').terms.push(makeTerm(name)));
  }

  addTrack(termId, name) {
    return this.mutate(tree => resolveParent(tree, termId, 'term').tracks.push({ id: makeId(), name, subjects: [] }));
  }

  addSubject({ termId, trackId, name }) {
    return this.mutate(tree => {
      const parent = trackId
        ? resolveParent(tree, trackId, 'track')
        : resolveParent(tree, termId, 'term');
      (trackId ? parent.subjects : parent.sharedSubjects).push(makeSubject(name));
    });
  }

  addUnit(subjectId, name) {
    return this.mutate(tree => resolveSubject(tree, subjectId).units.push(makeUnit(name)));
  }

  addLesson(unitId, name) {
    return this.mutate(tree => resolveParent(tree, unitId, 'unit').lessons.push(makeLesson(name)));
  }

  updateName(id, name) {
    return this.mutate(tree => {
      const result = locate(tree, id);
      if (!result) throw new Error('العنصر المطلوب غير موجود.');
      result.item.name = name;
    });
  }

  getItem(id) {
    const result = locate(this.getTree(), id);
    return result?.item || null;
  }

  previewDelete(id) {
    const result = locate(this.getTree(), id);
    if (!result) throw new Error('العنصر المطلوب غير موجود.');
    return { kind: result.kind, name: result.item.name, descendants: countDescendants(result.item, result.kind) };
  }

  deleteItem(id) {
    const tree = this.getTree();
    const result = locate(tree, id);
    if (!result) throw new Error('العنصر المطلوب غير موجود.');
    const removed = { kind: result.kind, name: result.item.name, descendants: countDescendants(result.item, result.kind) };
    result.collection.splice(result.index, 1);
    this.save(tree);
    return removed;
  }

  getStudentCurriculum(gradeId, termId, trackId) {
    const tree = this.getTree();
    const grade = tree.grades.find(item => item.id === gradeId);
    const term = grade?.terms.find(item => item.id === termId);
    if (!grade || !term) return null;
    const track = term.tracks.find(item => item.id === trackId);
    return {
      grade,
      term,
      track: track || null,
      sharedSubjects: term.sharedSubjects,
      trackSubjects: track?.subjects || [],
    };
  }

  mutate(callback) {
    const tree = this.getTree();
    callback(tree);
    this.save(tree);
    return tree;
  }

  save(tree) {
    assertTree(tree);
    this.storage.setItem(STORAGE_KEY, JSON.stringify(tree));
  }
}

export const academicTreeStore = new AcademicTreeStore();
