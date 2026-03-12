export type InterviewRecord = {
  id: string;
  companyName: string;
  positionName: string;
  round: string;
  interviewDateTime: string;
  interviewType: string;
  aiReview?: {
    summary: string[];
    problems: string[];
    suggestions: string[];
  };
  questions: Array<{
    questionContent: string;
    questionType: string;
    answerPoints: string;
    score: number;
    notes: string;
  }>;
  reflection: {
    bestAnswer: string;
    worstQuestion: string;
    interviewerFocus: string;
    keyFactor: string;
  };
  createdAt: string;
};

const STORAGE_KEY = "interview-review-records";

function isBrowser() {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function getInterviewRecords(): InterviewRecord[] {
  if (!isBrowser()) return [];
  const parsed = safeParseJson<unknown>(localStorage.getItem(STORAGE_KEY));
  if (!Array.isArray(parsed)) return [];
  return parsed as InterviewRecord[];
}

export function saveInterviewRecords(records: InterviewRecord[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function addInterviewRecord(record: InterviewRecord): InterviewRecord[] {
  const records = getInterviewRecords();
  const next = [record, ...records];
  saveInterviewRecords(next);
  return next;
}

export function updateInterviewRecord(
  id: string,
  updates: Partial<InterviewRecord>,
): InterviewRecord[] {
  const records = getInterviewRecords();
  let changed = false;

  const next = records.map((record) => {
    if (record.id !== id) return record;
    changed = true;
    return { ...record, ...updates };
  });

  if (changed) {
    saveInterviewRecords(next);
    return next;
  }

  return records;
}

export function getInterviewRecordById(id: string): InterviewRecord | null {
  const records = getInterviewRecords();
  return records.find((record) => record.id === id) ?? null;
}

export function exportInterviewRecords(): string {
  const records = getInterviewRecords();
  return JSON.stringify(records, null, 2);
}

export function deleteInterviewRecord(id: string): void {
  const records = getInterviewRecords();
  const next = records.filter((record) => record.id !== id);
  saveInterviewRecords(next);
}
