#!/usr/bin/env node
/**
 * 文档门禁：链接可达性 + 通用密钥格式扫描。
 *
 * 设计约束：本脚本会随公开仓库一起发布，因此敏感词表只能包含**通用密钥格式**，
 * 不能包含任何具体的公司名、项目名、人名——否则门禁本身就成了泄露源。
 * 项目名与人名的脱敏依靠 CONTRIBUTING.md 的人工检查清单。
 *
 * 用法：node scripts/check-docs.mjs
 * 退出码：0 通过，1 发现问题
 */

import { readFileSync } from 'node:fs';
import { readdir, stat } from 'node:fs/promises';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { existsSync } from 'node:fs';

const ROOT = resolve(import.meta.dirname, '..');
// 只跳过 .git 与依赖目录。.github 必须纳入扫描——工作流文件是硬编码凭据的高发地。
const SKIP_DIRS = new Set(['.git', 'node_modules']);

/** 通用密钥格式。只放格式，不放具体值。 */
const SECRET_PATTERNS = [
  { name: 'GitHub 传统 PAT', re: /\bghp_[A-Za-z0-9]{36}\b/ },
  { name: 'GitHub 细粒度 PAT', re: /\bgithub_pat_[A-Za-z0-9_]{22,}\b/ },
  { name: 'GitHub OAuth/Server token', re: /\bgh[osur]_[A-Za-z0-9]{36}\b/ },
  { name: 'OpenAI 密钥', re: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'Anthropic 密钥', re: /\bsk-ant-[A-Za-z0-9-]{20,}\b/ },
  { name: 'AWS Access Key ID', re: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/ },
  { name: 'Google API 密钥', re: /\bAIza[A-Za-z0-9_-]{35}\b/ },
  { name: 'Slack token', re: /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/ },
  { name: '私钥 PEM 头', re: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/ },
  { name: 'JWT', re: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./ },
  { name: 'URL 内嵌凭据', re: /\b[a-z][a-z0-9+.-]*:\/\/[^/\s:@]+:[^/\s@]+@/i },
];

async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      await walk(join(dir, entry.name), out);
    } else if (entry.isFile()) {
      out.push(join(dir, entry.name));
    }
  }
  return out;
}

/** 提取 markdown 行内链接与引用式链接的目标。 */
function extractLinks(text) {
  const targets = [];
  const inline = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  for (const m of text.matchAll(inline)) targets.push(m[1]);
  const refDef = /^\s*\[[^\]]+\]:\s*(\S+)/gm;
  for (const m of text.matchAll(refDef)) targets.push(m[1]);
  return targets;
}

/** GitHub 的 heading 锚点规则（简化版，够用于自查）。 */
function slugify(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');
}

function collectAnchors(text) {
  const anchors = new Set();
  for (const m of text.matchAll(/^#{1,6}\s+(.+?)\s*$/gm)) anchors.add(slugify(m[1]));
  return anchors;
}

const problems = [];
const files = await walk(ROOT);
const mdFiles = files.filter((f) => f.endsWith('.md'));

// 一、密钥格式扫描（扫全部文件，不只 markdown）
for (const file of files) {
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue; // 二进制或无法读取，跳过
  }
  for (const { name, re } of SECRET_PATTERNS) {
    const hit = text.match(re);
    if (hit) {
      const line = text.slice(0, hit.index).split('\n').length;
      problems.push(`[密钥] ${relative(ROOT, file)}:${line} 命中 ${name}`);
    }
  }
}

// 二、链接可达性
for (const file of mdFiles) {
  const text = readFileSync(file, 'utf8');
  for (const target of extractLinks(text)) {
    if (/^(https?:|mailto:|tel:)/i.test(target)) continue;

    const [pathPart, anchor] = target.split('#');

    if (!pathPart) {
      // 同文件锚点
      if (anchor && !collectAnchors(text).has(decodeURIComponent(anchor))) {
        problems.push(`[锚点] ${relative(ROOT, file)} 指向本文不存在的锚点 #${anchor}`);
      }
      continue;
    }

    const abs = resolve(dirname(file), decodeURIComponent(pathPart));
    if (!existsSync(abs)) {
      problems.push(`[链接] ${relative(ROOT, file)} → ${target}（目标不存在）`);
      continue;
    }
    if (anchor) {
      const st = await stat(abs);
      if (st.isFile() && abs.endsWith('.md')) {
        const anchors = collectAnchors(readFileSync(abs, 'utf8'));
        if (!anchors.has(decodeURIComponent(anchor))) {
          problems.push(`[锚点] ${relative(ROOT, file)} → ${target}（目标文件无此锚点）`);
        }
      }
    }
  }
}

// 三、模板占位符自查：模板必须保留占位符，不能提交填好的实例
for (const file of mdFiles.filter((f) => f.includes(`templates${sep}`))) {
  if (!readFileSync(file, 'utf8').includes('<')) {
    problems.push(`[模板] ${relative(ROOT, file)} 未发现 <> 占位符，疑似提交了填好的实例`);
  }
}

console.log(`扫描 ${files.length} 个文件（其中 ${mdFiles.length} 个 markdown）`);
if (problems.length) {
  console.error(`\n发现 ${problems.length} 个问题：`);
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log('通过：无密钥格式命中，链接与锚点全部可达，模板占位符完整。');
