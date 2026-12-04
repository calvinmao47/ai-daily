#!/usr/bin/env node
import { readFileSync } from 'fs';

const weworkUrl = process.env.WEWORK_WEBHOOK_URL;
const pushplusToken = process.env.PUSHPLUS_TOKEN;

if (!weworkUrl && !pushplusToken) {
  console.log('未配置微信推送通道，跳过。');
  process.exit(0);
}

const c = JSON.parse(readFileSync('content.json', 'utf8'));
const date = c.issue?.date || c.issue?.dateISO || '';
const weekday = c.issue?.weekday || '';
const leadTitle = c.lead?.title || '今日 AI 日报已出刊';
const leadSummary = (c.lead?.paras?.[0] || '').slice(0, 140);
const voices = (c.voices?.items || []).slice(0, 4)
  .map((v, i) => `${i + 1}. **${v.name}**：${v.quote}`)
  .join('\n');
const voicesPlain = (c.voices?.items || []).slice(0, 3)
  .map((v, i) => `${i + 1}. ${v.name}：${v.quote}`)
  .join('\n');
const siteUrl = 'https://calvinmao47.github.io/ai-daily/';

if (pushplusToken) {
  const md = [
    `### ${leadTitle}`,
    ``,
    leadSummary ? `${leadSummary}${leadSummary.length >= 140 ? '…' : ''}` : '',
    voices ? `\n#### 建造者观点精选\n${voices}` : '',
    ``,
    `👉 [点击阅读完整杂志版](${siteUrl})`,
  ].filter(Boolean).join('\n');

  const r = await fetch('https://www.pushplus.plus/send', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      token: pushplusToken,
      title: `AI 每日晨报 · ${date} ${weekday}`,
      content: md,
      template: 'markdown',
    }),
  });
  const d = await r.json();
  if (!r.ok || d.code !== 200) console.error('PushPlus 推送失败:', r.status, d);
  else console.log('✓ PushPlus 推送成功');
}

if (weworkUrl) {
  const text = [
    `📰 AI 每日晨报 · ${date} ${weekday}`,
    ``,
    `【今日头条】${leadTitle}`,
    leadSummary ? `${leadSummary}${leadSummary.length >= 140 ? '…' : ''}` : '',
    voicesPlain ? `\n【建造者观点精选】\n${voicesPlain}` : '',
    ``,
    `👉 点击阅读完整杂志版：${siteUrl}`,
  ].filter(Boolean).join('\n');

  const r = await fetch(weworkUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ msgtype: 'text', text: { content: text } }),
  });
  const d = await r.json();
  if (!r.ok || d.errcode !== 0) console.error('企业微信推送失败:', r.status, d);
  else console.log('✓ 企业微信推送成功');
}