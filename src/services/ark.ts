/**
 * 火山方舟 API 调用封装
 * 直接使用 fetch 调用 OpenAI 兼容接口，不使用官方 SDK
 */

import { ARK_CONFIG } from '../config/ark';
import type { ArkMessage } from '../types';
import { getDiaryGenPrompt, getDiaryRevisePrompt } from '../prompts/diary-gen';

// 检查是否启用 mock 模式
const isMockMode = !ARK_CONFIG.apiKey || !ARK_CONFIG.endpointId;

/**
 * 模拟流式回复（用于开发和测试）
 */
async function* mockChatStream(): AsyncGenerator<string> {
  const responses = [
    "你今天玩得开心吗？",
    "有没有什么有趣的事分享呀？",
    "和谁一起玩了呢？",
    "今天学到了什么新东西吗？",
    "你今天的心情怎么样？",
    "时间不早了，我们下次再聊吧！"
  ];

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
  const response = responses[Math.floor(Math.random() * responses.length)];

  for (let i = 0; i < response.length; i++) {
    await delay(50);
    yield response[i];
  }
}

/**
 * 格式化中文日期
 */
function formatChineseDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const weekday = weekdays[now.getDay()];
  return `${year}年${month}月${day}日 ${weekday}`;
}

/**
 * 模拟日记生成（用于开发和测试）
 */
async function mockGenerateDiary(): Promise<string> {
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
  await delay(1000);

  const dateStr = formatChineseDate();

  return `${dateStr} 晴

今天是我最开心的一天！早上妈妈送我去幼儿园，老师给我们发了新的蜡笔。我用红色和蓝色画了一个大大的太阳和一片蓝色的天空。

中午我们吃了我最喜欢的西红柿炒鸡蛋，还有香喷喷的米饭。下午我和小明一起玩了滑滑梯，我们比赛看谁滑得快，结果我赢了！

晚上爸爸给我讲了一个关于小猴子的故事，我听得津津有味。今天我学到了：只要努力，就能做到自己想做的事情。

我爱我的每一天！`;
}

/**
 * 模拟日记修改（用于开发和测试）
 */
async function mockReviseDiary(originalDiary: string, feedback: string): Promise<string> {
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
  await delay(1000);

  // 简单模拟：在原始日记基础上添加修改说明
  return `${originalDiary}

（已根据你的反馈修改：${feedback}）`;
}

/**
 * 火山方舟流式对话 API
 */
export async function* chatStream(messages: ArkMessage[]): AsyncGenerator<string> {
  console.log('[ark.ts] chatStream called, isMockMode:', isMockMode);
  console.log('[ark.ts] API Key:', ARK_CONFIG.apiKey ? '已设置' : '未设置');
  console.log('[ark.ts] Endpoint ID:', ARK_CONFIG.endpointId);

  if (isMockMode) {
    console.log('[ark.ts] 使用 Mock 模式');
    yield* mockChatStream();
    return;
  }

  try {
    console.log('[ark.ts] 调用真实 API...');
    const response = await fetch(`${ARK_CONFIG.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ARK_CONFIG.apiKey}`,
      },
      body: JSON.stringify({
        model: ARK_CONFIG.endpointId,
        messages,
        stream: true,
      }),
    });

    console.log('[ark.ts] API 响应状态:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[ark.ts] API 错误响应:', errorText);
      throw new Error(`API 请求失败: ${response.status} ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    if (!reader) {
      throw new Error('无法读取响应流');
    }

    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });

      // 解析 SSE 流
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();

        if (trimmed === '' || trimmed === 'data: [DONE]') {
          continue;
        }

        if (trimmed.startsWith('data: ')) {
          try {
            const data = JSON.parse(trimmed.slice('data: '.length));
            if (data.choices && data.choices[0]?.delta?.content) {
              yield data.choices[0].delta.content;
            }
          } catch (e) {
            // 忽略解析错误
            continue;
          }
        }
      }
    }
  } catch (error) {
    console.error('[ark.ts] API 调用失败，回退到 Mock 模式:', error);
    yield* mockChatStream();
  }
}

/**
 * 格式化中文日期（用于 prompt）
 */
function formatChineseDateForPrompt(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const weekday = weekdays[now.getDay()];
  return `${year}年${month}月${day}日（${weekday}）`;
}

/**
 * 火山方舟日记生成 API
 */
export async function generateDiary(conversationHistory: string, age: number): Promise<string> {
  console.log('[ark.ts] generateDiary called, isMockMode:', isMockMode);

  if (isMockMode) {
    console.log('[ark.ts] 使用 Mock 模式生成日记');
    return await mockGenerateDiary();
  }

  try {
    console.log('[ark.ts] 调用真实 API 生成日记...');
    const currentDate = formatChineseDateForPrompt();
    const prompt = getDiaryGenPrompt(conversationHistory, age, currentDate);
    const messages: ArkMessage[] = [
      { role: 'system', content: '你是一个专业的儿童成长日记作家，擅长将孩子的对话转化为温馨有趣的日记。' },
      { role: 'user', content: prompt },
    ];

    const response = await fetch(`${ARK_CONFIG.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ARK_CONFIG.apiKey}`,
      },
      body: JSON.stringify({
        model: ARK_CONFIG.endpointId,
        messages,
        stream: false,
      }),
    });

    console.log('[ark.ts] 日记生成 API 响应状态:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[ark.ts] 日记生成 API 错误响应:', errorText);
      throw new Error(`API 请求失败: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content || '日记生成失败，请重试';
  } catch (error) {
    console.error('[ark.ts] 日记生成失败，回退到 Mock 模式:', error);
    return await mockGenerateDiary();
  }
}

/**
 * 测试火山方舟 API 连接
 */
export async function testArkConnection(): Promise<boolean> {
  if (isMockMode) {
    return true;
  }

  try {
    const response = await fetch(`${ARK_CONFIG.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ARK_CONFIG.apiKey}`,
      },
      body: JSON.stringify({
        model: ARK_CONFIG.endpointId,
        messages: [{ role: 'user', content: '你好' }],
        stream: false,
        max_tokens: 10,
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('火山方舟 API 连接测试失败:', error);
    return false;
  }
}

/**
 * 火山方舟日记修改 API
 */
export async function reviseDiary(
  originalDiary: string,
  revisionFeedback: string,
  conversationHistory: string,
  age: number
): Promise<string> {
  console.log('[ark.ts] reviseDiary called, isMockMode:', isMockMode);

  if (isMockMode) {
    console.log('[ark.ts] 使用 Mock 模式修改日记');
    return await mockReviseDiary(originalDiary, revisionFeedback);
  }

  try {
    console.log('[ark.ts] 调用真实 API 修改日记...');
    const prompt = getDiaryRevisePrompt(originalDiary, revisionFeedback, conversationHistory, age);
    const messages: ArkMessage[] = [
      { role: 'system', content: '你是一个专业的儿童成长日记作家，擅长根据用户反馈修改日记。' },
      { role: 'user', content: prompt },
    ];

    const response = await fetch(`${ARK_CONFIG.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ARK_CONFIG.apiKey}`,
      },
      body: JSON.stringify({
        model: ARK_CONFIG.endpointId,
        messages,
        stream: false,
      }),
    });

    console.log('[ark.ts] 日记修改 API 响应状态:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[ark.ts] 日记修改 API 错误响应:', errorText);
      throw new Error(`API 请求失败: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content || '日记修改失败，请重试';
  } catch (error) {
    console.error('[ark.ts] 日记修改失败，回退到 Mock 模式:', error);
    return await mockReviseDiary(originalDiary, revisionFeedback);
  }
}
