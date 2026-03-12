import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="flex items-center justify-between py-6">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 text-sm font-semibold tracking-tight">
              IR
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight">
                面试复盘助手
              </div>
              <div className="text-xs text-zinc-500">
                Interview Review Assistant
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-600">
              结构化复盘 · 校招友好
            </span>
          </div>
        </header>

        <main className="pb-14 pt-8 sm:pb-20 sm:pt-14">
          <section className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-600">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-900" />
                用结构化模板 + AI 总结，帮你快速完成面试复盘
              </div>

              <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
                面试复盘助手
              </h1>
              <p className="mt-3 text-lg text-zinc-600 sm:text-xl">
                Interview Review Assistant
              </p>

              <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-zinc-600">
                帮助校招学生在面试后快速记录问题、总结表现、提炼下一场面试的改进建议
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/interviews/new"
                  className="inline-flex h-12 items-center justify-center rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
                >
                  开始记录面试
                </Link>
                <Link
                  href="/interviews"
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2"
                >
                  查看我的面试
                </Link>
              </div>

              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs text-zinc-500">核心价值</div>
                  <div className="mt-2 text-sm font-medium">更快复盘</div>
                  <div className="mt-1 text-sm leading-6 text-zinc-600">
                    模板引导记录，减少遗漏
                  </div>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs text-zinc-500">AI 辅助</div>
                  <div className="mt-2 text-sm font-medium">更清晰总结</div>
                  <div className="mt-1 text-sm leading-6 text-zinc-600">
                    自动提炼亮点与改进项
                  </div>
                </div>
                <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs text-zinc-500">随时回看</div>
                  <div className="mt-2 text-sm font-medium">更稳发挥</div>
                  <div className="mt-1 text-sm leading-6 text-zinc-600">
                    下次面试前快速复习
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold tracking-tight">
                      三步完成复盘
                    </div>
                    <div className="mt-1 text-sm text-zinc-600">
                      清晰流程，轻量上手
                    </div>
                  </div>
                  <div className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-600">
                    3 steps
                  </div>
                </div>

                <div className="mt-6 grid gap-3">
                  <div className="group rounded-2xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300">
                    <div className="flex items-start gap-3">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-zinc-950 text-sm font-semibold text-white">
                        1
                      </div>
                      <div>
                        <div className="text-sm font-medium">记录面试</div>
                        <div className="mt-1 text-sm leading-6 text-zinc-600">
                          面试题目、追问、你的回答与感受，一次写清
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="group rounded-2xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300">
                    <div className="flex items-start gap-3">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-zinc-950 text-sm font-semibold text-white">
                        2
                      </div>
                      <div>
                        <div className="text-sm font-medium">AI 生成复盘</div>
                        <div className="mt-1 text-sm leading-6 text-zinc-600">
                          自动总结亮点/短板，并给出下一次改进建议
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="group rounded-2xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300">
                    <div className="flex items-start gap-3">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-zinc-950 text-sm font-semibold text-white">
                        3
                      </div>
                      <div>
                        <div className="text-sm font-medium">
                          下次面试前快速查看
                        </div>
                        <div className="mt-1 text-sm leading-6 text-zinc-600">
                          复习高频问题与行动清单，临场更从容
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-dashed border-zinc-300 bg-white/60 p-4">
                  <div className="text-xs text-zinc-500">提示</div>
                  <div className="mt-2 text-sm leading-6 text-zinc-600">
                    这里仅为首页展示，不接入真实跳转逻辑；按钮样式已完整。
                  </div>
                </div>
              </div>
            </div>
          </section>

          <footer className="mt-14 border-t border-zinc-200 pt-8 sm:mt-20">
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
