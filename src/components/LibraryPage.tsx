import React, { useEffect, useState } from 'react';
import { surveyQuestions } from '../data/content';
import { LibraryResource, Session, SurveyResponse } from '../types';
import { exportSurveyCsv } from '../utils/csv';
import { SurveyStatsView } from './SurveyStatsView';

interface LibraryPageProps {
  session: Session | null;
  resources: LibraryResource[];
  surveys: SurveyResponse[];
  onAddResource: (resource: Omit<LibraryResource, 'id'>) => Promise<void>;
  onAddSurvey: (survey: Omit<SurveyResponse, 'id'>) => Promise<void>;
  onRequireLogin: () => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

type LibrarySubpage = 'home' | 'video' | 'survey' | 'info';

export const LibraryPage: React.FC<LibraryPageProps> = ({
  session,
  resources,
  surveys,
  onAddResource,
  onAddSurvey,
  onRequireLogin,
  onNotify,
}) => {
  const [subpage, setSubpage] = useState<LibrarySubpage>('home');

  // Upload resource state
  const [resTitle, setResTitle] = useState('');
  const [resDesc, setResDesc] = useState('');
  const [resFile, setResFile] = useState<File | null>(null);

  // Survey state
  const [surveyStudent, setSurveyStudent] = useState('');
  const [surveyClass, setSurveyClass] = useState('6A4');
  const [surveyAnswers, setSurveyAnswers] = useState<Record<string, string[]>>({});
  const [surveyOther, setSurveyOther] = useState('');
  const [submittingRes, setSubmittingRes] = useState(false);
  const [submittingSurvey, setSubmittingSurvey] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);

  useEffect(() => {
    if (session?.user && !surveyStudent) {
      setSurveyStudent(session.user);
    }
  }, [session, surveyStudent]);

  const handleOpenSubpage = (target: LibrarySubpage) => {
    setSubpage(target);
    setResTitle('');
    setResDesc('');
    setResFile(null);
    setFileInputKey((k) => k + 1);
  };

  const handleResourceSubmit = async (
    e: React.FormEvent,
    kind: 'video' | 'infographic'
  ) => {
    e.preventDefault();
    if (!session) {
      onNotify('info', 'Em hãy đăng nhập trước khi gửi tài liệu.');
      onRequireLogin();
      return;
    }
    if (!resFile) return;

    const valid =
      kind === 'video'
        ? /^video\/(mp4|webm)$/.test(resFile.type)
        : /^image\/(jpeg|png|webp)$/.test(resFile.type);
    if (!valid) {
      onNotify(
        'error',
        kind === 'video'
          ? 'Chỉ chọn video MP4 hoặc WEBM.'
          : 'Chỉ chọn ảnh JPG, PNG hoặc WEBP.'
      );
      return;
    }
    if (resFile.size > 1.5 * 1024 * 1024) {
      onNotify('error', 'Tệp vượt quá 1,5 MB trong bản thử nghiệm.');
      return;
    }

    setSubmittingRes(true);
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(resFile);
      });
      const item: Omit<LibraryResource, 'id'> = {
        kind,
        title: resTitle.trim(),
        desc: resDesc.trim(),
        data,
        owner: session.user,
        author: session.user,
        time: new Date().toLocaleString('vi-VN'),
        status: session.role === 'admin' ? 'Đã duyệt' : 'Chờ duyệt',
        reason: '',
      };
      await onAddResource(item);
      setResTitle('');
      setResDesc('');
      setResFile(null);
      setFileInputKey((k) => k + 1);
      onNotify(
        'success',
        session.role === 'admin'
          ? 'Đã đăng tài liệu lên thư viện dùng chung.'
          : 'Đã gửi tài liệu, đang chờ quản trị viên duyệt. Tài liệu chưa hiển thị công khai.'
      );
    } catch {
      onNotify('error', 'Không lưu được tệp lên hệ thống. Hãy thử tệp nhỏ hơn.');
    } finally {
      setSubmittingRes(false);
    }
  };

  const toggleSurveyOption = (qId: string, option: string, multi?: boolean) => {
    setSurveyAnswers((prev) => {
      const current = prev[qId] || [];
      if (!multi) {
        return { ...prev, [qId]: [option] };
      }
      if (current.includes(option)) {
        return { ...prev, [qId]: current.filter((x) => x !== option) };
      }
      return { ...prev, [qId]: [...current, option] };
    });
  };

  const handleSurveySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    for (const q of surveyQuestions) {
      if (!q.multi && !(surveyAnswers[q.id]?.length)) {
        onNotify('info', 'Em hãy trả lời đầy đủ các câu hỏi.');
        return;
      }
    }
    const response: Omit<SurveyResponse, 'id'> = {
      student: surveyStudent.trim(),
      className: surveyClass.trim(),
      time: new Date().toLocaleString('vi-VN'),
      answers: surveyAnswers,
      other: surveyOther.trim(),
    };
    setSubmittingSurvey(true);
    try {
      await onAddSurvey(response);
      setSurveyStudent(session?.user || '');
      setSurveyClass('6A4');
      setSurveyAnswers({});
      setSurveyOther('');
      onNotify('success', 'Đã ghi nhận phiếu khảo sát. Cảm ơn em!');
    } catch {
      onNotify('error', 'Không lưu được kết quả lên hệ thống.');
    } finally {
      setSubmittingSurvey(false);
    }
  };

  const handleExportSurveyCsv = () => {
    if (!surveys.length) {
      onNotify('info', 'Chưa có dữ liệu khảo sát để xuất.');
      return;
    }
    exportSurveyCsv(surveys);
  };

  const renderResourceSection = (kind: 'video' | 'infographic') => {
    const isVideo = kind === 'video';
    const approved = resources.filter(
      (x) => x.kind === kind && x.status === 'Đã duyệt'
    );
    const mine = session
      ? resources.filter((x) => x.kind === kind && x.owner === session.user)
      : [];

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
          <div className="mb-4">
            <button
              type="button"
              onClick={() => handleOpenSubpage('home')}
              className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
            >
              ← Quay lại Thư viện
            </button>
          </div>

          <h3 className="m-0 mb-3 text-2xl font-bold text-[#073b78]">
            {isVideo ? '🎥 Video kỹ năng' : '🖼️ Infographic'}
          </h3>
          <p className="mb-4 text-[17px] leading-relaxed text-[#17324d]">
            {isVideo
              ? 'Chỉ đăng video trong khu vực này. Video do học sinh gửi sẽ chờ quản trị viên duyệt; video do quản trị viên đăng được hiển thị ngay.'
              : 'Chỉ đăng ảnh infographic trong khu vực này. Bài do học sinh gửi sẽ chờ quản trị viên duyệt trước khi hiển thị.'}
          </p>

          <form
            onSubmit={(e) => handleResourceSubmit(e, kind)}
            className="grid gap-4"
          >
            <label className="block text-[16px] font-semibold text-[#17324d]">
              {isVideo ? 'Tiêu đề video' : 'Tiêu đề infographic'}
              <input
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                required
                maxLength={120}
                placeholder={
                  isVideo ? 'Nhập tiêu đề video' : 'Nhập tiêu đề infographic'
                }
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Mô tả ngắn
              <textarea
                value={resDesc}
                onChange={(e) => setResDesc(e.target.value)}
                maxLength={1000}
                rows={3}
                placeholder={
                  isVideo ? 'Giới thiệu video' : 'Giới thiệu infographic'
                }
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
              />
            </label>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              {isVideo
                ? 'Chọn video (MP4/WEBM)'
                : 'Chọn ảnh infographic (JPG/PNG/WEBP)'}
              <input
                key={`${kind}-${fileInputKey}`}
                type="file"
                required
                accept={isVideo ? 'video/mp4,video/webm' : 'image/jpeg,image/png,image/webp'}
                onChange={(e) => setResFile(e.target.files?.[0] || null)}
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
              />
            </label>

            <div className="text-[15px] text-[#556b82]">
              Bản thử nghiệm giới hạn tệp 1,5 MB.
            </div>

            <div>
              <button
                type="submit"
                disabled={submittingRes}
                className="min-h-[46px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-3 text-[16px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
              >
                {submittingRes
                  ? 'Đang gửi...'
                  : isVideo
                  ? 'Gửi video'
                  : 'Gửi infographic'}
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
          <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
            {isVideo
              ? '📺 Video đã được duyệt'
              : '🖼️ Infographic đã được duyệt'}
          </h3>
          {approved.length ? (
            <div className="space-y-4">
              {approved.map((r) => (
                <article
                  key={r.id}
                  className="overflow-hidden rounded-xl border border-[#d7e7f5] p-5"
                >
                  <h4 className="m-0 mb-1.5 text-xl font-bold text-[#073b78]">
                    {r.kind === 'video' ? '🎥' : '🖼️'} {r.title}
                  </h4>
                  <div className="mb-3 flex flex-wrap items-center gap-2 text-[15px] text-[#556b82]">
                    <span>{r.author}</span>
                    <span aria-hidden="true">·</span>
                    <span>{r.time}</span>
                  </div>
                  {r.desc && (
                    <p className="m-0 text-[17px] leading-relaxed text-[#17324d]">
                      {r.desc}
                    </p>
                  )}
                  {r.data &&
                    (r.kind === 'video' ? (
                      <video
                        controls
                        preload="metadata"
                        src={r.data}
                        className="mx-auto mt-3 block max-h-[360px] max-w-full rounded-xl bg-[#eef4f8]"
                      />
                    ) : (
                      <img
                        src={r.data}
                        alt={r.title}
                        className="mx-auto mt-3 block max-h-[360px] max-w-full rounded-xl bg-[#eef4f8]"
                      />
                    ))}
                </article>
              ))}
            </div>
          ) : (
            <p className="m-0 text-[17px] text-[#4f657a]">
              {isVideo
                ? 'Chưa có video được duyệt.'
                : 'Chưa có infographic được duyệt.'}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
          <h3 className="m-0 mb-4 text-2xl font-bold text-[#073b78]">
            {isVideo ? '📋 Video em đã gửi' : '📋 Infographic em đã gửi'}
          </h3>
          {!session ? (
            <p className="m-0 text-[17px] text-[#4f657a]">
              {isVideo
                ? 'Đăng nhập để xem trạng thái video.'
                : 'Đăng nhập để xem trạng thái infographic.'}
            </p>
          ) : mine.length ? (
            <div className="space-y-3">
              {mine.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-[#d7e7f5] p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <b className="text-[18px] text-[#073b78]">{r.title}</b>
                    <span
                      className={`text-[15px] font-bold ${
                        r.status === 'Đã duyệt'
                          ? 'text-[#167343]'
                          : r.status === 'Không duyệt'
                          ? 'text-[#a12626]'
                          : 'text-[#805500]'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <div className="mt-1 text-[15px] text-[#556b82]">{r.time}</div>
                  {r.reason && (
                    <p className="mt-2 mb-0 text-[16px] text-[#17324d]">
                      Ghi chú: {r.reason}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="m-0 text-[17px] text-[#4f657a]">
              Em chưa gửi tài liệu nào.
            </p>
          )}
        </div>
      </div>
    );
  };

  if (subpage === 'video') return renderResourceSection('video');
  if (subpage === 'info') return renderResourceSection('infographic');

  if (subpage === 'survey') {
    let lastGroup = '';
    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
          <div className="mb-4">
            <button
              type="button"
              onClick={() => handleOpenSubpage('home')}
              className="min-h-[44px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
            >
              ← Quay lại Thư viện
            </button>
          </div>

          <h3 className="m-0 mb-3 text-2xl font-bold text-[#073b78]">
            📝 Phiếu khảo sát học sinh
          </h3>
          <p className="mb-4 text-[17px] leading-relaxed text-[#17324d]">
            Phiếu khảo sát được xây dựng theo 5 phiếu trong tài liệu đính kèm.
            Em hãy trả lời theo suy nghĩ và trải nghiệm của mình; đây không phải
            bài kiểm tra xếp loại.
          </p>
          <div className="mb-5 rounded-xl border border-[#d4eafa] bg-[#eff8ff] p-4 text-[16px] leading-relaxed text-[#17324d]">
            Các câu hỏi và lựa chọn được giữ theo phiếu khảo sát nguồn. Phiếu số
            2 chỉ liệt kê các nhóm cảm xúc, không có thang điểm trong tài liệu
            nên dùng hình thức chọn nhiều đáp án.
          </div>

          <form onSubmit={handleSurveySubmit} className="grid gap-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-[16px] font-semibold text-[#17324d]">
                Mã học sinh / tên tài khoản
                <input
                  value={surveyStudent}
                  onChange={(e) => setSurveyStudent(e.target.value)}
                  required
                  maxLength={60}
                  placeholder="Nhập mã hoặc tài khoản học sinh"
                  className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
                />
              </label>
              <label className="block text-[16px] font-semibold text-[#17324d]">
                Lớp
                <input
                  value={surveyClass}
                  onChange={(e) => setSurveyClass(e.target.value)}
                  required
                  maxLength={20}
                  className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
                />
              </label>
            </div>

            {surveyQuestions.map((q) => {
              const showGroup = q.group !== lastGroup;
              lastGroup = q.group;
              const selected = surveyAnswers[q.id] || [];
              return (
                <React.Fragment key={q.id}>
                  {showGroup && (
                    <h4 className="mt-3 mb-0 text-xl font-bold text-[#073b78]">
                      {q.group}
                    </h4>
                  )}
                  <fieldset className="rounded-xl border border-[#d7e7f5] p-4">
                    <legend className="px-1.5 text-[17px] font-bold leading-snug text-[#17324d]">
                      {q.text}
                    </legend>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {q.opts.map((op) => {
                        const checked = selected.includes(op);
                        return (
                          <label
                            key={op}
                            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-[16px] leading-snug transition ${
                              checked
                                ? 'border-[#0877d9] bg-[#eef7ff] font-semibold text-[#073b78]'
                                : 'border-[#dce8f2] bg-[#fbfdff] text-[#17324d] hover:bg-[#eff7fe]'
                            }`}
                          >
                            <input
                              type={q.multi ? 'checkbox' : 'radio'}
                              name={q.id}
                              checked={checked}
                              onChange={() =>
                                toggleSurveyOption(q.id, op, q.multi)
                              }
                              className="mt-1 h-5 w-5 shrink-0"
                            />
                            <span>{op}</span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                </React.Fragment>
              );
            })}

            <div className="rounded-xl border border-[#d4eafa] bg-[#eff8ff] p-4 text-[16px] leading-relaxed text-[#17324d]">
              Nếu chọn “Ý kiến khác”, có thể ghi rõ ý kiến ở ô bên dưới (không
              bắt buộc).
            </div>

            <label className="block text-[16px] font-semibold text-[#17324d]">
              Ý kiến khác / chia sẻ thêm
              <textarea
                value={surveyOther}
                onChange={(e) => setSurveyOther(e.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Không bắt buộc"
                className="mt-2 block w-full rounded-xl border border-[#c9d9e7] px-4 py-3 text-[16px] text-[#17324d]"
              />
            </label>

            <div>
              <button
                type="submit"
                disabled={submittingSurvey}
                className="min-h-[46px] cursor-pointer rounded-xl bg-[#0877d9] px-5 py-3 text-[16px] font-semibold text-white transition hover:bg-[#0663b8] disabled:opacity-60"
              >
                {submittingSurvey ? 'Đang lưu...' : 'Gửi phiếu khảo sát'}
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
          <h3 className="m-0 mb-2 text-2xl font-bold text-[#073b78]">
            📊 Kết quả thống kê tổng thể
          </h3>
          <p className="mb-4 text-[16px] text-[#4f657a]">
            Thống kê toàn bộ các lượt khảo sát đã được ghi nhận trên hệ thống,
            gồm số lượng và tỷ lệ chọn từng phương án.
          </p>
          <SurveyStatsView surveys={surveys} />
          <div className="mt-5">
            <button
              type="button"
              onClick={handleExportSurveyCsv}
              className="min-h-[46px] cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-5 py-3 text-[16px] font-semibold text-[#073b78] transition hover:bg-[#dcecfb]"
            >
              Xuất dữ liệu khảo sát CSV
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#d7e7f5] bg-white p-6 shadow-sm">
      <h3 className="m-0 mb-3 text-2xl font-bold text-[#073b78]">
        📚 Thư viện tài liệu
      </h3>
      <p className="mb-5 text-[17px] leading-relaxed text-[#17324d]">
        Chọn đúng khu vực em muốn xem. Nội dung đăng tải ở từng khu vực sẽ được
        quản trị viên duyệt trước khi hiển thị công khai nếu người gửi là học
        sinh.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div
          role="button"
          tabIndex={0}
          onClick={() => handleOpenSubpage('video')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenSubpage('video');
            }
          }}
          className="flex cursor-pointer flex-col justify-between rounded-2xl border border-[#d7e7f5] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#8dc3ee]"
        >
          <div>
            <h4 className="m-0 mb-2 text-[19px] font-bold text-[#07569c]">
              🎥 Video kỹ năng
            </h4>
            <p className="m-0 mb-4 text-[16px] leading-relaxed text-[#4f657a]">
              Nhấn vào đây để xem video hoặc gửi video kỹ năng.
            </p>
          </div>
          <button
            type="button"
            className="min-h-[44px] w-full cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2.5 text-[16px] font-semibold text-[#073b78]"
          >
            Mở mục Video kỹ năng
          </button>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => handleOpenSubpage('survey')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenSubpage('survey');
            }
          }}
          className="flex cursor-pointer flex-col justify-between rounded-2xl border border-[#d7e7f5] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#8dc3ee]"
        >
          <div>
            <h4 className="m-0 mb-2 text-[19px] font-bold text-[#07569c]">
              📝 Phiếu khảo sát
            </h4>
            <p className="m-0 mb-4 text-[16px] leading-relaxed text-[#4f657a]">
              Nhấn vào đây để làm phiếu khảo sát và xem thống kê tổng thể.
            </p>
          </div>
          <button
            type="button"
            className="min-h-[44px] w-full cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2.5 text-[16px] font-semibold text-[#073b78]"
          >
            Mở Phiếu khảo sát
          </button>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => handleOpenSubpage('info')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenSubpage('info');
            }
          }}
          className="flex cursor-pointer flex-col justify-between rounded-2xl border border-[#d7e7f5] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#8dc3ee]"
        >
          <div>
            <h4 className="m-0 mb-2 text-[19px] font-bold text-[#07569c]">
              🖼️ Infographic
            </h4>
            <p className="m-0 mb-4 text-[16px] leading-relaxed text-[#4f657a]">
              Nhấn vào đây để xem hoặc gửi infographic.
            </p>
          </div>
          <button
            type="button"
            className="min-h-[44px] w-full cursor-pointer rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2.5 text-[16px] font-semibold text-[#073b78]"
          >
            Mở mục Infographic
          </button>
        </div>
      </div>
    </div>
  );
};
