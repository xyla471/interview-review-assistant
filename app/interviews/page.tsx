"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  getInterviewRecords,
  exportInterviewRecords,
  deleteInterviewRecord,
  type InterviewRecord,
} from "../../lib/storage";

function roundBadgeClass(round: string) {
  switch (round) {
    case "HR":
      return "border-zinc-200 bg-white text-zinc-700";
    case "一面":
      return "border-zinc-200 bg-zinc-50 text-zinc-800";
    case "二面":
      return "border-zinc-200 bg-zinc-50 text-zinc-800";
    case "终面":
      return "border-zinc-200 bg-zinc-50 text-zinc-900";
    case "其他":
      return "border-zinc-200 bg-white text-zinc-700";
    default:
      return "border-zinc-200 bg-white text-zinc-700";
  }
}

function getDisplayDate(record: InterviewRecord) {
  if (record.interviewDateTime) {
    return record.interviewDateTime.slice(0, 10);
  }
  return "";
}

function getAverageScore(record: InterviewRecord) {
  if (!record.questions.length) return 0;
  const sum = record.questions.reduce((acc, q) => acc + (q.score || 0), 0);
  return Math.round(sum / record.questions.length);
}

export default function InterviewsPage() {
  const [records, setRecords] = useState<InterviewRecord[]>([]);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedRound, setSelectedRound] = useState<string>("全部");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const all = getInterviewRecords();
    setRecords(all);
  }, []);

  const onExportBackup = () => {
    const json = exportInterviewRecords();
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `interview-review-backup-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredRecords = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();
    const round = selectedRound;

    return records.filter((record) => {
      if (round !== "全部" && record.round !== round) {
        return false;
      }

      if (!keyword) return true;

      const company = (record.companyName ?? "").toLowerCase();
      const position = (record.positionName ?? "").toLowerCase();

      return company.includes(keyword) || position.includes(keyword);
    });
  }, [records, searchKeyword, selectedRound]);

  const onDeleteRecord = (id: string) => {
    const ok = window.confirm("确定要删除这条面试记录吗？");
    if (!ok) return;
    deleteInterviewRecord(id);
    const updated = getInterviewRecords();
    setRecords(updated);
    setNotice("面试记录已删除");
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
                  我的面试
                </h1>
                <p className="mt-1 text-sm text-zinc-600">
                  查看历史记录，快速整理下一场面试的准备重点
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            <Link
              href="/"
              className="inline-flex items-center justify-center text-sm font-medium text-zinc-600 underline-offset-4 transition hover:text-zinc-900 hover:underline"
            >
              返回首页
            </Link>
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
            >
              导出备份
            </button>
            <Link
              href="/interviews/new"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-zinc-950 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
            >
              新建面试记录
            </Link>
          </div>
        </header>

        {notice ? (
          <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </div>
        ) : (
          <div className="mb-4 text-xs text-zinc-500 sm:text-right">
            当前记录仅保存在本地浏览器，建议定期导出备份
          </div>
        )}

        <main className="pb-14 sm:pb-20">
          <section className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 sm:p-6">
            <div className="grid gap-3 sm:grid-cols-12 sm:gap-4">
              <div className="sm:col-span-8">
                <label className="sr-only" htmlFor="search">
                  搜索公司或岗位
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                    <span className="text-zinc-400">⌕</span>
                  </div>
                  <input
                    id="search"
                    placeholder="搜索公司名或岗位名"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    className="h-11 w-full rounded-2xl border border-zinc-200 bg-white pl-10 pr-3 text-sm text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-300 focus:ring-2 focus:ring-zinc-200"
                  />
                </div>
              </div>

              <div className="sm:col-span-4">
                <label className="sr-only" htmlFor="round">
                  面试轮次筛选
                </label>
                <select
                  id="round"
                  value={selectedRound}
                  onChange={(e) => setSelectedRound(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-200"
                >
                  <option value="全部">全部</option>
                  <option value="HR">HR</option>
                  <option value="一面">一面</option>
                  <option value="二面">二面</option>
                  <option value="终面">终面</option>
                  <option value="其他">其他</option>
                </select>
              </div>
            </div>
          </section>

          {records.length === 0 ? (
            <section className="mt-8 rounded-3xl border border-dashed border-zinc-300 bg-white p-5 sm:mt-10 sm:p-6">
              <div className="text-sm font-medium text-zinc-900">
                还没有面试记录
              </div>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                你可以先新建一条记录，保存后会在这里统一查看与管理
              </p>
              <div className="mt-4">
                <Link
                  href="/interviews/new"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-zinc-950 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
                >
                  新建面试记录
                </Link>
              </div>
            </section>
          ) : filteredRecords.length > 0 ? (
            <section className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 lg:grid-cols-2">
              {filteredRecords.map((record) => {
                const avgScore = getAverageScore(record);
                const date = getDisplayDate(record);
                return (
                  <article
                    key={record.id}
                    className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-zinc-300"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="truncate text-base font-semibold tracking-tight">
                          {record.companyName}
                        </div>
                        <div className="mt-1 text-sm text-zinc-600">
                          {record.positionName}
                        </div>
                      </div>
                      <div
                        className={[
                          "shrink-0 rounded-full border px-3 py-1 text-xs font-medium",
                          roundBadgeClass(record.round),
                        ].join(" ")}
                      >
                        {record.round || "其他"}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
                        <div className="text-xs text-zinc-500">面试日期</div>
                        <div className="mt-1 text-sm font-medium text-zinc-900">
                          {date || "-"}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
                        <div className="text-xs text-zinc-500">自评总分</div>
                        <div className="mt-1 text-sm font-semibold text-zinc-950">
                          {avgScore}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3">
                      <div className="text-xs text-zinc-500 shrink-0">
                        本条记录来自本地存储
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(record.id)}
                          className="inline-flex h-9 items-center justify-center rounded-xl border border-red-200 bg-white px-3 text-xs font-medium text-red-600 shadow-sm transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200 focus-visible:ring-offset-2"
                        >
                          删除记录
                        </button>
                        <Link
                          href={`/interviews/${record.id}`}
                          className="inline-flex h-9 items-center justify-center rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
                        >
                          查看详情
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          ) : (
            <section className="mt-8 rounded-3xl border border-dashed border-zinc-300 bg-white p-5 sm:mt-10 sm:p-6">
              <div className="text-sm font-medium text-zinc-900">
                没有找到匹配结果
              </div>
              <p className="mt-2 text-sm leading-6 text-zinc-600">
                试试修改搜索关键词或切换筛选条件
              </p>
            </section>
          )}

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
