#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { validateSkillFile } = require('../src/validate');
const { scaffoldSkill } = require('../src/scaffold');

function findSkillFiles(target) {
  const stat = fs.statSync(target);
  if (stat.isFile()) return [target];

  const results = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === 'SKILL.md') results.push(full);
    }
  };
  walk(target);
  return results;
}

function printReport(result) {
  const label = result.ok ? 'OK' : 'FAIL';
  console.log(`\n[${label}] ${result.filePath}`);
  for (const i of result.issues) {
    console.log(`  ${i.level === 'error' ? 'error  ' : 'warning'} - ${i.message}`);
  }
  if (result.issues.length === 0) console.log('  no issues');
}

function main() {
  const [, , cmd, ...rest] = process.argv;

  if (cmd === 'validate') {
    const target = rest[0] || '.';
    const files = findSkillFiles(target);
    if (files.length === 0) {
      console.error(`No SKILL.md files found under ${target}`);
      process.exit(1);
    }
    let anyFail = false;
    for (const file of files) {
      const result = validateSkillFile(file);
      printReport(result);
      if (!result.ok) anyFail = true;
    }
    process.exit(anyFail ? 1 : 0);
  } else if (cmd === 'init') {
    const name = rest[0];
    if (!name) {
      console.error('Usage: skillpack init <skill-name> [--dir <target>] [--description "..."]');
      process.exit(1);
    }
    const dirFlagIdx = rest.indexOf('--dir');
    const descFlagIdx = rest.indexOf('--description');
    const targetDir = dirFlagIdx !== -1 ? rest[dirFlagIdx + 1] : '.';
    const description = descFlagIdx !== -1 ? rest[descFlagIdx + 1] : undefined;

    try {
      const skillDir = scaffoldSkill(name, targetDir, description);
      console.log(`Created ${path.join(skillDir, 'SKILL.md')}`);
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  } else {
    console.log(`skillpack — scaffold and validate Agent Skill (SKILL.md) files

Usage:
  skillpack init <skill-name> [--dir <target>] [--description "..."]
  skillpack validate [path]   (defaults to current directory, recursive)
`);
    process.exit(cmd ? 1 : 0);
  }
}

main();
