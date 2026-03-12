"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  getInterviewRecords,
  updateInterviewRecord,
  type InterviewRecord,
} from "../../../lib/storage";

type AIStatus = "idle" | "pending" | "success" | "error";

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

function getDisplayDate(record: InterviewRecord) {
  if (record.interviewDateTime) return record.interviewDateTime.slice(0, 10);
  return "";
}

function getAverageScore(record: InterviewRecord) {
  if (!record.questions.length) return 0;
  const sum = record.questions.reduce((acc, q) => acc + (q.score || 0), 0);
  return Math.round(sum / record.questions.length);
}

export default function InterviewDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";

  const [record, setRecord] = useState<InterviewRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [aiStatus, setAiStatus] = useState<AIStatus>("idle");
  const aiTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const all = getInterviewRecords();
    const found = all.find((r) => r.id === id) ?? null;
    setRecord(found);
    setLoaded(true);
  }, [id]);

  const onRegenerateAIReview = () => {
    if (!record) return;

    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }

    setAiStatus("pending");

    aiTimerRef.current = window.setTimeout(() => {
      const newAiReview = {
        summary: [
          "整体表达更有条理，但仍需把“结论-证据-复盘”说得更紧凑",
          "面对追问能保持稳定节奏，能主动补充背景信息帮助对齐语境",
          "准备覆盖面不错，不过高频问题的个性化亮点还不够突出",
        ],
        problems: [
          "项目结果指标偏少，缺少关键对比（前后/方案A vs 方案B）",
          "岗位与公司理解仍偏宏观，缺少“我为什么适合这类场景”的具体映射",
          "部分回答铺陈太久，重点出现得偏晚，影响效率与印象分",
        ],
        suggestions: [
          "为每个项目补齐 3 个数字：目标指标、过程指标、结果指标（含口径）",
          "准备“岗位理解”三段式：业务现状-目标/挑战-你的能力如何解决",
          "练习 60 秒回答模板：先一句话结论，再 2-3 个证据点，最后一句复盘",
        ],
      };

      updateInterviewRecord(record.id, { aiReview: newAiReview });
      setRecord((prev) => (prev ? { ...prev, aiReview: newAiReview } : prev));
      setAiStatus("success");
      aiTimerRef.current = null;
    }, 1500);
  };

  const basicInfo = useMemo(() => {
    if (!record) return [];
    return [
      { label: "公司名称", value: record.companyName || "-" },
      { label: "岗位名称", value: record.positionName || "-" },
      { label: "面试轮次", value: record.round || "其他" },
      { label: "面试日期", value: getDisplayDate(record) || "-" },
      { label: "面试形式", value: record.interviewType || "-" },
      { label: "自评总分", value: String(getAverageScore(record)) },
    ];
  }, [record]);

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
                  面试详情
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                  查看本场面试记录，并快速回顾复盘结果
                </p>
              </div>
            </div>
            <div className="mt-3 text-xs text-zinc-500">
              记录 ID：{id}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            <Link
              href="/interviews"
              className="inline-flex items-center justify-center text-sm font-medium text-zinc-600 underline-offset-4 transition hover:text-zinc-900 hover:underline"
            >
              返回我的面试
            </Link>
            <Link
              href={record ? `/interviews/new?id=${record.id}` : "/interviews/new"}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-zinc-950 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
            >
              编辑记录
            </Link>
          </div>
        </header>

        <main className="pb-14 sm:pb-20">
          {loaded && !record ? (
            <div className="grid place-items-center py-10 sm:py-16">
              <div className="w-full max-w-xl rounded-3xl border border-dashed border-zinc-300 bg-white p-6 text-center shadow-sm">
                <div className="text-base font-semibold tracking-tight text-zinc-900">
                  未找到该面试记录
                </div>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  这条记录可能不存在，或尚未保存到本地
                </p>
                <div className="mt-5 flex justify-center">
                  <Link
                    href="/interviews"
                    className="inline-flex h-11 items-center justify-center rounded-xl bg-zinc-950 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
                  >
                    返回我的面试
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:gap-6">
              <Card title="AI 复盘结果">
                {aiStatus === "pending" ? (
                  <div className="mb-3 text-sm text-zinc-600">
                    正在重新分析这场面试，请稍候…
                  </div>
                ) : null}
                {record?.aiReview ? (
                  <>
                    <div className="mb-3 text-xs text-zinc-500">
                      以下复盘内容用于帮助你快速定位问题与改进方向
                    </div>
                    <div className="grid gap-3 lg:grid-cols-3">
                    <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
                      <div className="text-sm font-semibold tracking-tight">
                        本场表现总结
                      </div>
                      <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-700">
                        {record.aiReview.summary.map((item) => (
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
                        {record.aiReview.problems.map((item) => (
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
                        {record.aiReview.suggestions.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-900" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    </div>
                  </>
                ) : (
                  <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
                    <div className="text-sm font-semibold tracking-tight">
                      AI 复盘结果
                    </div>
                    <div className="mt-2 text-sm leading-6 text-zinc-700">
                      当前还没有生成 AI 复盘结果，你可以返回编辑页重新生成
                    </div>
                  </div>
                )}
              </Card>

              <Card title="基本信息" subtitle="用于归档与快速回看">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {basicInfo.map((it) => (
                    <div
                      key={it.label}
                      className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4"
                    >
                      <div className="text-xs text-zinc-500">{it.label}</div>
                      <div className="mt-2 text-sm font-medium text-zinc-900">
                        {it.value}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card title="问题记录" subtitle="展示本场面试的全部问题记录">
                <div className="grid gap-4">
                  {(record?.questions ?? []).map((q, idx) => (
                    <div
                      key={`${idx}-${q.questionContent}`}
                      className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold tracking-tight">
                            问题 {idx + 1}
                          </div>
                          <div className="mt-1 text-sm text-zinc-900">
                            {q.questionContent || "-"}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700">
                            {q.questionType || "其他"}
                          </span>
                          <span className="inline-flex items-center rounded-full border border-zinc-900 bg-zinc-900 px-3 py-1 text-xs font-medium text-white">
                            自评 {q.score ?? 0}/5
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:col-span-2">
                          <div className="text-xs text-zinc-500">回答要点</div>
                          <div className="mt-2 text-sm leading-6 text-zinc-700">
                            {q.answerPoints || "-"}
                          </div>
                        </div>
                        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:col-span-2">
                          <div className="text-xs text-zinc-500">备注</div>
                          <div className="mt-2 text-sm leading-6 text-zinc-700">
                            {q.notes || "-"}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card title="整体复盘问题" subtitle="展示本场面试的整体复盘内容">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
                    <div className="text-sm font-semibold tracking-tight">
                      本场面试最满意的 1–2 个回答是什么？为什么？
                    </div>
                    <div className="mt-2 text-sm leading-6 text-zinc-700">
                      {record?.reflection?.bestAnswer || "-"}
                    </div>
                  </div>
                  <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
                    <div className="text-sm font-semibold tracking-tight">
                      本场面试最不满意的 1–2 个问题是什么？为什么？
                    </div>
                    <div className="mt-2 text-sm leading-6 text-zinc-700">
                      {record?.reflection?.worstQuestion || "-"}
                    </div>
                  </div>
                  <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
                    <div className="text-sm font-semibold tracking-tight">
                      你感觉面试官最在意你哪方面？
                    </div>
                    <div className="mt-2 text-sm leading-6 text-zinc-700">
                      {record?.reflection?.interviewerFocus || "-"}
                    </div>
                  </div>
                  <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5">
                    <div className="text-sm font-semibold tracking-tight">
                      你觉得本场成功或失利的关键因素是什么？
                    </div>
                    <div className="mt-2 text-sm leading-6 text-zinc-700">
                      {record?.reflection?.keyFactor || "-"}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onRegenerateAIReview}
              disabled={aiStatus === "pending"}
              className="inline-flex h-12 items-center justify-center rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
            >
              {aiStatus === "pending" ? "AI 重新生成中..." : "重新生成 AI 复盘"}
            </button>
            <Link
              href="/interviews"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
            >
              返回我的面试
            </Link>
          </div>

          <div className="mt-4 text-sm text-zinc-600">
            当前内容来自本地保存记录，若有重要信息建议及时导出备份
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
