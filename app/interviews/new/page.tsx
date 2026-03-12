"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  addInterviewRecord,
  getInterviewRecordById,
  updateInterviewRecord,
  type InterviewRecord,
} from "../../../lib/storage";

type InterviewRound = "HR" | "一面" | "二面" | "终面" | "其他";
type InterviewMode = "线上" | "线下";
type QuestionType =
  | "自我介绍"
  | "项目经历"
  | "技术问题"
  | "行为问题"
  | "职业规划"
  | "脑洞开放题"
  | "其他";

type AIStatus = "idle" | "pending" | "success" | "error";
type AIReview = {
  summary: string[];
  problems: string[];
  suggestions: string[];
};

const QUICK_QUESTIONS = [
  "自我介绍",
  "为什么投这个岗位",
  "为什么选择我们公司",
  "介绍一个最成功的项目",
  "你的职业规划是什么",
  "你遇到过最大的困难是什么",
  "还有什么想问我的",
] as const;

const QUESTION_SEEDS: Array<{
  id: string;
  contentPlaceholder: string;
  type: QuestionType;
  score: 1 | 2 | 3 | 4 | 5;
}> = [
  {
    id: "q_001",
    contentPlaceholder: "例如：请用 1 分钟做一个自我介绍",
    type: "自我介绍",
    score: 4,
  },
  {
    id: "q_002",
    contentPlaceholder: "例如：介绍一个你最成功的项目，以及你负责的部分",
    type: "项目经历",
    score: 3,
  },
];

function FieldLabel({
  title,
  hint,
}: {
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-sm font-medium text-zinc-900">{title}</span>
      {hint ? <span className="text-xs text-zinc-500">{hint}</span> : null}
    </div>
  );
}

function TextInput({
  id,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  placeholder?: string;
  value?: string;
  onChange?: (v: string) => void;
}) {
  return (
    <input
      id={id}
      placeholder={placeholder}
      value={value}
      onChange={onChange ? (e) => onChange(e.target.value) : undefined}
      className="h-11 w-full rounded-2xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-300 focus:ring-2 focus:ring-zinc-200"
    />
  );
}

function SelectInput({
  id,
  defaultValue,
  value,
  onChange,
  options,
}: {
  id: string;
  defaultValue: string;
  value?: string;
  onChange?: (v: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <select
      id={id}
      defaultValue={value === undefined ? defaultValue : undefined}
      value={value}
      onChange={onChange ? (e) => onChange(e.target.value) : undefined}
      className="h-11 w-full rounded-2xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-200"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

function TextArea({
  id,
  placeholder,
  rows = 4,
  value,
  onChange,
}: {
  id: string;
  placeholder?: string;
  rows?: number;
  value?: string;
  onChange?: (v: string) => void;
}) {
  return (
    <textarea
      id={id}
      rows={rows}
      placeholder={placeholder}
      value={value}
      onChange={onChange ? (e) => onChange(e.target.value) : undefined}
      className="w-full resize-none rounded-2xl border border-zinc-200 bg-white px-3 py-3 text-sm text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-300 focus:ring-2 focus:ring-zinc-200"
    />
  );
}

function Card({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight">{title}</h2>
          {subtitle ? (
            <p className="mt-1 text-sm leading-6 text-zinc-600">{subtitle}</p>
          ) : null}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function ScorePill(score: number) {
  if (score >= 5) return "bg-zinc-950 text-white border-zinc-950";
  if (score >= 4) return "bg-zinc-900 text-white border-zinc-900";
  return "bg-white text-zinc-700 border-zinc-200";
}

export default function NewInterviewPage() {
  const searchParams = useSearchParams();
  const urlId = searchParams.get("id");
  const isEditMode = Boolean(urlId);

  const [companyName, setCompanyName] = useState("");
  const [positionName, setPositionName] = useState("");
  const [round, setRound] = useState<InterviewRound>("一面");
  const [interviewDateTime, setInterviewDateTime] = useState("");
  const [interviewType, setInterviewType] = useState<InterviewMode>("线上");

  const [reflectionBestAnswer, setReflectionBestAnswer] = useState("");
  const [reflectionWorstQuestion, setReflectionWorstQuestion] = useState("");
  const [reflectionInterviewerFocus, setReflectionInterviewerFocus] =
    useState("");
  const [reflectionKeyFactor, setReflectionKeyFactor] = useState("");

  const initialQuestions = useMemo(
    () =>
      QUESTION_SEEDS.map((seed) => ({
        id: seed.id,
        contentPlaceholder: seed.contentPlaceholder,
        questionContent: "",
        questionType: seed.type as QuestionType,
        answerPoints: "",
        score: seed.score as number,
        notes: "",
      })),
    [],
  );

  const [questions, setQuestions] = useState(initialQuestions);

  const [savedRecordId, setSavedRecordId] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<AIStatus>("idle");
  const [aiReview, setAiReview] = useState<AIReview | null>(null);
  const [createdAt, setCreatedAt] = useState<string>("");
  const [notice, setNotice] = useState<string | null>(null);
  const [noticeType, setNoticeType] = useState<"info" | "success" | "error">(
    "info",
  );

  useEffect(() => {
    if (!urlId) return;
    const existing = getInterviewRecordById(urlId);
    if (!existing) return;

    setCompanyName(existing.companyName ?? "");
    setPositionName(existing.positionName ?? "");
    setRound((existing.round as InterviewRound) || "一面");
    setInterviewDateTime(existing.interviewDateTime ?? "");
    setInterviewType((existing.interviewType as InterviewMode) || "线上");

    setReflectionBestAnswer(existing.reflection?.bestAnswer ?? "");
    setReflectionWorstQuestion(existing.reflection?.worstQuestion ?? "");
    setReflectionInterviewerFocus(existing.reflection?.interviewerFocus ?? "");
    setReflectionKeyFactor(existing.reflection?.keyFactor ?? "");

    setQuestions((prev) =>
      prev.map((q, idx) => {
        const src = existing.questions?.[idx];
        if (!src) return q;
        return {
          ...q,
          questionContent: src.questionContent ?? "",
          questionType: (src.questionType as QuestionType) ?? q.questionType,
          answerPoints: src.answerPoints ?? "",
          score: Number.isFinite(src.score) ? src.score : q.score,
          notes: src.notes ?? "",
        };
      }),
    );

    setAiReview((existing.aiReview as AIReview | undefined) ?? null);
    setAiStatus(existing.aiReview ? "success" : "idle");
    setSavedRecordId(existing.id);
    setCreatedAt(existing.createdAt ?? "");
  }, [urlId]);

  const onSaveToLocal = () => {
    const company = companyName.trim();
    const position = positionName.trim();
    if (!company || !position) {
      setNotice("请先填写公司名称和岗位名称");
      setNoticeType("error");
      return;
    }

    if (isEditMode && savedRecordId) {
      const updated: InterviewRecord = {
        id: savedRecordId,
        companyName: company,
        positionName: position,
        round,
        interviewDateTime,
        interviewType,
        aiReview: aiReview ?? undefined,
        questions: questions.map((q) => ({
          questionContent: q.questionContent,
          questionType: q.questionType,
          answerPoints: q.answerPoints,
          score: Number.isFinite(q.score) ? q.score : 0,
          notes: q.notes,
        })),
        reflection: {
          bestAnswer: reflectionBestAnswer,
          worstQuestion: reflectionWorstQuestion,
          interviewerFocus: reflectionInterviewerFocus,
          keyFactor: reflectionKeyFactor,
        },
        createdAt: createdAt || new Date().toISOString(),
      };

      updateInterviewRecord(savedRecordId, updated);
      setCreatedAt(updated.createdAt);
      setNotice("面试记录已更新");
      setNoticeType("success");
      return;
    }

    const record: InterviewRecord = {
      id: Date.now().toString(),
      companyName: company,
      positionName: position,
      round,
      interviewDateTime,
      interviewType,
      aiReview: aiReview ?? undefined,
      questions: questions.map((q) => ({
        questionContent: q.questionContent,
        questionType: q.questionType,
        answerPoints: q.answerPoints,
        score: Number.isFinite(q.score) ? q.score : 0,
        notes: q.notes,
      })),
      reflection: {
        bestAnswer: reflectionBestAnswer,
        worstQuestion: reflectionWorstQuestion,
        interviewerFocus: reflectionInterviewerFocus,
        keyFactor: reflectionKeyFactor,
      },
      createdAt: new Date().toISOString(),
    };

    addInterviewRecord(record);
    setSavedRecordId(record.id);
    setCreatedAt(record.createdAt);
    setNotice("面试记录已保存到本地");
    setNoticeType("success");
  };

  const onGenerateAIReview = async () => {
    const company = companyName.trim();
    const position = positionName.trim();
    if (!company || !position) {
      setNotice("请先填写公司名称和岗位名称");
      setNoticeType("error");
      return;
    }

    setAiStatus("pending");
    setAiReview(null);

    try {
      const resp = await fetch("/api/ai-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: company,
          positionName: position,
          round,
          interviewDateTime,
          interviewType,
          questions: questions.map((q) => ({
            questionContent: q.questionContent,
            questionType: q.questionType,
            answerPoints: q.answerPoints,
            score: Number.isFinite(q.score) ? q.score : 0,
            notes: q.notes,
          })),
          reflection: {
            bestAnswer: reflectionBestAnswer,
            worstQuestion: reflectionWorstQuestion,
            interviewerFocus: reflectionInterviewerFocus,
            keyFactor: reflectionKeyFactor,
          },
        }),
      });

      const data = (await resp.json().catch(() => null)) as
        | { success: true; aiReview: AIReview }
        | { success: false; error?: string }
        | null;

      if (!resp.ok || !data || !("success" in data) || data.success !== true) {
        setAiStatus("error");
        setNotice("AI 生成失败，请稍后重试");
        setNoticeType("error");
        return;
      }

      const nextReview = data.aiReview;
      setAiReview(nextReview);
      setAiStatus("success");
      setNotice("AI 复盘已生成，你可以继续修改内容或返回列表查看");
      setNoticeType("success");

      if (savedRecordId) {
        updateInterviewRecord(savedRecordId, { aiReview: nextReview });
      } else {
        const newRecord: InterviewRecord = {
          id: Date.now().toString(),
          companyName: company,
          positionName: position,
          round,
          interviewDateTime,
          interviewType,
          aiReview: nextReview,
          questions: questions.map((q) => ({
            questionContent: q.questionContent,
            questionType: q.questionType,
            answerPoints: q.answerPoints,
            score: Number.isFinite(q.score) ? q.score : 0,
            notes: q.notes,
          })),
          reflection: {
            bestAnswer: reflectionBestAnswer,
            worstQuestion: reflectionWorstQuestion,
            interviewerFocus: reflectionInterviewerFocus,
            keyFactor: reflectionKeyFactor,
          },
          createdAt: new Date().toISOString(),
        };
        addInterviewRecord(newRecord);
        setSavedRecordId(newRecord.id);
      }
    } catch {
      setAiStatus("error");
      setNotice("AI 生成失败，请稍后重试");
      setNoticeType("error");
    }
  };

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="flex flex-col gap-4 py-8 sm:flex-row sm:items-start sm:justify-between sm:py-10">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 text-sm font-semibold tracking-tight">
                IR
              </div>
              <div className="leading-tight">
                <h1 className="text-xl font-semibold tracking-tight">
                  {isEditMode ? "编辑面试记录" : "新建面试记录"}
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                  {isEditMode
                    ? "修改已保存记录，并更新复盘内容"
                    : "快速记录本场面试，生成 AI 复盘建议"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end">
            <Link
              href="/interviews"
              className="inline-flex items-center justify-center text-sm font-medium text-zinc-600 underline-offset-4 transition hover:text-zinc-900 hover:underline"
            >
              返回我的面试
            </Link>
          </div>
        </header>

        {notice ? (
          <div
            className={`mb-4 rounded-2xl border px-4 py-3 text-sm ${
              noticeType === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : noticeType === "error"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-zinc-200 bg-zinc-50 text-zinc-700"
            }`}
          >
            {notice}
          </div>
        ) : null}

        <main className="pb-14 sm:pb-20">
          <div className="grid gap-4 sm:gap-6">
            <Card title="基本信息" subtitle="用于归档与快速检索">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <FieldLabel title="公司名称" />
                  <TextInput
                    id="company"
                    placeholder="例如：字节跳动"
                    value={companyName}
                    onChange={setCompanyName}
                  />
                </div>

                <div className="space-y-2">
                  <FieldLabel title="岗位名称" />
                  <TextInput
                    id="role"
                    placeholder="例如：产品经理（校招）"
                    value={positionName}
                    onChange={setPositionName}
                  />
                </div>

                <div className="space-y-2">
                  <FieldLabel title="面试轮次" />
                  <SelectInput
                    id="round"
                    defaultValue={"一面" satisfies InterviewRound}
                    value={round}
                    onChange={(v) => setRound(v as InterviewRound)}
                    options={[
                      { value: "HR", label: "HR" },
                      { value: "一面", label: "一面" },
                      { value: "二面", label: "二面" },
                      { value: "终面", label: "终面" },
                      { value: "其他", label: "其他" },
                    ]}
                  />
                </div>

                <div className="space-y-2">
                  <FieldLabel title="面试日期时间" hint="可先手动输入" />
                  <input
                    id="datetime"
                    type="datetime-local"
                    value={interviewDateTime}
                    onChange={(e) => setInterviewDateTime(e.target.value)}
                    className="h-11 w-full rounded-2xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-200"
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <FieldLabel title="面试形式" />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <SelectInput
                      id="mode"
                      defaultValue={"线上" satisfies InterviewMode}
                      value={interviewType}
                      onChange={(v) => setInterviewType(v as InterviewMode)}
                      options={[
                        { value: "线上", label: "线上" },
                        { value: "线下", label: "线下" },
                      ]}
                    />
                    <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-3 text-sm text-zinc-600">
                      建议：线上记录追问更及时；线下面试可补充现场氛围与沟通细节
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card
              title="常用题快捷填入"
              subtitle="当前仅做静态展示（标签按钮样式）"
            >
              <div className="flex flex-wrap gap-2">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 shadow-sm transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-200 focus-visible:ring-offset-2"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </Card>

            <Card
              title="问题记录区"
              subtitle="先静态展示 2 组问题卡片"
            >
              <div className="grid gap-4">
                {questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold tracking-tight">
                          问题 {idx + 1}
                        </div>
                        <div className="mt-1 text-sm text-zinc-600">
                          记录问题与回答要点，方便后续 AI 总结与复盘
                        </div>
                      </div>
                      <div
                        className={[
                          "inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-medium",
                          ScorePill(q.score),
                        ].join(" ")}
                      >
                        自评：{q.score}/5
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2 sm:col-span-2">
                        <FieldLabel title="问题内容" />
                        <TextInput
                          id={`question_content_${q.id}`}
                          placeholder={q.contentPlaceholder}
                          value={q.questionContent}
                          onChange={(v) =>
                            setQuestions((prev) =>
                              prev.map((item) =>
                                item.id === q.id
                                  ? { ...item, questionContent: v }
                                  : item,
                              ),
                            )
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <FieldLabel title="问题类型" />
                        <SelectInput
                          id={`question_type_${q.id}`}
                          defaultValue={q.questionType satisfies QuestionType}
                          value={q.questionType}
                          onChange={(v) =>
                            setQuestions((prev) =>
                              prev.map((item) =>
                                item.id === q.id
                                  ? { ...item, questionType: v as QuestionType }
                                  : item,
                              ),
                            )
                          }
                          options={[
                            { value: "自我介绍", label: "自我介绍" },
                            { value: "项目经历", label: "项目经历" },
                            { value: "技术问题", label: "技术问题" },
                            { value: "行为问题", label: "行为问题" },
                            { value: "职业规划", label: "职业规划" },
                            { value: "脑洞开放题", label: "脑洞开放题" },
                            { value: "其他", label: "其他" },
                          ]}
                        />
                      </div>

                      <div className="space-y-2">
                        <FieldLabel title="自评得分" hint="1（差）- 5（好）" />
                        <SelectInput
                          id={`question_score_${q.id}`}
                          defaultValue={String(q.score)}
                          value={String(q.score)}
                          onChange={(v) =>
                            setQuestions((prev) =>
                              prev.map((item) =>
                                item.id === q.id
                                  ? { ...item, score: Number(v) }
                                  : item,
                              ),
                            )
                          }
                          options={[
                            { value: "1", label: "1" },
                            { value: "2", label: "2" },
                            { value: "3", label: "3" },
                            { value: "4", label: "4" },
                            { value: "5", label: "5" },
                          ]}
                        />
                      </div>

                      <div className="space-y-2 sm:col-span-2">
                        <FieldLabel title="回答要点" hint="建议用要点列出" />
                        <TextArea
                          id={`question_answer_${q.id}`}
                          rows={4}
                          placeholder="例如：STAR 结构、关键数据、个人贡献、反思点…"
                          value={q.answerPoints}
                          onChange={(v) =>
                            setQuestions((prev) =>
                              prev.map((item) =>
                                item.id === q.id
                                  ? { ...item, answerPoints: v }
                                  : item,
                              ),
                            )
                          }
                        />
                      </div>

                      <div className="space-y-2 sm:col-span-2">
                        <FieldLabel title="备注" hint="可记录面试官追问/你的感受" />
                        <TextArea
                          id={`question_note_${q.id}`}
                          rows={3}
                          placeholder="例如：追问点是数据口径；我当时回答有点散…"
                          value={q.notes}
                          onChange={(v) =>
                            setQuestions((prev) =>
                              prev.map((item) =>
                                item.id === q.id ? { ...item, notes: v } : item,
                              ),
                            )
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  className="inline-flex h-11 items-center justify-center rounded-2xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
                >
                  + 添加问题记录
                </button>
              </div>
            </Card>

            <Card
              title="整体复盘问题"
              subtitle="把高层结论先写出来，AI 总结会更准"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-1">
                  <FieldLabel title="本场面试最满意的 1–2 个回答是什么？为什么？" />
                  <TextArea
                    id="review_best"
                    rows={5}
                    placeholder="写清：问题是什么、你怎么答、为什么满意（结构/数据/表达/影响）"
                    value={reflectionBestAnswer}
                    onChange={setReflectionBestAnswer}
                  />
                </div>

                <div className="space-y-2 sm:col-span-1">
                  <FieldLabel title="本场面试最不满意的 1–2 个问题是什么？为什么？" />
                  <TextArea
                    id="review_worst"
                    rows={5}
                    placeholder="写清：卡点是什么、缺了哪些信息、下次怎么补"
                    value={reflectionWorstQuestion}
                    onChange={setReflectionWorstQuestion}
                  />
                </div>

                <div className="space-y-2 sm:col-span-1">
                  <FieldLabel title="你感觉面试官最在意你哪方面？" />
                  <TextArea
                    id="review_focus"
                    rows={5}
                    placeholder="例如：业务理解、项目深度、沟通结构、数据敏感度、学习能力…"
                    value={reflectionInterviewerFocus}
                    onChange={setReflectionInterviewerFocus}
                  />
                </div>

                <div className="space-y-2 sm:col-span-1">
                  <FieldLabel title="你觉得本场成功或失利的关键因素是什么？" />
                  <TextArea
                    id="review_key"
                    rows={5}
                    placeholder="例如：案例准备充分/表达节奏问题/对业务理解不够/临场紧张…"
                    value={reflectionKeyFactor}
                    onChange={setReflectionKeyFactor}
                  />
                </div>
              </div>
            </Card>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onSaveToLocal}
              className="inline-flex h-12 items-center justify-center rounded-xl border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
            >
              保存到本地
            </button>
            <button
              type="button"
              onClick={onGenerateAIReview}
              className="inline-flex h-12 items-center justify-center rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
            >
              生成 AI 复盘
            </button>
          </div>

          {aiStatus !== "idle" ? (
            <div className="mt-6">
              {aiStatus === "pending" ? (
                <Card title="AI 正在生成复盘">
                  <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
                    <div className="text-sm leading-6 text-zinc-700">
                      正在分析这场面试，请稍候…
                    </div>
                  </div>
                </Card>
              ) : aiStatus === "error" ? (
                <Card title="AI 生成失败">
                  <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
                    <div className="text-sm leading-6 text-zinc-700">
                      AI 生成失败，请稍后重试
                    </div>
                  </div>
                </Card>
              ) : aiStatus === "success" && aiReview ? (
                <Card title="AI 复盘结果">
                  <div className="mb-3 text-xs text-zinc-500">
                    以下结果用于帮助你快速复盘，不代表唯一标准答案
                  </div>
                  <div className="grid gap-3 lg:grid-cols-3">
                    <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
                      <div className="text-sm font-semibold tracking-tight">
                        本场表现总结
                      </div>
                      <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-700">
                        {aiReview.summary.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-900" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
                      <div className="text-sm font-semibold tracking-tight">
                        关键问题分析
                      </div>
                      <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-700">
                        {aiReview.problems.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-900" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
                      <div className="text-sm font-semibold tracking-tight">
                        下次改进建议
                      </div>
                      <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-700">
                        {aiReview.suggestions.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-900" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>
              ) : null}
            </div>
          ) : null}

          <div className="mt-4 text-sm text-zinc-600 space-y-1">
            <div>当前数据仅保存在本地浏览器中。</div>
            <div>建议定期导出备份，避免缓存清理后数据丢失。</div>
          </div>

          <footer className="mt-10 border-t border-zinc-200 pt-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-zinc-600">
                © {new Date().getFullYear()} 面试复盘助手
              </div>
              <div className="text-sm text-zinc-500">
                轻量记录 · 清晰总结 · 持续进步
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
