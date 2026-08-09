'use strict';

const fs = require('fs');
const path = require('path');

const NAME_RE = /^[a-z0-9-]+$/;

function toSkillName(input) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function scaffoldSkill(rawName, targetDir, description) {
  const name = toSkillName(rawName);
  if (!name || !NAME_RE.test(name) || name.length > 64) {
    throw new Error(`"${rawName}" doesn't produce a valid skill name (lowercase/digits/hyphens, <=64 chars)`);
  }
  if (['anthropic', 'claude'].some((w) => name.includes(w))) {
    throw new Error(`Skill name must not contain "anthropic" or "claude"`);
  }

  const skillDir = path.join(targetDir, name);
  if (fs.existsSync(skillDir)) {
    throw new Error(`${skillDir} already exists`);
  }
  fs.mkdirSync(skillDir, { recursive: true });

  const desc = description || `Describe what this skill does and exactly when Claude should use it (third person, <=1024 chars).`;
  const content = `---
name: ${name}
description: ${desc}
---

# ${name.replace(/-/g, ' ')}

## Quick start

<!-- Keep this concise. Assume Claude already knows general concepts. -->

## When to use

<!-- Trigger conditions: keywords, file types, task shapes. -->
`;

  fs.writeFileSync(path.join(skillDir, 'SKILL.md'), content, 'utf8');
  return skillDir;
}

module.exports = { scaffoldSkill, toSkillName };
