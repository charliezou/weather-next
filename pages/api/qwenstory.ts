import type { NextApiRequest, NextApiResponse } from 'next';

// 1. 更新模型名称，例如 qwen-max, qwen-plus 或 qwen-turbo
const TEXT_MODEL_NAME = "qwen-max"; //deepseek-v3.2
// 确保环境变量已更新为 DashScope 的 API Key
const API_KEY = process.env.DASHSCOPE_API_KEY; 

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!API_KEY) {
    return res.status(500).json({ error: 'Server API Key not configured' });
  }

  try {
    const { animalDetails } = req.body;

    const userQuery = `请根据以下小动物的天气预报行为和结果，创作一个充满童趣和教育意义的短篇故事。故事字数控制在150字左右，要提到它们各自的行为和对应的天气变化。动物列表：${animalDetails}`;
    const systemInstruction = "你是一位充满热情、风趣幽默的儿童故事作家，专门为6-8岁的孩子创作科学小故事。请确保故事内容积极向上，并准确解释小动物预测天气的原理。";

    // 2. 构建 Qwen/OpenAI 兼容格式的 Payload
    const payload = {
      model: TEXT_MODEL_NAME,
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: userQuery }
      ],
      //enable_thinking: true,
      // 可选：添加一些参数控制随机性
      temperature: 0.7,
      top_p: 0.8
    };

    // 3. 调用 DashScope API (兼容 OpenAI 路径)
    const response = await fetch(
      "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
      {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}` // Qwen 使用 Bearer Token 放在 Header
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Qwen API Error: ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    
    // 4. 解析 Qwen 返回的结构
    const text = data.choices?.[0]?.message?.content;

    return res.status(200).json({ text });

  } catch (error: any) {
    console.error('Story API Error:', error);
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}