import { surveyQuestions } from '../data/content';
import { RecordItem, SurveyResponse } from '../types';

function downloadCsv(filename: string, headers: string[], rows: string[][]): void {
  const csv = [headers, ...rows]
    .map((row) =>
      row.map((v) => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')
    )
    .join('\r\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const el = document.createElement('a');
  el.href = url;
  el.download = filename;
  el.click();
  URL.revokeObjectURL(url);
}

export function exportRecordsCsv(records: RecordItem[]): void {
  const headers = [
    'Thời gian',
    'Lớp',
    'Người gửi',
    'Loại',
    'Mức độ',
    'Từ khóa cảnh báo',
    'Tiêu đề',
    'Nội dung',
    'Trạng thái',
    'Ghi chú của GVCN',
  ];
  const rows = records.map((x) => [
    x.time,
    x.cls,
    x.student,
    x.type,
    x.urgent ? 'Khẩn cấp' : 'Bình thường',
    (x.urgentKeywords || []).join('; '),
    x.title,
    x.content,
    x.status,
    x.teacherNote || '',
  ]);
  downloadCsv('Du_lieu_chia_se_lop_6A4.csv', headers, rows);
}

export function exportSurveyCsv(surveys: SurveyResponse[]): void {
  const headers = [
    'Thời gian',
    'Lớp',
    'Mã/tên tài khoản',
    ...surveyQuestions.map((q) => q.text),
    'Ý kiến khác',
  ];
  const rows = surveys.map((r) => [
    r.time,
    r.className,
    r.student,
    ...surveyQuestions.map((q) => (r.answers[q.id] || []).join('; ')),
    r.other || '',
  ]);
  downloadCsv('Khao_sat_cam_xuc_lop_6A4.csv', headers, rows);
}
