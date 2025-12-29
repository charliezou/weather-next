import type { NextApiRequest, NextApiResponse } from 'next';

const TTS_MODEL_NAME = "gemini-2.5-flash-preview-tts";
const API_KEY = process.env.GOOGLE_API_KEY;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!API_KEY) {
    return res.status(500).json({ error: 'Server API Key not configured' });
  }

  try {
    const { text } = req.body;

    // 添加情感引导
    const promptText = `用生动、亲切、像给小朋友讲故事一样的语气朗读：${text}`;

    const payload = {
      contents: [{ parts: [{ text: promptText }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: "Puck" 
            }
          }
        }
      },
      model: TTS_MODEL_NAME
    };

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL_NAME}:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini TTS Error: ${errorText}`);
    }

    const result = await response.json();
    // 直接返回 Google 的原始 JSON 结构，方便前端复用原有解析逻辑
    return res.status(200).json(result);

  } catch (error: any) {
    console.error('TTS API Error:', error);
    return res.status(500).json({ error: error.message });
  }
}