#!/usr/bin/env node
import { readFileSync } from 'fs';

const webhook = process.env.WEWORK_WEBHOOK_URL;
if (!webhook) {
  console.log('未配置 WEWORK_WEBHOOK_URL，跳过企业微信推送。');
  process.exit(0);
}

const c = JSON.parse(readFileSync('content.json', 'utf8'));
const date = c.issue?.date || c.issue?.dateISO || '';
const weekday = c.issue?.weekday || '';
const leadTitle = c.lead?.title || '今日 AI 日报已出刊';
const leadSummary = (c.lead?.paras?.[0] || '').slice(0, 120);
const voices = (c.voices?.items || []).slice(0, 3)
  .map((v, i) => `${i + 1}. ${v.name}：${v.quote}`)
  .join('\n');

const siteUrl = 'https://calvinmao47.github.io/ai-daily/';
const text = [
  `📰 AI 每日晨报 · ${date} ${weekday}`,
  ``,
  `【今日头条】${leadTitle}`,
  leadSummary ? `${leadSummary}${leadSummary.length >= 120 ? '…' : ''}` : '',
  voices ? `\n【建造者观点精选】\n${voices}` : '',
  ``,
  `👉 点击阅读完整杂志版：${siteUrl}`,
].filter(Boolean).join('\n');

const res = await fetch(webhook, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ msgtype: 'text', text: { content: text } }),
});
const data = await res.json();
if (!res.ok || data.errcode !== 0) {
  console.error('企业微信推送失败:', res.status, data);
  process.exit(1);
}
console.log('✓ 企业微信推送成功');