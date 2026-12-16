import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';

const root = process.cwd();
const sourceRoot = path.join(root, 'src');
const forbiddenProperties = new Set([
  'margin-left', 'margin-right', 'padding-left', 'padding-right',
  'border-left', 'border-right', 'border-left-width', 'border-right-width',
  'border-left-style', 'border-right-style', 'border-left-color', 'border-right-color',
  'border-top-left-radius', 'border-top-right-radius',
  'border-bottom-left-radius', 'border-bottom-right-radius',
]);
const physicalValues = new Map([
  ['text-align', new Set(['left', 'right'])],
  ['float', new Set(['left', 'right'])],
  ['clear', new Set(['left', 'right'])],
]);
const files = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(target);
    else if (entry.isFile() && entry.name.endsWith('.css')) files.push(target);
  }
}
function physicalPositionReason(decl) {
  if (decl.value.includes('safe-area-inset')) return 'safe-area';
  if (decl.value.includes('50%')) return 'centred-coordinate';
  if (/var\(--(?:node|echo|pointer|cursor|.*-x)\b/i.test(decl.value)) return 'runtime-coordinate';
  let current = decl.parent;
  while (current) {
    if (current.type === 'atrule' && /keyframes$/i.test(current.name)) return 'keyframe-coordinate';
    current = current.parent;
  }
  const selector = decl.parent.selector || '';
  if (/\[dir\s*[=~|]/i.test(selector) || /:dir\(/i.test(selector)) return 'explicit-bidi-override';
  if (/data-(?:side|bubble-side)\s*=/i.test(selector)) return 'named-physical-side';
  return null;
}
function hasAsymmetricPhysicalShorthand(decl) {
  if (!['margin', 'padding', 'inset'].includes(decl.prop)) return false;
  if (decl.value.includes('safe-area-inset')) return false;
  const values = postcss.list.space(decl.value);
  return values.length === 4 && values[1] !== values[3];
}

walk(sourceRoot);
const violations = [];
const exceptions = new Map();
for (const file of files) {
  const relative = path.relative(root, file).replaceAll('\\', '/');
  const ast = postcss.parse(fs.readFileSync(file, 'utf8'), { from: relative });
  ast.walkDecls((decl) => {
    const prop = decl.prop.toLowerCase();
    const value = decl.value.trim().toLowerCase();
    let reason = null;
    if (forbiddenProperties.has(prop) || physicalValues.get(prop)?.has(value) || hasAsymmetricPhysicalShorthand(decl)) {
      violations.push(`${relative}:${decl.source.start.line}: ${decl.prop}: ${decl.value}`);
    } else if ((prop === 'left' || prop === 'right') && (reason = physicalPositionReason(decl))) {
      exceptions.set(reason, (exceptions.get(reason) || 0) + 1);
    } else if (prop === 'left' || prop === 'right') {
      violations.push(`${relative}:${decl.source.start.line}: ${decl.prop}: ${decl.value}`);
    } else if (['margin', 'padding', 'inset'].includes(prop) && decl.value.includes('safe-area-inset')) {
      exceptions.set('safe-area', (exceptions.get('safe-area') || 0) + 1);
    }
  });
}

if (violations.length) {
  console.error(`Logical CSS audit failed with ${violations.length} physical directional declaration(s):`);
  console.error(violations.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Logical CSS audit: PASS (${files.length} stylesheets).`);
  console.log(`Documented physical-coordinate exceptions: ${JSON.stringify(Object.fromEntries(exceptions))}`);
}
