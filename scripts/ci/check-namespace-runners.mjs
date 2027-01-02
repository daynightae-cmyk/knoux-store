#!/usr/bin/env node
/**
 * Enforce the KNOUX GitHub Actions runner policy.
 *
 * Every executable job declared in .github/workflows must target the
 * Namespace profile. Jobs that call reusable workflows do not declare a
 * runner themselves; the called workflow is scanned independently.
 */

import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const WORKFLOWS_DIR = resolve(process.cwd(), ".github/workflows");
const REQUIRED_RUNNER = "namespace-profile-knoux-";
const FILE_PATTERN = /\.(?:yml|yaml)$/i;

function indentation(line) {
  return line.match(/^ */)?.[0].length ?? 0;
}

function removeYamlComment(value) {
  // The profile label has no # characters; this is sufficient for the
  // simple scalar / sequence forms supported for runs-on.
  return value.split(/\s+#/, 1)[0].trim();
}

function readRunnerValue(lines, index, inlineValue) {
  const values = [removeYamlComment(inlineValue)];

  if (values[0]) {
    return values.join(" ");
  }

  const propertyIndent = indentation(lines[index]);

  for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
    const line = lines[cursor];
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    if (indentation(line) <= propertyIndent) {
      break;
    }

    values.push(removeYamlComment(trimmed));
  }

  return values.join(" ");
}

function main() {
  let files;

  try {
    files = readdirSync(WORKFLOWS_DIR, { withFileTypes: true })
      .filter((entry) => entry.isFile() && FILE_PATTERN.test(entry.name))
      .map((entry) => entry.name)
      .sort();
  } catch (error) {
    console.error(
      `[namespace-runner-policy] Cannot read ${WORKFLOWS_DIR}: ${error.message}`,
    );
    process.exitCode = 1;
    return;
  }

  if (files.length === 0) {
    console.error("[namespace-runner-policy] No workflow files were found.");
    process.exitCode = 1;
    return;
  }

  const violations = [];
  let checkedJobs = 0;

  for (const file of files) {
    const fullPath = join(WORKFLOWS_DIR, file);
    const lines = readFileSync(fullPath, "utf8").split(/\r?\n/);

    for (let index = 0; index < lines.length; index += 1) {
      // GitHub job-level runs-on keys use four spaces in this repository's
      // workflow style. This avoids matching shell examples inside run blocks.
      const match = lines[index].match(/^ {4}runs-on\s*:\s*(.*)$/);
      if (!match) {
        continue;
      }

      checkedJobs += 1;
      const runnerValue = readRunnerValue(lines, index, match[1]);

      if (!runnerValue.includes(REQUIRED_RUNNER)) {
        violations.push(
          `${file}:${index + 1}: expected ${REQUIRED_RUNNER}, received ${runnerValue || "(empty runs-on)"}`,
        );
      }
    }
  }

  if (violations.length > 0) {
    console.error("[namespace-runner-policy] BLOCKED: non-Namespace runners detected.");
    for (const violation of violations) {
      console.error(`  - ${violation}`);
    }
    console.error(
      `Update each affected job to: runs-on: ${REQUIRED_RUNNER}`,
    );
    process.exitCode = 1;
    return;
  }

  console.log(
    `[namespace-runner-policy] PASS: ${checkedJobs} job runner declaration(s) across ${files.length} workflow file(s) use ${REQUIRED_RUNNER}.`,
  );
}

main();
