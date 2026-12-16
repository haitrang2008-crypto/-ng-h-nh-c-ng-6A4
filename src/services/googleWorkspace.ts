import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { ADMIN_EMAIL } from '../data/content';
import { RecordItem, SheetConfig } from '../types';

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
];

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));
provider.setCustomParameters({
  login_hint: ADMIN_EMAIL,
  prompt: 'select_account',
});

let isSigningIn = false;
// Cache the access token in memory ONLY (never in localStorage or sessionStorage).
let cachedAccessToken: string | null = null;

export const TARGET_DRIVE_FOLDER_ID = '16N3hOtrwkWyybHH9cz96BmJpMCYnrrHs';
export const TARGET_DRIVE_FOLDER_URL =
  'https://drive.google.com/drive/folders/16N3hOtrwkWyybHH9cz96BmJpMCYnrrHs';

export const DEFAULT_SPREADSHEET_NAME =
  'Góc đồng hành lớp 6A4 - Câu hỏi & Chia sẻ học sinh';
const DEFAULT_SHEET_TAB = 'Câu hỏi và Chia sẻ';
const HEADER_ROW = [
  'Mã bản ghi',
  'Thời gian',
  'Lớp',
  'Người gửi',
  'Loại',
  'Tiêu đề',
  'Nội dung',
  'Trạng thái',
];

export const initGoogleAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
};

export const googleSignIn = async (): Promise<{
  user: User;
  accessToken: string;
} | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Không lấy được quyền truy cập Google Sheets / Drive.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => cachedAccessToken;

export const googleSignOut = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
};

export function extractSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match) return match[1];
  return trimmed;
}

function escapeSheetTitle(title: string): string {
  return `'${title.replace(/'/g, "''")}'`;
}

export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SheetConfig> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Không mở được bảng tính (${res.status}): ${errText}`);
  }
  const data = await res.json();
  const firstTab =
    data.sheets?.[0]?.properties?.title || DEFAULT_SHEET_TAB;
  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    spreadsheetName: data.properties?.title || DEFAULT_SPREADSHEET_NAME,
    sheetTitle: firstTab,
  };
}

export async function findExistingSpreadsheetInDrive(
  accessToken: string
): Promise<SheetConfig | null> {
  const escapedName = DEFAULT_SPREADSHEET_NAME.replace(/'/g, "\\'");
  const folderQuery = encodeURIComponent(
    `'${TARGET_DRIVE_FOLDER_ID}' in parents and name = '${escapedName}' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`
  );
  const folderRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${folderQuery}&fields=files(id,name,webViewLink)&orderBy=modifiedTime desc&pageSize=1`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (folderRes.ok) {
    const folderData = await folderRes.json();
    const folderFile = folderData.files?.[0];
    if (folderFile?.id) {
      return getSpreadsheetMetadata(accessToken, folderFile.id);
    }
  }

  const q = encodeURIComponent(
    `name = '${escapedName}' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`
  );
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,webViewLink)&orderBy=modifiedTime desc&pageSize=1`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    return null;
  }
  const data = await res.json();
  const file = data.files?.[0];
  if (!file?.id) return null;
  return getSpreadsheetMetadata(accessToken, file.id);
}

export async function createSpreadsheetInDrive(
  accessToken: string
): Promise<SheetConfig> {
  // Try creating directly inside the requested Google Drive folder first
  const driveRes = await fetch(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: DEFAULT_SPREADSHEET_NAME,
        mimeType: 'application/vnd.google-apps.spreadsheet',
        parents: [TARGET_DRIVE_FOLDER_ID],
      }),
    }
  );

  if (driveRes.ok) {
    const file = await driveRes.json();
    const meta = await getSpreadsheetMetadata(accessToken, file.id);
    await ensureHeaderRow(accessToken, meta);
    return meta;
  }

  // Fallback to Sheets API root creation if folder permissions don't allow creation there
  const createRes = await fetch(
    'https://sheets.googleapis.com/v4/spreadsheets',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: { title: DEFAULT_SPREADSHEET_NAME },
        sheets: [{ properties: { title: DEFAULT_SHEET_TAB } }],
      }),
    }
  );

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Không tạo được bảng tính mới (${createRes.status}): ${errText}`);
  }

  const created = await createRes.json();
  const config: SheetConfig = {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
    spreadsheetName: created.properties?.title || DEFAULT_SPREADSHEET_NAME,
    sheetTitle:
      created.sheets?.[0]?.properties?.title || DEFAULT_SHEET_TAB,
  };

  await ensureHeaderRow(accessToken, config);
  return config;
}

export async function ensureHeaderRow(
  accessToken: string,
  config: SheetConfig
): Promise<void> {
  const range = `${escapeSheetTitle(config.sheetTitle)}!A1:H1`;
  const checkRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      config.spreadsheetId
    )}/values/${encodeURIComponent(range)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (checkRes.ok) {
    const data = await checkRes.json();
    if (data.values && data.values.length > 0 && data.values[0].length > 0) {
      return;
    }
  }

  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      config.spreadsheetId
    )}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [HEADER_ROW] }),
    }
  );
}

export async function appendRecordsToSheet(
  accessToken: string,
  config: SheetConfig,
  records: RecordItem[]
): Promise<string[]> {
  if (!records.length) return [];
  await ensureHeaderRow(accessToken, config);

  // Read existing IDs in column A to prevent duplicate rows
  const idRange = `${escapeSheetTitle(config.sheetTitle)}!A2:A`;
  const existingRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      config.spreadsheetId
    )}/values/${encodeURIComponent(idRange)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  const existingIds = new Set<string>();
  if (existingRes.ok) {
    const existingData = await existingRes.json();
    for (const row of existingData.values || []) {
      if (row[0]) existingIds.add(String(row[0]));
    }
  }

  const toAppend = records.filter((r) => !existingIds.has(String(r.id)));
  if (!toAppend.length) {
    return records.map((r) => String(r.id));
  }

  const values = toAppend.map((r) => [
    String(r.id),
    r.time,
    r.cls,
    r.student,
    r.type,
    r.title,
    r.content,
    r.status,
  ]);

  const appendRange = `${escapeSheetTitle(config.sheetTitle)}!A:H`;
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      config.spreadsheetId
    )}/values/${encodeURIComponent(appendRange)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    }
  );

  if (!appendRes.ok) {
    const errText = await appendRes.text();
    throw new Error(`Không ghi được lên Google Sheets (${appendRes.status}): ${errText}`);
  }

  return records.map((r) => String(r.id));
}

export async function fetchRecordsFromSheet(
  accessToken: string,
  config: SheetConfig
): Promise<RecordItem[]> {
  const range = `${escapeSheetTitle(config.sheetTitle)}!A2:H`;
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      config.spreadsheetId
    )}/values/${encodeURIComponent(range)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Không đọc được dữ liệu từ Google Sheets (${res.status}): ${errText}`);
  }
  const data = await res.json();
  const rows: string[][] = data.values || [];
  return rows
    .filter((row) => row.length >= 2)
    .map(
      (row, index): RecordItem => ({
        id: String(row[0] || `sheet-${index + 2}`),
        time: String(row[1] || ''),
        cls: String(row[2] || '6A4'),
        student: String(row[3] || ''),
        type: row[4] === 'Chia sẻ' ? 'Chia sẻ' : 'Hỏi đáp',
        title: String(row[5] || ''),
        content: String(row[6] || ''),
        status: row[7] === 'Đã phản hồi' ? 'Đã phản hồi' : 'Chưa xử lý',
        sheetSynced: true,
      })
    )
    .reverse();
}

export async function updateRecordStatusInSheet(
  accessToken: string,
  config: SheetConfig,
  recordId: string,
  status: 'Chưa xử lý' | 'Đã phản hồi'
): Promise<boolean> {
  const idRange = `${escapeSheetTitle(config.sheetTitle)}!A2:A`;
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      config.spreadsheetId
    )}/values/${encodeURIComponent(idRange)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) return false;
  const data = await res.json();
  const rows: string[][] = data.values || [];
  const rowIndex = rows.findIndex((r) => String(r[0]) === String(recordId));
  if (rowIndex === -1) return false;

  const sheetRowNumber = rowIndex + 2;
  const cellRange = `${escapeSheetTitle(config.sheetTitle)}!H${sheetRowNumber}`;
  const updateRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      config.spreadsheetId
    )}/values/${encodeURIComponent(cellRange)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [[status]] }),
    }
  );
  return updateRes.ok;
}
