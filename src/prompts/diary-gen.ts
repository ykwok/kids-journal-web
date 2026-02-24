/**
 * 日记生成 Prompt
 */

export function getDiaryGenPrompt(conversationHistory: string, age: number, currentDate: string): string {
  const ageGroup = age <= 5 ? '幼儿园' : age <= 8 ? '小学低年级' : '小学高年级';

  return `请根据以下对话内容，为${ageGroup}的孩子生成一篇温馨的成长日记。

重要提示：日记的日期必须是今天，也就是 ${currentDate}！

要求：
1. 用孩子的口吻（第一人称）来写
2. 语言简单、生动、充满童趣
3. 包含具体的细节（时间、地点、人物、事件）
4. 突出孩子的感受和成长
5. 结尾要有积极向上的总结或感悟
6. 篇幅控制在 150-300 字之间
7. 格式要规范，包含日期（必须是${currentDate}）、天气（可合理想象）、正文

对话历史：
${conversationHistory}

现在，请生成一篇符合要求的儿童日记。`;
}

/**
 * 日记修改 Prompt
 */
export function getDiaryRevisePrompt(
  originalDiary: string,
  revisionFeedback: string,
  conversationHistory: string,
  age: number
): string {
  const ageGroup = age <= 5 ? '幼儿园' : age <= 8 ? '小学低年级' : '小学高年级';

  return `请根据用户的反馈，修改这篇儿童日记。

原始日记：
${originalDiary}

用户反馈（需要修改的地方）：
${revisionFeedback}

对话历史（供参考）：
${conversationHistory}

要求：
1. 用孩子的口吻（第一人称）来写
2. 语言简单、生动、充满童趣
3. 根据用户反馈修改日记中的不准确细节
4. 保持日记的整体结构和风格
5. 只修改需要修改的部分，其他内容尽量保持原样
6. 篇幅控制在 150-300 字之间
7. 为${ageGroup}的孩子写作

现在，请生成修改后的日记。`;
}
