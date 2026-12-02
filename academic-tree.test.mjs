import test from 'node:test';
import assert from 'node:assert/strict';
import { AcademicTreeStore } from './academic-tree.js';

class MemoryStorage {
  constructor() { this.values = new Map(); }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
}

function createStore() {
  return new AcademicTreeStore(new MemoryStorage());
}

test('stores unbounded custom hierarchy and combines shared and track subjects', () => {
  const store = createStore();
  const grade = store.addGrade('مسار تجريبي واسع').grades.at(-1);
  const term = store.addTerm(grade.id, 'فصل خاص').grades.find(item => item.id === grade.id).terms[0];
  const shared = store.addSubject({ termId: term.id, name: 'مادة مشتركة مخصصة' });
  const tracks = [];

  for (let index = 0; index < 8; index += 1) {
    const updated = store.addTrack(term.id, `تخصص مخصص ${index + 1}`);
    tracks.push(updated.grades.find(item => item.id === grade.id).terms[0].tracks.at(-1));
  }
  const specialty = store.addSubject({ trackId: tracks[7].id, name: 'مادة تخصصية مخصصة' });
  const curriculum = store.getStudentCurriculum(grade.id, term.id, tracks[7].id);

  assert.equal(curriculum.sharedSubjects[0].id, shared.grades.find(item => item.id === grade.id).terms[0].sharedSubjects[0].id);
  assert.equal(curriculum.trackSubjects[0].name, 'مادة تخصصية مخصصة');
  assert.equal(curriculum.term.tracks.length, 8);
  assert.ok(specialty);
});

test('keeps lesson names as strings and migrates older preview seed data', () => {
  const storage = new MemoryStorage();
  const store = new AcademicTreeStore(storage);
  const tree = store.getTree();
  const lesson = tree.grades[1].terms[0].tracks[1].subjects[0].units[0].lessons[0];
  assert.equal(lesson.name, 'مفهوم الدالة');

  lesson.name = { id: 'legacy-id', name: 'اسم درس قديم' };
  storage.setItem('egy-nexus-academic-tree-v1', JSON.stringify(tree));
  assert.equal(store.getItem(lesson.id).name, 'اسم درس قديم');
});

test('supports renaming and confirmation data for cascading deletion', () => {
  const store = createStore();
  const grade = store.addGrade('صف قابل للحذف').grades.at(-1);
  let tree = store.addTerm(grade.id, 'فصل للتجربة');
  const term = tree.grades.find(item => item.id === grade.id).terms[0];
  tree = store.addSubject({ termId: term.id, name: 'مادة تجريبية' });
  const subject = tree.grades.find(item => item.id === grade.id).terms[0].sharedSubjects[0];
  tree = store.addUnit(subject.id, 'وحدة تجريبية');
  const unit = tree.grades.find(item => item.id === grade.id).terms[0].sharedSubjects[0].units[0];
  tree = store.addLesson(unit.id, 'درس تجريبي');
  const lesson = tree.grades.find(item => item.id === grade.id).terms[0].sharedSubjects[0].units[0].lessons[0];

  store.updateName(lesson.id, 'درس بعنوان حر');
  assert.equal(store.getItem(lesson.id).name, 'درس بعنوان حر');
  assert.equal(store.previewDelete(subject.id).descendants, 2);
  assert.equal(store.previewDelete(grade.id).descendants, 4);
  assert.equal(store.deleteItem(grade.id).descendants, 4);
  assert.equal(store.getItem(grade.id), null);
});
