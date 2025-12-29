import type { NextApiRequest, NextApiResponse } from 'next';

const TEXT_MODEL_NAME = "gemini-2.5-flash-preview-09-2025";
const API_KEY = process.env.GOOGLE_API_KEY;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // 1. 仅允许 POST 请求
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // 2. 检查 API Key
  if (!API_KEY) {
    return res.status(500).json({ error: 'Server API Key not configured' });
  }

  try {
    // 3. 获取前端传来的动物详情
    const { animalDetails } = req.body;

    // 4. 构建 Prompt (在后端构建更安全，且业务逻辑不暴露)
    const userQuery = `请根据以下小动物的天气预报行为和结果，创作一个充满童趣和教育意义的短篇故事。故事字数控制在150字左右，要提到它们各自的行为和对应的天气变化。动物列表：${animalDetails}`;
    const systemInstruction = "你是一位充满热情、风趣幽默的儿童故事作家，专门为6-8岁的孩子创作科学小故事。请确保故事内容积极向上，并准确解释小动物预测天气的原理。";

    const payload = {
      contents: [{ parts: [{ text: userQuery }] }],
      systemInstruction: { parts: [{ text: systemInstruction }] },
    };

    // 5. 调用 Google API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${TEXT_MODEL_NAME}:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API Error: ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    // 6. 返回结果给前端
    return res.status(200).json({ text });

  } catch (error: any) {
    console.error('Story API Error:', error);
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}