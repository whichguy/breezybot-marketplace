#!/usr/bin/env node
// Checks this marketplace against the rules BreezyBot's skill sync applies (BreezyBotSkillService in the
// breezybot repo): a skill that breaks one of them would sync badly or not at all, so it fails here first.
// Usage: node tools/check-marketplace.mjs [repoRoot]
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), '..'));
const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);

const SLUG_RE = /^[a-z0-9][a-z0-9\-_]{0,79}$/; // the slash-command pattern in resolveSlashSkillInvocation
const MAX_SYNC_SKILLS = 40; // MAX_SYNC_SKILLS: more are dropped silently
const MAX_COMPANIONS = 5; // companion files per skill
const COMPANION_DIRS = ['references', 'prompts', 'rules'];
const COMPANION_EXT = ['.md', '.txt', '.json'];
const EXECUTABLE_EXT = ['.py', '.sh', '.rb', '.ps1', '.bat', '.exe']; // these make a skill host-only
const LIMITS = { content: 131072, description: 2048, name: 120, version: 32, tags: 255 };

function readJson(file) {
    try {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) {
        fail(path.relative(root, file), `not valid JSON (${e.message})`);
        return null;
    }
}

function walk(dir) {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...walk(full));
        else out.push(full);
    }
    return out;
}

// The same line-by-line frontmatter reading BreezyBot does: single-line `key: value` pairs only.
function parseFrontmatter(text, where) {
    const t = text.replace(/\r\n/g, '\n');
    if (!t.startsWith('---\n')) {
        fail(where, 'must start with a --- frontmatter block');
        return null;
    }
    const close = t.indexOf('\n---', 3);
    if (close < 0) {
        fail(where, 'frontmatter block is not closed with ---');
        return null;
    }
    const fm = {};
    for (const raw of t.substring(4, close).split('\n')) {
        const line = raw.trim();
        if (!line) continue;
        if (!line.includes(':')) {
            fail(where, `frontmatter line "${line}" is not "key: value" (BreezyBot reads single-line values only)`);
            continue;
        }
        const key = line.substring(0, line.indexOf(':')).trim().toLowerCase();
        const val = line.substring(line.indexOf(':') + 1).trim();
        if (val === '>' || val === '|' || val === '>-' || val === '|-') {
            fail(where, `frontmatter "${key}" uses a multi-line block; BreezyBot would read it as "${val}"`);
        }
        fm[key] = val.replace(/^["']|["']$/g, '');
    }
    return { fm, body: t.substring(close + 4).trim() };
}

const marketplaceFile = path.join(root, '.claude-plugin', 'marketplace.json');
const marketplace = fs.existsSync(marketplaceFile) ? readJson(marketplaceFile) : (fail('.claude-plugin/marketplace.json', 'missing'), null);
let skillCount = 0;
const seenSlugs = new Map();

for (const plugin of marketplace?.plugins || []) {
    const where = `plugin ${plugin.name || '(no name)'}`;
    if (!plugin.name || !SLUG_RE.test(plugin.name)) fail(where, 'name must match ' + SLUG_RE);
    if (!plugin.description) fail(where, 'description is required');
    const dir = path.join(root, plugin.source || '');
    if (!plugin.source || !fs.existsSync(dir)) {
        fail(where, `source "${plugin.source}" does not exist`);
        continue;
    }
    const manifest = path.join(dir, '.claude-plugin', 'plugin.json');
    const pj = fs.existsSync(manifest) ? readJson(manifest) : (fail(where, '.claude-plugin/plugin.json missing'), null);
    if (pj && pj.name !== plugin.name) fail(where, `plugin.json name "${pj.name}" differs from the marketplace entry`);
    if (pj && plugin.version && pj.version !== plugin.version) {
        fail(where, `plugin.json version ${pj.version} differs from the marketplace entry ${plugin.version}`);
    }
    const skillsDir = path.join(dir, 'skills');
    if (plugin.defaults !== undefined) {
        // "defaults" lists the skills BreezyBot's "Add BreezyBot skills" turns on: each must be a skill folder of this plugin.
        if (!Array.isArray(plugin.defaults)) fail(where, 'defaults must be an array of skill folder names');
        else {
            for (const d of plugin.defaults) {
                if (typeof d !== 'string' || !fs.existsSync(path.join(skillsDir, d, 'SKILL.md'))) {
                    fail(where, `defaults names "${d}", which is not a skill folder of this plugin`);
                }
            }
            if (new Set(plugin.defaults).size !== plugin.defaults.length) fail(where, 'defaults lists a skill twice');
        }
    }
    if (!fs.existsSync(skillsDir)) continue;
    for (const slug of fs.readdirSync(skillsDir)) {
        const skillDir = path.join(skillsDir, slug);
        if (!fs.statSync(skillDir).isDirectory()) continue;
        const sw = `${plugin.name}/skills/${slug}`;
        const skillFile = path.join(skillDir, 'SKILL.md');
        if (!fs.existsSync(skillFile)) {
            fail(sw, 'SKILL.md missing');
            continue;
        }
        skillCount++;
        if (!SLUG_RE.test(slug)) fail(sw, `folder name is the slug and must match ${SLUG_RE}`);
        if (seenSlugs.has(slug)) fail(sw, `slug also used by ${seenSlugs.get(slug)}`);
        seenSlugs.set(slug, sw);
        const text = fs.readFileSync(skillFile, 'utf8');
        if (text.length > LIMITS.content) fail(sw, `SKILL.md is ${text.length} characters; the limit is ${LIMITS.content}`);
        const parsed = parseFrontmatter(text, `${sw}/SKILL.md`);
        if (parsed) {
            const { fm, body } = parsed;
            if (!fm.name) fail(sw, 'frontmatter name is required');
            if (!fm.description) fail(sw, 'frontmatter description is required');
            for (const k of ['name', 'description', 'version', 'tags']) {
                if (fm[k] && fm[k].length > LIMITS[k]) fail(sw, `${k} is longer than ${LIMITS[k]} characters`);
            }
            if (fm.version && !/^\d+\.\d+\.\d+$/.test(fm.version)) fail(sw, `version "${fm.version}" is not x.y.z`);
            if (!body) fail(sw, 'SKILL.md has no body');
        }
        const companions = [];
        for (const file of walk(skillDir)) {
            const rel = path.relative(skillDir, file).split(path.sep).join('/');
            if (rel === 'SKILL.md') continue;
            const ext = path.extname(rel).toLowerCase();
            if (rel.startsWith('scripts/') || EXECUTABLE_EXT.includes(ext)) {
                fail(sw, `${rel} would make BreezyBot treat the skill as host-only (switched off in orgs)`);
                continue;
            }
            if (COMPANION_DIRS.includes(rel.split('/')[0]) && COMPANION_EXT.includes(ext)) companions.push(rel);
            else fail(sw, `${rel} would not sync: companion files go under ${COMPANION_DIRS.join('/, ')}/ and end ${COMPANION_EXT.join(', ')}`);
        }
        if (companions.length > MAX_COMPANIONS) fail(sw, `${companions.length} companion files; BreezyBot keeps ${MAX_COMPANIONS}`);
    }
}

// Packs (packs/<name>/pack.json) are read by BreezyBot's seeding step, not by the skill sync: a pack folder must hold a
// pack.json that parses and no SKILL.md, so a sync never turns a pack's skills into rows of their own.
const packsDir = path.join(root, 'packs');
if (fs.existsSync(packsDir)) {
    for (const pack of fs.readdirSync(packsDir)) {
        const packDir = path.join(packsDir, pack);
        if (!fs.statSync(packDir).isDirectory()) continue;
        const pw = `packs/${pack}`;
        const packFile = path.join(packDir, 'pack.json');
        if (!fs.existsSync(packFile)) fail(pw, 'pack.json missing');
        else readJson(packFile);
        for (const file of walk(packDir)) {
            if (path.basename(file) === 'SKILL.md') fail(pw, `${path.relative(packDir, file)}: a pack holds its skills inside pack.json, not as SKILL.md files`);
        }
    }
}

if (skillCount > MAX_SYNC_SKILLS) fail('marketplace', `${skillCount} skills; BreezyBot syncs at most ${MAX_SYNC_SKILLS} from one repository`);

if (errors.length) {
    console.error(`check-marketplace: ${errors.length} problem(s)\n- ` + errors.join('\n- '));
    process.exit(1);
}
console.log(`check-marketplace: ok (${marketplace.plugins.length} plugin(s), ${skillCount} skill(s))`);
