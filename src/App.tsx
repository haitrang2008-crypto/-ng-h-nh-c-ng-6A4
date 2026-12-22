import React, { useCallback, useEffect, useRef, useState } from 'react';
import defaultBannerImg from './assets/images/school_banner_default_1796825060487.jpg';
import { ActivitiesPage } from './components/ActivitiesPage';
import { AdminPage } from './components/AdminPage';
import { AiPage } from './components/AiPage';
import { AuthModal } from './components/AuthModal';
import { ConfirmModal } from './components/ConfirmModal';
import { EmotionPage } from './components/EmotionPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ConflictPage, SafetyPage, SkillsPage } from './components/GuidePages';
import { HomePage } from './components/HomePage';
import { KudosPage } from './components/KudosPage';
import { LibraryPage } from './components/LibraryPage';
import { SharePage } from './components/SharePage';
import { SituationsPage } from './components/SituationsPage';
import { ADMIN_EMAIL } from './data/content';
import {
  createActivityPostCloud,
  createEmotionCheckinCloud,
  createKudosCloud,
  createLibraryResourceCloud,
  createRecordCloud,
  createStudentNoteCloud,
  createSurveyCloud,
  incrementGlobalVisitCount,
  incrementSituationStatCloud,
  incrementTreeCounterCloud,
  moderateActivityPostCloud,
  moderateKudosCloud,
  moderateLibraryResourceCloud,
  saveAnnouncementCloud,
  saveBannerCloud,
  subscribeActivityPosts,
  subscribeAnnouncement,
  subscribeBanner,
  subscribeEmotionCheckins,
  subscribeKudos,
  subscribeLibraryResources,
  subscribeRecords,
  subscribeSituationStats,
  subscribeStudentNotes,
  subscribeSurveys,
  subscribeTreeStats,
  subscribeVisits,
  updateRecordCloud,
} from './services/firestoreDb';
import {
  appendRecordsToSheet,
  createSpreadsheetInDrive,
  DEFAULT_SPREADSHEET_NAME,
  extractSpreadsheetId,
  fetchRecordsFromSheet,
  findExistingSpreadsheetInDrive,
  getAccessToken,
  getSpreadsheetMetadata,
  googleSignIn,
  googleSignOut,
  initGoogleAuth,
  updateRecordStatusInSheet,
} from './services/googleWorkspace';
import {
  loadSession,
  loadSheetConfig,
  saveSession,
  saveSheetConfig,
} from './services/storage';
import {
  ActivityPost,
  ClassTreeStats,
  ConfirmModalState,
  EmotionCheckin,
  KudosItem,
  LibraryResource,
  PageId,
  PinnedAnnouncement,
  RecordItem,
  Session,
  SheetConfig,
  SituationStat,
  StudentNote,
  SurveyResponse,
  ToastState,
} from './types';

const NAV_ITEMS: Array<{ id: PageId; label: string }> = [
  { id: 'home', label: '🏠 Trang chủ' },
  { id: 'activities', label: '🎉 Hoạt động lớp 6A4' },
  { id: 'emotion', label: '💗 Góc cảm xúc' },
  { id: 'kudos', label: '🌸 Góc lời khen' },
  { id: 'share', label: '💬 Em cần chia sẻ' },
  { id: 'ai', label: '🤖 Hỏi – đáp cùng AI' },
  { id: 'skills', label: '🧠 Kiểm soát cảm xúc' },
  { id: 'conflict', label: '🤝 Giải quyết mâu thuẫn' },
  { id: 'safety', label: '🛡️ Phòng tránh bắt nạt' },
  { id: 'situations', label: '🎭 Tình huống thực tế' },
  { id: 'library', label: '📚 Thư viện tài liệu' },
];

function AppContent() {
  const [page, setPage] = useState<PageId>('home');
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [visitCount, setVisitCount] = useState<number>(1200);
  const [bannerData, setBannerData] = useState<string>('');
  const [announcement, setAnnouncement] = useState<PinnedAnnouncement | null>(
    null
  );
  const [treeStats, setTreeStats] = useState<ClassTreeStats>({
    checkins: 0,
    skills: 0,
  });
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [posts, setPosts] = useState<ActivityPost[]>([]);
  const [resources, setResources] = useState<LibraryResource[]>([]);
  const [surveys, setSurveys] = useState<SurveyResponse[]>([]);
  const [emotionCheckins, setEmotionCheckins] = useState<EmotionCheckin[]>([]);
  const [kudos, setKudos] = useState<KudosItem[]>([]);
  const [studentNotes, setStudentNotes] = useState<StudentNote[]>([]);
  const [situationStats, setSituationStats] = useState<
    Record<number, SituationStat>
  >({});

  const recordsRef = useRef<RecordItem[]>([]);
  useEffect(() => {
    recordsRef.current = records;
  }, [records]);

  // Google Workspace state (token is in-memory only via googleWorkspace.ts)
  const [googleEmail, setGoogleEmail] = useState<string | null>(null);
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [isLoggingInGoogle, setIsLoggingInGoogle] = useState(false);
  const [sheetConfig, setSheetConfig] = useState<SheetConfig | null>(() =>
    loadSheetConfig()
  );
  const [sheetBusy, setSheetBusy] = useState(false);

  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(
    null
  );
  const [toast, setToast] = useState<ToastState | null>(null);

  const notify = useCallback(
    (type: 'success' | 'error' | 'info', message: string) => {
      const id = Date.now();
      setToast({ id, type, message });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 5000);
    },
    []
  );

  // Cloud Firestore real-time subscriptions (shared across all users & devices)
  useEffect(() => {
    let active = true;
    const handleSyncError = () => {
      if (active) {
        notify(
          'error',
          'Kết nối dữ liệu tạm thời bị gián đoạn. Vui lòng kiểm tra mạng hoặc tải lại trang.'
        );
      }
    };

    incrementGlobalVisitCount()
      .then((count) => {
        if (active) setVisitCount(count);
      })
      .catch(() => {
        if (active) setVisitCount(1200);
      });

    const unsubVisits = subscribeVisits((count) => {
      if (active) setVisitCount(count);
    });
    const unsubBanner = subscribeBanner((nextBanner) => {
      if (active) setBannerData(nextBanner);
    }, handleSyncError);
    const unsubAnnouncement = subscribeAnnouncement((nextAnnouncement) => {
      if (active) setAnnouncement(nextAnnouncement);
    }, handleSyncError);
    const unsubTreeStats = subscribeTreeStats((nextTree) => {
      if (active) setTreeStats(nextTree);
    });
    const unsubPosts = subscribeActivityPosts((nextPosts) => {
      if (active) setPosts(nextPosts);
    }, handleSyncError);
    const unsubResources = subscribeLibraryResources((nextResources) => {
      if (active) setResources(nextResources);
    }, handleSyncError);
    const unsubRecords = subscribeRecords((nextRecords) => {
      if (active) setRecords(nextRecords);
    }, handleSyncError);
    const unsubSurveys = subscribeSurveys((nextSurveys) => {
      if (active) setSurveys(nextSurveys);
    }, handleSyncError);
    const unsubCheckins = subscribeEmotionCheckins((nextCheckins) => {
      if (active) setEmotionCheckins(nextCheckins);
    }, handleSyncError);
    const unsubKudos = subscribeKudos((nextKudos) => {
      if (active) setKudos(nextKudos);
    }, handleSyncError);
    const unsubSituationStats = subscribeSituationStats((nextStats) => {
      if (active) setSituationStats(nextStats);
    });

    return () => {
      active = false;
      unsubVisits();
      unsubBanner();
      unsubAnnouncement();
      unsubTreeStats();
      unsubPosts();
      unsubResources();
      unsubRecords();
      unsubSurveys();
      unsubCheckins();
      unsubKudos();
      unsubSituationStats();
    };
  }, [notify]);

  // Subscribe to private GVCN student notes ONLY when logged in as admin
  useEffect(() => {
    if (session?.role !== 'admin') {
      setStudentNotes([]);
      return;
    }
    let active = true;
    const unsub = subscribeStudentNotes((notes) => {
      if (active) setStudentNotes(notes);
    });
    return () => {
      active = false;
      unsub();
    };
  }, [session?.role]);

  useEffect(() => {
    const unsub = initGoogleAuth(
      (user, token) => {
        if (token) {
          setIsGoogleConnected(true);
          setGoogleEmail(user.email || null);
        }
      },
      () => {
        setIsGoogleConnected(false);
        setGoogleEmail(null);
      }
    );
    return () => unsub();
  }, []);

  const syncListToSheet = useCallback(
    async (
      token: string,
      config: SheetConfig,
      itemsToSync: RecordItem[]
    ): Promise<void> => {
      setSheetBusy(true);
      try {
        const syncedIds = await appendRecordsToSheet(token, config, itemsToSync);
        const idSet = new Set(syncedIds);
        await Promise.all(
          syncedIds.map((id) =>
            updateRecordCloud(String(id), { sheetSynced: true }).catch(() => {
              // Ignore partial sync state errors
            })
          )
        );
        setRecords((prev) =>
          prev.map((r) =>
            idSet.has(String(r.id)) ? { ...r, sheetSynced: true } : r
          )
        );
        notify(
          'success',
          `Đã lưu ${itemsToSync.length} mục lên Google Sheets (${config.spreadsheetName}).`
        );
      } catch (err) {
        notify(
          'error',
          err instanceof Error
            ? err.message
            : 'Không thể ghi dữ liệu lên Google Sheets.'
        );
      } finally {
        setSheetBusy(false);
      }
    },
    [notify]
  );

  const handleGoogleLogin = async () => {
    setIsLoggingInGoogle(true);
    try {
      const res = await googleSignIn();
      if (!res) return;
      setIsGoogleConnected(true);
      setGoogleEmail(res.user.email || null);
      notify(
        'success',
        `Đã kết nối Google: ${res.user.email || ADMIN_EMAIL}`
      );

      let found: SheetConfig | null = null;
      const saved = loadSheetConfig();
      if (saved?.spreadsheetId) {
        try {
          found = await getSpreadsheetMetadata(
            res.accessToken,
            saved.spreadsheetId
          );
        } catch {
          found = null;
        }
      }
      if (!found) {
        found = await findExistingSpreadsheetInDrive(res.accessToken);
      }

      if (found) {
        setSheetConfig(found);
        saveSheetConfig(found);
        const unsynced = recordsRef.current.filter((r) => !r.sheetSynced);
        if (unsynced.length > 0) {
          const targetConfig = found;
          setConfirmModal({
            title: 'Đồng bộ câu hỏi học sinh lên Google Sheets',
            message: `Đã tìm thấy bảng tính "${targetConfig.spreadsheetName}" trên Google Drive.\nCó ${unsynced.length} câu hỏi/chia sẻ đang chờ đồng bộ. Thầy/Cô có muốn ghi vào Google Sheets ngay không?`,
            confirmLabel: 'Ghi vào Google Sheets',
            onConfirm: async () => {
              await syncListToSheet(res.accessToken, targetConfig, unsynced);
            },
          });
        }
      } else {
        setConfirmModal({
          title: 'Tạo bảng tính mới trên Google Drive',
          message: `Chưa có bảng tính "${DEFAULT_SPREADSHEET_NAME}" trên Google Drive.\nThầy/Cô có muốn tạo bảng tính mới này để lưu câu hỏi và chia sẻ của học sinh không?`,
          confirmLabel: 'Tạo bảng tính',
          onConfirm: async () => {
            setSheetBusy(true);
            try {
              const created = await createSpreadsheetInDrive(res.accessToken);
              setSheetConfig(created);
              saveSheetConfig(created);
              notify(
                'success',
                `Đã tạo bảng tính "${created.spreadsheetName}" trên Google Drive.`
              );
              const unsynced = recordsRef.current.filter((r) => !r.sheetSynced);
              if (unsynced.length > 0) {
                await syncListToSheet(res.accessToken, created, unsynced);
              }
            } catch (err) {
              notify(
                'error',
                err instanceof Error
                  ? err.message
                  : 'Không thể tạo bảng tính trên Google Drive.'
              );
            } finally {
              setSheetBusy(false);
            }
          },
        });
      }
    } catch (err) {
      notify(
        'error',
        err instanceof Error
          ? err.message
          : 'Không thể đăng nhập bằng Google.'
      );
    } finally {
      setIsLoggingInGoogle(false);
    }
  };

  const handleGoogleLogout = async () => {
    await googleSignOut();
    setIsGoogleConnected(false);
    setGoogleEmail(null);
    notify('info', 'Đã ngắt kết nối Google Drive & Google Sheets.');
  };

  const handleCreateNewSheet = () => {
    const token = getAccessToken();
    if (!token) {
      notify('info', 'Vui lòng đăng nhập Google trước.');
      return;
    }
    setConfirmModal({
      title: 'Tạo bảng tính mới trên Google Drive',
      message: `Tạo bảng tính "${DEFAULT_SPREADSHEET_NAME}" trên Google Drive của tài khoản đang kết nối?`,
      confirmLabel: 'Tạo bảng tính',
      onConfirm: async () => {
        setSheetBusy(true);
        try {
          const created = await createSpreadsheetInDrive(token);
          setSheetConfig(created);
          saveSheetConfig(created);
          notify(
            'success',
            `Đã tạo bảng tính "${created.spreadsheetName}" trên Google Drive.`
          );
        } catch (err) {
          notify(
            'error',
            err instanceof Error ? err.message : 'Không tạo được bảng tính.'
          );
        } finally {
          setSheetBusy(false);
        }
      },
    });
  };

  const handleConnectExistingSheet = async (idOrUrl: string) => {
    const token = getAccessToken();
    if (!token) {
      notify('info', 'Vui lòng đăng nhập Google trước.');
      return;
    }
    const id = extractSpreadsheetId(idOrUrl);
    if (!id) {
      notify('error', 'Mã hoặc đường dẫn Google Sheet không hợp lệ.');
      return;
    }
    setSheetBusy(true);
    try {
      const meta = await getSpreadsheetMetadata(token, id);
      setSheetConfig(meta);
      saveSheetConfig(meta);
      notify('success', `Đã kết nối bảng tính "${meta.spreadsheetName}".`);
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : 'Không mở được bảng tính này.'
      );
    } finally {
      setSheetBusy(false);
    }
  };

  const handleSyncPendingToSheet = () => {
    const token = getAccessToken();
    if (!token || !sheetConfig) {
      notify('info', 'Vui lòng kết nối Google và chọn bảng tính trước.');
      return;
    }
    const unsynced = records.filter((r) => !r.sheetSynced);
    if (!unsynced.length) {
      notify('info', 'Tất cả câu hỏi và chia sẻ đã được đồng bộ.');
      return;
    }
    setConfirmModal({
      title: 'Xác nhận ghi dữ liệu vào Google Sheets',
      message: `Ghi ${unsynced.length} câu hỏi/chia sẻ của học sinh vào bảng tính "${sheetConfig.spreadsheetName}"?`,
      confirmLabel: 'Đồng bộ ngay',
      onConfirm: async () => {
        await syncListToSheet(token, sheetConfig, unsynced);
      },
    });
  };

  const handleLoadFromSheet = async () => {
    const token = getAccessToken();
    if (!token || !sheetConfig) {
      notify('info', 'Vui lòng kết nối Google và chọn bảng tính trước.');
      return;
    }
    setSheetBusy(true);
    try {
      const remoteRows = await fetchRecordsFromSheet(token, sheetConfig);
      const existingSignatures = new Set(
        records.map((r) => `${r.id}|${r.time}|${r.student}|${r.title}`)
      );
      const existingIds = new Set(records.map((r) => String(r.id)));
      let importedCount = 0;

      for (const r of remoteRows) {
        const sig = `${r.id}|${r.time}|${r.student}|${r.title}`;
        if (existingIds.has(String(r.id)) || existingSignatures.has(sig)) {
          continue;
        }
        await createRecordCloud({
          time: r.time,
          cls: r.cls || '6A4',
          student: r.student,
          owner: r.owner || r.student,
          type: r.type,
          title: r.title,
          content: r.content,
          status: r.status,
          sheetSynced: true,
        });
        importedCount++;
      }

      notify(
        'success',
        importedCount > 0
          ? `Đã nhập ${importedCount} dòng mới từ Google Sheets vào hệ thống.`
          : `Đã kiểm tra ${remoteRows.length} dòng từ Google Sheets; tất cả đã có trên hệ thống.`
      );
    } catch (err) {
      notify(
        'error',
        err instanceof Error
          ? err.message
          : 'Không tải được dữ liệu từ Google Sheets.'
      );
    } finally {
      setSheetBusy(false);
    }
  };

  const handleSubmitRecord = async (
    payload: Omit<RecordItem, 'id' | 'time' | 'status'>
  ) => {
    try {
      const savedRecord = await createRecordCloud({
        time: new Date().toLocaleString('vi-VN'),
        ...payload,
        status: 'Chưa xử lý',
        sheetSynced: false,
      });

      const token = getAccessToken();
      if (token && sheetConfig) {
        setConfirmModal({
          title: 'Lưu vào Google Sheets',
          message: `Xác nhận ghi "${savedRecord.title}" của học sinh ${savedRecord.student} vào bảng tính "${sheetConfig.spreadsheetName}" trên Google Drive?`,
          confirmLabel: 'Lưu vào Google Sheets',
          cancelLabel: 'Chỉ lưu trên hệ thống web',
          onConfirm: async () => {
            await syncListToSheet(token, sheetConfig, [savedRecord]);
          },
        });
      } else {
        notify(
          savedRecord.urgent ? 'info' : 'success',
          savedRecord.urgent
            ? 'Đã gửi nội dung ưu tiên Khẩn cấp cho giáo viên chủ nhiệm xem sớm nhất.'
            : `Đã lưu nội dung lên hệ thống. Khi giáo viên kết nối Google Drive (${ADMIN_EMAIL}) ở Trang quản trị, nội dung sẽ được đồng bộ vào Google Sheets.`
        );
      }
    } catch {
      notify(
        'error',
        'Không gửi được nội dung lên hệ thống. Vui lòng thử lại.'
      );
    }
  };

  const handleMarkRecordDone = async (id: string) => {
    const target = records.find((r) => String(r.id) === String(id));
    if (!target) return;

    const updateCloudStatus = async () => {
      await updateRecordCloud(id, { status: 'Đã phản hồi' });
    };

    const token = getAccessToken();
    if (token && sheetConfig && target.sheetSynced) {
      setConfirmModal({
        title: 'Cập nhật trạng thái trên Google Sheets',
        message: `Đánh dấu "${target.title}" là "Đã phản hồi" và cập nhật cột Trạng thái trên Google Sheets?`,
        confirmLabel: 'Cập nhật',
        onConfirm: async () => {
          try {
            await updateCloudStatus();
            const ok = await updateRecordStatusInSheet(
              token,
              sheetConfig,
              id,
              'Đã phản hồi'
            );
            if (ok) {
              notify('success', 'Đã cập nhật trạng thái lên Google Sheets.');
            } else {
              notify('info', 'Đã cập nhật trạng thái trên hệ thống.');
            }
          } catch {
            notify('error', 'Không thể cập nhật trạng thái.');
          }
        },
      });
    } else {
      try {
        await updateCloudStatus();
        notify('success', 'Đã đánh dấu Đã phản hồi.');
      } catch {
        notify('error', 'Không thể cập nhật trạng thái trên hệ thống.');
      }
    }
  };

  const handleSaveRecordTeacherNote = async (id: string, note: string) => {
    if (!session || session.role !== 'admin') return;
    try {
      await updateRecordCloud(id, {
        teacherNote: note,
        teacherNoteTime: note ? new Date().toLocaleString('vi-VN') : '',
      });
      notify('success', 'Đã lưu ghi chú riêng của GVCN.');
    } catch {
      notify('error', 'Không thể lưu ghi chú của GVCN.');
    }
  };

  const handleAddStudentNote = async (input: {
    studentName: string;
    note: string;
  }) => {
    if (!session || session.role !== 'admin') return;
    try {
      await createStudentNoteCloud({
        studentKey: input.studentName.trim().toLowerCase(),
        studentName: input.studentName.trim(),
        note: input.note.trim(),
        author: session.user || ADMIN_EMAIL,
        time: new Date().toLocaleString('vi-VN'),
      });
      notify(
        'success',
        `Đã lưu ghi chú vào hồ sơ học sinh ${input.studentName}.`
      );
    } catch {
      notify('error', 'Không thể lưu ghi chú vào hồ sơ học sinh.');
    }
  };

  const handleSaveAnnouncement = async (payload: {
    title: string;
    content: string;
    active: boolean;
  }) => {
    if (!session || session.role !== 'admin') return;
    try {
      await saveAnnouncementCloud({
        ...payload,
        updatedBy: session.user || ADMIN_EMAIL,
      });
      notify(
        payload.active ? 'success' : 'info',
        payload.active
          ? 'Đã cập nhật và ghim thông báo lên đầu Trang chủ.'
          : 'Đã ẩn thông báo ghim khỏi Trang chủ.'
      );
    } catch {
      notify('error', 'Không thể lưu thông báo ghim lúc này.');
    }
  };

  const handleCheckinMood = async (checkin: Omit<EmotionCheckin, 'id'>) => {
    try {
      await createEmotionCheckinCloud(checkin);
      notify(
        'success',
        `Đã ghi nhận cảm xúc "${checkin.moodLabel}" và thêm 1 lá xanh cho Cây lớp 6A4!`
      );
    } catch {
      notify('error', 'Không thể gửi check-in cảm xúc lúc này.');
    }
  };

  const handleCompleteSkill = async (skillName: string) => {
    try {
      await incrementTreeCounterCloud('skills');
      notify(
        'success',
        `Tuyệt vời! Hoàn thành "${skillName}" đã giúp Cây cảm xúc lớp 6A4 mọc thêm 1 lá xanh.`
      );
    } catch {
      notify('error', 'Không thể ghi nhận lượt hoàn thành kỹ năng lúc này.');
    }
  };

  const handleRecordSituationAttempt = async (
    index: number,
    isBest: boolean
  ) => {
    try {
      await incrementSituationStatCloud(index, isBest);
    } catch {
      // Keep situation feedback uninterrupted if counter sync temporarily fails
    }
  };

  const handleAddKudos = async (item: Omit<KudosItem, 'id'>) => {
    await createKudosCloud(item);
  };

  const handleApproveKudos = async (id: string) => {
    if (!session || session.role !== 'admin') return;
    try {
      await moderateKudosCloud(id, 'Đã duyệt', '');
      notify(
        'success',
        'Đã duyệt lời khen lên Bảng lời khen và nở thêm 1 bông hoa cho Cây lớp 6A4!'
      );
    } catch {
      notify('error', 'Không thể duyệt lời khen lúc này.');
    }
  };

  const handleRejectKudos = (id: string) => {
    if (!session || session.role !== 'admin') return;
    setConfirmModal({
      title: 'Không duyệt / Ẩn lời khen',
      message: 'Nhập ghi chú ngắn cho học sinh (không bắt buộc):',
      confirmLabel: 'Xác nhận',
      withInput: true,
      inputLabel: 'Ghi chú của giáo viên',
      inputDefault: 'Vui lòng điều chỉnh lời nhắn tích cực và rõ ràng hơn nhé.',
      onConfirm: async (reason) => {
        try {
          await moderateKudosCloud(id, 'Không duyệt', reason || '');
          notify('info', 'Đã cập nhật trạng thái lời khen.');
        } catch {
          notify('error', 'Không thể cập nhật trạng thái lời khen.');
        }
      },
    });
  };

  const handleLoginSuccess = (newSession: Session) => {
    setSession(newSession);
    saveSession(newSession);
    if (newSession.role === 'admin') {
      setPage('admin');
    } else {
      setPage('share');
    }
  };

  const handleLogout = () => {
    setSession(null);
    saveSession(null);
    setPage('home');
  };

  const handleAddPost = async (post: Omit<ActivityPost, 'id'>) => {
    await createActivityPostCloud(post);
  };

  const handleApprovePost = async (id: string) => {
    if (!session || session.role !== 'admin') return;
    try {
      await moderateActivityPostCloud(id, 'Đã duyệt', '');
      notify('success', 'Đã duyệt và đăng bài hoạt động cho mọi người xem.');
    } catch {
      notify('error', 'Không thể duyệt bài đăng lúc này.');
    }
  };

  const handleRejectPost = (id: string) => {
    if (!session || session.role !== 'admin') return;
    setConfirmModal({
      title: 'Không duyệt bài đăng',
      message: 'Nhập ghi chú ngắn cho học sinh (không bắt buộc):',
      confirmLabel: 'Xác nhận không duyệt',
      withInput: true,
      inputLabel: 'Ghi chú của giáo viên',
      inputDefault:
        'Vui lòng chỉnh sửa nội dung hoặc hình ảnh trước khi gửi lại.',
      onConfirm: async (reason) => {
        try {
          await moderateActivityPostCloud(id, 'Không duyệt', reason || '');
          notify('info', 'Đã chuyển bài đăng sang trạng thái Không duyệt.');
        } catch {
          notify('error', 'Không thể cập nhật trạng thái bài đăng.');
        }
      },
    });
  };

  const handleAddResource = async (resource: Omit<LibraryResource, 'id'>) => {
    await createLibraryResourceCloud(resource);
  };

  const handleApproveResource = async (id: string) => {
    if (!session || session.role !== 'admin') return;
    try {
      await moderateLibraryResourceCloud(id, 'Đã duyệt', '');
      notify('success', 'Đã duyệt tài liệu lên thư viện dùng chung.');
    } catch {
      notify('error', 'Không thể duyệt tài liệu lúc này.');
    }
  };

  const handleRejectResource = (id: string) => {
    if (!session || session.role !== 'admin') return;
    setConfirmModal({
      title: 'Không duyệt tài liệu',
      message: 'Ghi chú cho học sinh (không bắt buộc):',
      confirmLabel: 'Xác nhận không duyệt',
      withInput: true,
      inputLabel: 'Ghi chú của giáo viên',
      inputDefault: 'Vui lòng chỉnh sửa tài liệu trước khi gửi lại.',
      onConfirm: async (reason) => {
        try {
          await moderateLibraryResourceCloud(id, 'Không duyệt', reason || '');
          notify('info', 'Đã cập nhật trạng thái tài liệu.');
        } catch {
          notify('error', 'Không thể cập nhật trạng thái tài liệu.');
        }
      },
    });
  };

  const handleAddSurvey = async (survey: Omit<SurveyResponse, 'id'>) => {
    await createSurveyCloud(survey);
  };

  const handleSaveBanner = async (data: string) => {
    try {
      const saved = await saveBannerCloud(
        data,
        session?.user || ADMIN_EMAIL
      );
      setBannerData(saved);
      notify(
        'success',
        'Đã lưu và hiển thị banner trên trang chủ cho mọi người dùng.'
      );
    } catch {
      notify(
        'error',
        'Không lưu được ảnh lên hệ thống. Hãy chọn ảnh dung lượng nhỏ hơn.'
      );
    }
  };

  const handleRemoveBanner = async () => {
    try {
      await saveBannerCloud('', session?.user || ADMIN_EMAIL);
      setBannerData('');
      notify('info', 'Đã gỡ banner. Trang chủ trở về giao diện mặc định.');
    } catch {
      notify('error', 'Không gỡ được banner trên hệ thống.');
    }
  };

  const approvedKudosCount = kudos.filter((k) => k.status === 'Đã duyệt').length;
  const urgentPendingCount = records.filter(
    (r) => r.urgent && r.status === 'Chưa xử lý'
  ).length;

  return (
    <div className="min-h-screen bg-[#f2f8fd] text-[#17324d]">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[#056bc7] to-[#1696ec] px-5 py-4 text-white">
        <div>
          <h1 className="m-0 text-xl font-bold tracking-tight sm:text-2xl">
            💙 GÓC ĐỒNG HÀNH LỚP 6A4
          </h1>
          <div className="mt-1 text-[15px] text-white/95">
            Trường THCS Nậm Tăm · Hiểu cảm xúc – Ứng xử tích cực
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span
            className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full border border-white/35 bg-white/15 px-3.5 py-2 text-[15px] font-medium text-white tabular-nums"
            title="Tổng lượt truy cập website"
          >
            👥 Lượt truy cập: <b>{visitCount.toLocaleString('vi-VN')}</b>
          </span>

          <span className="text-[16px] font-medium">
            {session
              ? `${session.role === 'admin' ? 'Quản trị: ' : 'Học sinh: '}${
                  session.user
                }`
              : 'Khách'}
          </span>

          {!session ? (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="min-h-[44px] cursor-pointer whitespace-nowrap rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2 text-[16px] font-bold text-[#073b78] transition hover:bg-white"
            >
              Đăng nhập
            </button>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] cursor-pointer whitespace-nowrap rounded-xl border border-[#d7e7f5] bg-[#e8f3fc] px-4 py-2 text-[16px] font-bold text-[#073b78] transition hover:bg-white"
            >
              Đăng xuất
            </button>
          )}
        </div>
      </header>

      {/* Main Wrapper */}
      <div className="mx-auto my-6 max-w-[1360px] px-4">
        {/* Crisp Banner */}
        <section className="mx-auto mb-6 max-w-[920px] overflow-hidden rounded-2xl border border-[#d7e7f5] bg-white shadow-sm">
          {bannerData ? (
            <img
              src={bannerData}
              alt="Banner lớp 6A4 Trường THCS Nậm Tăm"
              referrerPolicy="no-referrer"
              className="mx-auto block max-h-[320px] w-full object-contain object-center"
            />
          ) : (
            <div className="relative h-[140px] w-full sm:h-[190px] md:h-[240px] lg:h-[280px]">
              <img
                src={defaultBannerImg}
                alt="Banner lớp 6A4 Trường THCS Nậm Tăm"
                referrerPolicy="no-referrer"
                className="block h-full w-full object-cover object-[center_35%]"
              />
            </div>
          )}
        </section>

        {/* Layout: Sidebar + Content */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[270px_1fr]">
          <aside className="h-max rounded-2xl border border-[#d7e7f5] bg-white p-3.5 shadow-sm">
            <div className="hidden px-3 py-2 text-[16px] font-bold text-[#073b78] lg:block">
              DANH MỤC
            </div>
            <nav className="flex gap-1.5 overflow-x-auto lg:flex-col">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-current={page === item.id ? 'page' : undefined}
                  onClick={() => setPage(item.id)}
                  className={`min-h-[46px] shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-4 py-2.5 text-left text-[16px] font-semibold transition ${
                    page === item.id
                      ? 'bg-[#e7f4ff] text-[#075eb0]'
                      : 'bg-white text-[#35536d] hover:bg-[#e7f4ff] hover:text-[#075eb0]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {session?.role === 'admin' && (
                <button
                  type="button"
                  aria-current={page === 'admin' ? 'page' : undefined}
                  onClick={() => setPage('admin')}
                  className={`flex min-h-[46px] shrink-0 cursor-pointer items-center justify-between gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-left text-[16px] font-semibold transition ${
                    page === 'admin'
                      ? 'bg-[#e7f4ff] text-[#075eb0]'
                      : 'bg-white text-[#35536d] hover:bg-[#e7f4ff] hover:text-[#075eb0]'
                  }`}
                >
                  <span>⚙️ Trang quản trị</span>
                  {urgentPendingCount > 0 && (
                    <span className="rounded-lg bg-[#dc2626] px-2 py-0.5 text-[12px] font-bold text-white">
                      🚨 {urgentPendingCount}
                    </span>
                  )}
                </button>
              )}
            </nav>
          </aside>

          <main className="min-w-0">
            {page === 'home' && (
              <HomePage
                announcement={announcement}
                treeStats={treeStats}
                approvedKudosCount={approvedKudosCount}
                onNavigate={setPage}
              />
            )}
            {page === 'activities' && (
              <ActivitiesPage
                session={session}
                posts={posts}
                onAddPost={handleAddPost}
                onRequireLogin={() => setAuthModalOpen(true)}
                onNotify={notify}
              />
            )}
            {page === 'emotion' && (
              <EmotionPage
                session={session}
                onCheckinMood={handleCheckinMood}
                onNotify={notify}
              />
            )}
            {page === 'kudos' && (
              <KudosPage
                session={session}
                kudos={kudos}
                onAddKudos={handleAddKudos}
                onRequireLogin={() => setAuthModalOpen(true)}
                onNotify={notify}
              />
            )}
            {page === 'share' && (
              <SharePage
                session={session}
                records={records}
                isGoogleConnected={isGoogleConnected && Boolean(sheetConfig)}
                onSubmitRecord={handleSubmitRecord}
                onRequireLogin={() => setAuthModalOpen(true)}
                onNotify={notify}
              />
            )}
            {page === 'ai' && (
              <AiPage
                session={session}
                isGoogleConnected={isGoogleConnected && Boolean(sheetConfig)}
                onSendToTeacher={handleSubmitRecord}
                onRequireLogin={() => setAuthModalOpen(true)}
                onNotify={notify}
              />
            )}
            {page === 'skills' && (
              <SkillsPage onCompleteSkill={handleCompleteSkill} />
            )}
            {page === 'conflict' && (
              <ConflictPage onCompleteSkill={handleCompleteSkill} />
            )}
            {page === 'safety' && (
              <SafetyPage onCompleteSkill={handleCompleteSkill} />
            )}
            {page === 'situations' && (
              <SituationsPage
                session={session}
                situationStats={situationStats}
                onRecordSituationAttempt={handleRecordSituationAttempt}
                onCompleteSkill={handleCompleteSkill}
                onNotify={notify}
              />
            )}
            {page === 'library' && (
              <LibraryPage
                session={session}
                resources={resources}
                surveys={surveys}
                onAddResource={handleAddResource}
                onAddSurvey={handleAddSurvey}
                onRequireLogin={() => setAuthModalOpen(true)}
                onNotify={notify}
              />
            )}
            {page === 'admin' && session?.role === 'admin' && (
              <AdminPage
                records={records}
                posts={posts}
                resources={resources}
                surveys={surveys}
                announcement={announcement}
                emotionCheckins={emotionCheckins}
                kudos={kudos}
                studentNotes={studentNotes}
                googleEmail={googleEmail}
                isGoogleConnected={isGoogleConnected}
                isLoggingInGoogle={isLoggingInGoogle}
                sheetConfig={sheetConfig}
                sheetBusy={sheetBusy}
                onGoogleLogin={handleGoogleLogin}
                onGoogleLogout={handleGoogleLogout}
                onConnectExistingSheet={handleConnectExistingSheet}
                onCreateNewSheet={handleCreateNewSheet}
                onSyncPendingToSheet={handleSyncPendingToSheet}
                onLoadFromSheet={handleLoadFromSheet}
                onSaveBanner={handleSaveBanner}
                onRemoveBanner={handleRemoveBanner}
                onSaveAnnouncement={handleSaveAnnouncement}
                onApprovePost={handleApprovePost}
                onRejectPost={handleRejectPost}
                onApproveResource={handleApproveResource}
                onRejectResource={handleRejectResource}
                onApproveKudos={handleApproveKudos}
                onRejectKudos={handleRejectKudos}
                onMarkRecordDone={handleMarkRecordDone}
                onSaveRecordTeacherNote={handleSaveRecordTeacherNote}
                onAddStudentNote={handleAddStudentNote}
                onRefresh={() => {
                  notify(
                    'info',
                    'Dữ liệu đang được đồng bộ trực tiếp từ hệ thống đám mây.'
                  );
                }}
                onNotify={notify}
              />
            )}
          </main>
        </div>
      </div>

      <footer className="px-5 py-6 text-center text-[15px] text-[#5c7287]">
        Góc đồng hành lớp 6A4 · Trường THCS Nậm Tăm
      </footer>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onNotify={notify}
      />

      <ConfirmModal
        modal={confirmModal}
        onClose={() => setConfirmModal(null)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-5 bottom-5 z-50 max-w-md rounded-2xl border px-5 py-4 text-[16px] font-medium shadow-lg ${
            toast.type === 'error'
              ? 'border-[#f1c0c0] bg-[#fdeaea] text-[#8a1f1f]'
              : toast.type === 'success'
              ? 'border-[#b9e6d0] bg-[#eef9f4] text-[#0d5f3d]'
              : 'border-[#c6e2f7] bg-[#eff8ff] text-[#073b78]'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="cursor-pointer bg-transparent p-0 text-[18px] leading-none font-bold text-current opacity-70 hover:opacity-100"
              aria-label="Đóng thông báo"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
