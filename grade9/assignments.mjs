import { units } from './study/plan.mjs';
import { papers } from './study/papers.mjs';
import { practice } from './practice.mjs';

export const course = units.map((unit, i) => ({
  ...unit, number: i + 1, tasks: unit.paper === undefined ? practice(unit, i + 1) : papers[unit.paper]
}));

// A revised problem, key or marking scheme requires fresh approval and assignment.
const versions = new Map();
async function version(unit) {
  if (!versions.has(unit)) {
    const bytes = new TextEncoder().encode(JSON.stringify(course[unit - 1]));
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    versions.set(unit, Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, '0')).join(''));
  }
  return versions.get(unit);
}

const access = `FROM study_assignments a JOIN study_approvals v USING(teacher_id, unit)
  JOIN teachers t ON t.id = a.teacher_id AND t.active = 1 WHERE a.student_id = ?`;

export async function allowed(db, student, unit, teacher = null) {
  return Boolean(await db.prepare('SELECT 1 ' + access +
    ' AND a.unit = ? AND v.version = ? AND (? IS NULL OR a.teacher_id = ?)')
    .bind(student, unit, await version(unit), teacher, teacher).first());
}

export async function assignments({ db, session, teacher, method, data, fail, field, limit, json }) {
  if (!teacher) {
    if (method !== 'GET') fail(403, 'Chỉ giáo viên được giao bài.');
    const { results } = await db.prepare('SELECT a.unit, t.id, t.name, v.version ' + access +
      ' ORDER BY a.assigned_at DESC').bind(session.student_id).all();
    return json(await Promise.all(course.map(async unit => {
      const assigned = results.filter(row => row.unit === unit.number);
      if (assigned.length) {
        const current = await version(unit.number);
        const teachers = assigned.filter(row => row.version === current).map(({ id, name }) => ({ id, name }));
        if (teachers.length) return { ...unit, teachers };
      }
      return { number: unit.number, title: unit.title, locked: true };
    })));
  }
  const owner = session.teacher_id;
  if (method === 'GET') {
    const { results } = await db.prepare(`SELECT v.unit, v.version, v.approved_at,
      s.name, s.username, s.class_name, s.id, a.assigned_at FROM study_approvals v
      LEFT JOIN study_assignments a USING(teacher_id, unit) LEFT JOIN students s ON s.id = a.student_id
      WHERE v.teacher_id = ? ORDER BY a.assigned_at DESC`).bind(owner).all();
    return json(await Promise.all(course.map(async unit => {
      const current = await version(unit.number);
      const rows = results.filter(row => row.unit === unit.number && row.version === current);
      return { ...unit, version: current, approved: rows[0]?.approved_at,
        students: rows.filter(row => row.id).map(({ id, name, username, class_name }) => ({ id, name, username, class_name })) };
    })));
  }

  const { unit, action } = data;
  if (!Number.isInteger(unit) || !course[unit - 1]) fail(400, 'Chọn lại buổi học.');
  const current = await version(unit);
  if (data.version !== current) fail(409, 'Đề đã thay đổi. Hãy tải lại để xem và duyệt phiên bản mới.');
  if (action === 'approve') {
    // Replacing a stale approval cascades to its old recipients, never publishing a revision automatically.
    await db.prepare(`INSERT OR REPLACE INTO study_approvals (teacher_id, unit, version)
      SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM study_approvals WHERE teacher_id = ? AND unit = ? AND version = ?)`)
      .bind(owner, unit, current, owner, unit, current).run();
  } else if (action === 'withdraw') {
    await db.prepare('DELETE FROM study_approvals WHERE teacher_id = ? AND unit = ? AND version = ?')
      .bind(owner, unit, current).run();
  } else if (action === 'revoke') {
    await db.prepare('DELETE FROM study_assignments WHERE teacher_id = ? AND unit = ? AND student_id = ?')
      .bind(owner, unit, field(data, 'student', 1, 64)).run();
  } else if (action === 'lookup' || action === 'assign') {
    await limit(db, 'assign:' + owner, 240, 3600);
    const username = field(data, 'username', 3, 32).toLowerCase();
    const student = await db.prepare('SELECT id, name, username, class_name FROM students WHERE username = ? AND active = 1')
      .bind(username).first();
    if (!student) fail(404, 'Không tìm thấy tài khoản học sinh đang hoạt động.');
    if (action === 'lookup') return json(student);
    if (student.id !== data.student) fail(409, 'Hãy kiểm tra lại tài khoản học sinh.');
    const saved = await db.prepare(`INSERT INTO study_assignments (teacher_id, unit, student_id)
      SELECT teacher_id, unit, ? FROM study_approvals WHERE teacher_id = ? AND unit = ? AND version = ?
      ON CONFLICT DO NOTHING`).bind(student.id, owner, unit, current).run();
    if (!saved.meta.changes) fail(409, 'Đề chưa được duyệt hoặc học sinh đã nhận bài. Hãy tải lại danh sách.');
  } else fail(400, 'Thao tác không hợp lệ.');
  return json({ ok: true });
}
