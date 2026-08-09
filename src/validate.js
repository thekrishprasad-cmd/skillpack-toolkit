'use strict';

const fs = require('fs');
const path = require('path');
const { parseFrontmatter } = require('./frontmatter');

const RESERVED_WORDS = ['anthropic', 'claude'];
const NAME_RE = /^[a-z0-9-]+$/;
const XML_TAG_RE = /<\/?[a-zA-Z][^>]*>/;

function issue(level, message) {
  return { level, message };
}

function validateSkillFile(filePath) {
  const issues = [];
  const raw = fs.readFileSync(filePath, 'utf8');
  const { frontmatter, body } = parseFrontmatter(raw);

  if (!frontmatter) {
    issues.push(issue('error', 'No YAML frontmatter found (file must start with a --- block).'));
    return { filePath, issues, ok: false };
  }

  const { name, description } = frontmatter;

  if (!name) {
    issues.push(issue('error', 'Missing required frontmatter field: name'));
  } else {
    if (name.length > 64) {
      issues.push(issue('error', `name is ${name.length} chars, max is 64`));
    }
    if (!NAME_RE.test(name)) {
      issues.push(issue('error', 'name must contain only lowercase letters, numbers, and hyphens'));
    }
    if (XML_TAG_RE.test(name)) {
      issues.push(issue('error', 'name must not contain XML tags'));
    }
    const lowerName = name.toLowerCase();
    for (const word of RESERVED_WORDS) {
      if (lowerName.includes(word)) {
        issues.push(issue('error', `name must not contain the reserved word "${word}"`));
      }
    }
  }

  if (!description || !description.trim()) {
    issues.push(issue('error', 'Missing required frontmatter field: description'));
  } else {
    if (description.length > 1024) {
      issues.push(issue('error', `description is ${description.length} chars, max is 1024`));
    }
    if (XML_TAG_RE.test(description)) {
      issues.push(issue('error', 'description must not contain XML tags'));
    }
    if (/^i can\b|^i'll\b|^i help\b/i.test(description.trim())) {
      issues.push(issue('warning', 'description reads first-person ("I can...") — spec asks for third person'));
    }
    if (description.trim().split(/\s+/).length < 6) {
      issues.push(issue('warning', 'description looks very short — include both what it does and when to use it'));
    }
  }

  const bodyLines = body.split(/\r?\n/).length;
  if (bodyLines > 500) {
    issues.push(issue('warning', `body is ${bodyLines} lines — spec recommends keeping SKILL.md under 500 lines; split into reference files`));
  }

  // Check reference depth: local .md links from this file, and whether *those*
  // files in turn link to further local .md files (should stay one level deep).
  const localMdLinks = [...body.matchAll(/\]\(([^)]+\.md)\)/g)].map((m) => m[1]);
  const dir = path.dirname(filePath);
  for (const link of localMdLinks) {
    const linkedPath = path.resolve(dir, link);
    if (fs.existsSync(linkedPath)) {
      const linkedBody = fs.readFileSync(linkedPath, 'utf8');
      const nested = [...linkedBody.matchAll(/\]\(([^)]+\.md)\)/g)];
      if (nested.length > 0) {
        issues.push(
          issue(
            'warning',
            `${link} references further .md files — keep references one level deep from SKILL.md`
          )
        );
      }
    }
  }

  const ok = !issues.some((i) => i.level === 'error');
  return { filePath, issues, ok };
}

module.exports = { validateSkillFile };
