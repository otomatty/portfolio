// リポジトリ台帳（src/data/repo-ledger.ts）の検査と、GitHub との突き合わせ。
// 使い方: bun run ledger:check
// - 構造の不整合（repo の重複、works にない slug）があれば終了コード 1
// - GitHub との突き合わせは gh が使えるときだけ行う（失敗しても終了コードは変えない）
import { repoLedger, hiddenPrivateRepos } from '../src/data/repo-ledger';
import { works } from '../src/data/works';

// @types/bun は入れない（依存を足さない）ので、使う部分だけ型を宣言する
declare const Bun: {
  spawnSync(
    cmd: string[],
    options?: { stdout?: 'pipe'; stderr?: 'pipe' }
  ): { exitCode: number; stdout: { toString(): string } };
};

const OWNERS = ['otomatty', 'a-cial-dev'];
const HIDDEN_OWNER = 'otomatty';

const errors: string[] = [];
const slugs = new Set(works.map((w) => w.slug));

// 1. 構造の検査
const seen = new Set<string>();
for (const entry of repoLedger) {
  if (seen.has(entry.repo)) errors.push(`repo が重複しています: ${entry.repo}`);
  seen.add(entry.repo);
  if ('works' in entry) {
    for (const slug of entry.works) {
      if (!slugs.has(slug)) errors.push(`${entry.repo}: works にない slug です: ${slug}`);
    }
  }
}
for (const hidden of hiddenPrivateRepos) {
  for (const slug of hidden.works ?? []) {
    if (!slugs.has(slug)) errors.push(`hiddenPrivateRepos(${hidden.alias}): works にない slug です: ${slug}`);
  }
}

// 2. 情報
const mapped = repoLedger.filter((e) => 'works' in e).length;
const excluded = repoLedger.filter((e) => 'excluded' in e);
const pending = repoLedger.filter((e) => 'pending' in e).length;
const reasonCounts = new Map<string, number>();
for (const e of excluded) {
  if ('excluded' in e) reasonCounts.set(e.excluded, (reasonCounts.get(e.excluded) ?? 0) + 1);
}
console.log('# 台帳の件数');
console.log(`- 台帳: ${repoLedger.length} 件`);
console.log(`- 実績に対応: ${mapped} 件`);
console.log(
  `- 除外: ${excluded.length} 件（${[...reasonCounts].map(([reason, n]) => `${reason} ${n}`).join('、')}）`
);
console.log(`- 判断待ち: ${pending} 件`);
console.log(`- 名前を書かない非公開: ${hiddenPrivateRepos.length} 件`);

const referenced = new Set<string>();
for (const e of repoLedger) if ('works' in e) e.works.forEach((s) => referenced.add(s));
for (const h of hiddenPrivateRepos) (h.works ?? []).forEach((s) => referenced.add(s));
const orphans = works.filter((w) => w.status === 'published' && !referenced.has(w.slug)).map((w) => w.slug);
console.log('\n# リポジトリのない実績（客先案件などで正常）');
console.log(orphans.length ? orphans.map((s) => `- ${s}`).join('\n') : '- なし');

// 3. GitHub との突き合わせ
type GhRepo = { nameWithOwner: string; isPrivate: boolean };
const remote: GhRepo[] = [];
let skipped = false;
console.log('\n# GitHub との突き合わせ');
for (const owner of OWNERS) {
  try {
    const proc = Bun.spawnSync(
      ['gh', 'repo', 'list', owner, '--limit', '500', '--json', 'nameWithOwner,isPrivate'],
      { stdout: 'pipe', stderr: 'pipe' }
    );
    if (proc.exitCode !== 0) {
      skipped = true;
      break;
    }
    remote.push(...(JSON.parse(proc.stdout.toString()) as GhRepo[]));
  } catch {
    skipped = true;
    break;
  }
}

if (skipped) {
  console.log('GitHub の一覧を取れなかったので、突き合わせを飛ばします');
} else {
  const ledgerNames = new Set(repoLedger.map((e) => e.repo));
  const missing = remote.filter((r) => !ledgerNames.has(r.nameWithOwner));
  const hiddenCandidates = missing.filter(
    (r) => r.isPrivate && r.nameWithOwner.startsWith(`${HIDDEN_OWNER}/`)
  );
  const unclassified = missing.filter((r) => !hiddenCandidates.includes(r));

  console.log('## 未分類（次の調査の対象）');
  console.log(unclassified.length ? unclassified.map((r) => `- ${r.nameWithOwner}`).join('\n') : '- なし');

  console.log('## 名前を書かない非公開');
  if (hiddenCandidates.length === hiddenPrivateRepos.length) {
    console.log(`- 名前を書かない非公開 ${hiddenPrivateRepos.length} 件と一致`);
  } else {
    console.log(
      `- 非公開で台帳にない物が ${hiddenCandidates.length} 件（名前を書かない分は ${hiddenPrivateRepos.length} 件）。増えた物を確かめてください`
    );
  }

  const remoteNames = new Set(remote.map((r) => r.nameWithOwner));
  const gone = repoLedger.filter((e) => !remoteNames.has(e.repo));
  console.log('## 台帳にあるが GitHub にない（削除・改名）');
  console.log(gone.length ? gone.map((e) => `- ${e.repo}`).join('\n') : '- なし');
}

if (errors.length) {
  console.log('\n# 構造の不整合');
  for (const msg of errors) console.log(`- ${msg}`);
  process.exit(1);
}
