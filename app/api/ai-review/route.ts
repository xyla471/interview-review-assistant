import { NextRequest, NextResponse } from "next/server";

type AIReview = {
  summary: string[];
  problems: string[];
  suggestions: string[];
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      companyName,
      positionName,
      round,
      interviewDateTime,
      interviewType,
      questions,
      reflection,
    } = body;

    const apiKey = process.env.GOOGLE_API_KEY;

    if (!apiKey) {
      console.error("Missing GOOGLE_API_KEY");
      return NextResponse.json(
        { success: false, error: "缺少 GOOGLE_API_KEY 环境变量" },
        { status: 500 }
      );
    }

    const prompt = `
你是一名资深校招面试教练。请基于以下面试记录，输出结构化复盘结果。

要求：
1. 必须只返回 JSON
2. JSON 格式必须严格为：
{
  "summary": ["...","...","..."],
  "problems": ["...","...","..."],
  "suggestions": ["...","...","..."]
}
3. summary 输出 3 条“本场表现总结”
4. problems 输出 3 条“关键问题分析”
5. suggestions 输出 3 条“下次改进建议”
6. 结合 STAR 原则分析回答问题
7. 建议要具体、可执行，不要空泛
8. 不要输出 markdown，不要输出代码块，不要输出额外解释

面试基本信息：
- 公司名称：${companyName}
- 岗位名称：${positionName}
- 面试轮次：${round}
- 面试日期时间：${interviewDateTime}
- 面试形式：${interviewType}

问题记录：
${JSON.stringify(questions, null, 2)}

整体复盘：
${JSON.stringify(reflection, null, 2)}
`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    const data = await response.json();
    console.log("Gemini raw response:", JSON.stringify(data, null, 2));

    if (!response.ok) {
      console.error("Gemini API error:", data);
      return NextResponse.json(
        {
          success: false,
          error: data?.error?.message || "Gemini API 调用失败",
          debug: data,
        },
        { status: response.status }
      );
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!text) {
      console.error("Gemini empty text:", data);
      return NextResponse.json(
        {
          success: false,
          error: "模型返回内容为空",
          debug: data,
        },
        { status: 500 }
      );
    }

    const cleaned = text.replace(/```json|```/g, "").trim();
    console.log("Gemini cleaned text:", cleaned);

    let aiReview: AIReview;
    try {
      aiReview = JSON.parse(cleaned);
    } catch (e) {
      console.error("JSON parse failed:", cleaned);
      return NextResponse.json(
        {
          success: false,
          error: "模型返回格式不是合法 JSON",
          rawText: cleaned,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      aiReview,
    });
  } catch (error) {
    console.error("AI review route error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "服务器内部错误",
      },
      { status: 500 }
    );
  }
}