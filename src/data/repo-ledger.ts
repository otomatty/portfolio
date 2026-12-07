/**
 * リポジトリ台帳
 *
 * GitHub のリポジトリを 1 つずつ、次のどれかに振り分ける。サイトの表示には使わない。
 * - works: 実績（works.ts の slug）の元になっている
 * - excluded: サイトに載せない。理由と決めた日を残す
 * - pending: 載せるかどうかを決めていない
 *
 * 調査のときは `bun run ledger:check` で、ここにないリポジトリ（＝次に読む物）を出す。
 * このリポジトリは公開なので、顧客名を含む非公開リポジトリは名前を書かず、hiddenPrivateRepos に業種で残す。
 */

/** 除外の理由 */
export type ExclusionReason = 'confidential' | 'not-mine' | 'superseded' | 'experiment' | 'private-use' | 'broken' | 'rights';

export const EXCLUSION_REASON_LABELS: Record<ExclusionReason, { label: string; description: string }> = {
  confidential: { label: '社外秘', description: '社外秘・機微な情報を扱う' },
  'not-mine': { label: '自作でない', description: '自分の作ではない、または関与が小さい' },
  superseded: { label: '後継あり', description: '後継に置き換えた' },
  experiment: { label: '習作・実験', description: '習作・実験で、実績としては見せない' },
  'private-use': { label: '自分用', description: '自分用の道具・資料' },
  broken: { label: '動かない', description: '目的どおりに動かない' },
  rights: { label: '権利', description: '他社の名称・規約・素材との関係で、載せ方を決められない' },
};

export type RepoLedgerEntry =
  | { repo: string; works: string[]; note?: string }
  | { repo: string; excluded: ExclusionReason; note: string; decidedAt: string }
  | { repo: string; pending: string; decidedAt: string };

export const repoLedger: RepoLedgerEntry[] = [
  // otomatty（公開）
  { repo: 'otomatty/andon-for-aidlc', works: ['andon-for-aidlc'] },
  { repo: 'otomatty/book-scanner', pending: '掲載の候補。実機の計測はあるが、1 冊を通す作業は終わっていない', decidedAt: '2026-12-07' },
  { repo: 'otomatty/cbcc-tool', excluded: 'broken', note: '非互換を 1 件も検出できない', decidedAt: '2026-11-03' },
  { repo: 'otomatty/cf-minecraft', pending: '掲載の候補。名前・公開先・画面の題名に他社の商標が入っているので、載せるなら名前と説明を先に決める', decidedAt: '2026-12-07' },
  { repo: 'otomatty/dev-puzzle', works: ['dev-puzzle'] },
  { repo: 'otomatty/facette', works: ['facette'] },
  { repo: 'otomatty/hexa-chronicle', excluded: 'experiment', note: '約 8 時間の試作。設計書がない', decidedAt: '2026-12-07' },
  { repo: 'otomatty/kabu-daytrade-bot', excluded: 'experiment', note: '実際の取引環境では未検証。投資の成果は実績として見せない', decidedAt: '2026-12-07' },
  { repo: 'otomatty/kaiwa', works: ['kaiwa'] },
  { repo: 'otomatty/m3-baseui', works: ['m3-baseui'] },
  { repo: 'otomatty/minamo-hr', works: ['minamo-hr'] },
  { repo: 'otomatty/ofunato-mokumoku', works: ['ofunato-mokumoku'] },
  { repo: 'otomatty/pinto', excluded: 'experiment', note: '1 コミット。実機で動かした記述がない', decidedAt: '2026-12-07' },
  { repo: 'otomatty/portfolio', works: ['portfolio'] },
  { repo: 'otomatty/sen', works: ['sen'] },
  { repo: 'otomatty/snapask', excluded: 'experiment', note: 'Android のビルドと AI との通信が未確認', decidedAt: '2026-12-07' },
  { repo: 'otomatty/splash-isle', pending: '掲載の候補。公開先が決まっていない', decidedAt: '2026-12-07' },
  { repo: 'otomatty/stella', works: ['stella'] },
  { repo: 'otomatty/tsuzuri', pending: '掲載の候補。Zedi との違いの説明が要る', decidedAt: '2026-12-07' },
  { repo: 'otomatty/typeflow', works: ['typeflow'] },
  { repo: 'otomatty/uchikomi', excluded: 'rights', note: '対象のサイトが外部ツールの使用を禁じており、運営者の許諾が未確認', decidedAt: '2026-12-07' },
  { repo: 'otomatty/vouch-workflows', works: ['vouch-workflows'] },
  { repo: 'otomatty/wholesale-distribution', pending: '掲載の候補。受託か個人の習作か、顧客の了解が要るかを確かめる', decidedAt: '2026-12-07' },
  { repo: 'otomatty/zedi', works: ['zedi'] },
  { repo: 'otomatty/zukai', works: ['zukai'] },

  // otomatty（非公開）
  { repo: 'otomatty/a-cial', excluded: 'private-use', note: 'スキルシートと職務経歴書の置き場', decidedAt: '2026-12-07' },
  { repo: 'otomatty/daytrade-bot', excluded: 'experiment', note: '検証と仮想売買まで。投資の成果は実績として見せない', decidedAt: '2026-12-07' },
  { repo: 'otomatty/distribution-system-v2', works: ['fresh-inventory'], note: '作者はほぼ他の人。本人の担当は発注フォームの改修' },
  { repo: 'otomatty/kaki-map-hero', excluded: 'not-mine', note: '生成ツールが作った物で、本人のコミットがない', decidedAt: '2026-12-07' },
  { repo: 'otomatty/kouden', works: ['kouden'] },
  { repo: 'otomatty/mock-interview', excluded: 'experiment', note: '配備した直後で、人による確認が終わっていない', decidedAt: '2026-12-07' },
  { repo: 'otomatty/skills', pending: '掲載の候補。AI 駆動開発の基盤ツール（実装の委任）', decidedAt: '2026-12-07' },
  { repo: 'otomatty/work_management', works: ['cram-school-system'] },

  // a-cial-dev（勤務先・非公開）
  { repo: 'a-cial-dev/agora', works: ['agora'] },
  { repo: 'a-cial-dev/development-lab', works: ['development-lab'] },
  { repo: 'a-cial-dev/falcon-auto-review', works: ['falcon-auto-review'] },
  { repo: 'a-cial-dev/jinjer-otp-autofill', pending: '掲載の候補。ストアの審査待ち', decidedAt: '2026-12-07' },
  { repo: 'a-cial-dev/jinjer-otp-autofill-privacy', pending: '上の拡張のプライバシーポリシー。拡張と同じ扱いにする', decidedAt: '2026-12-07' },
  { repo: 'a-cial-dev/meishi-reader', pending: '掲載の候補。社内共通の名刺の読み取り基盤', decidedAt: '2026-12-07' },
  { repo: 'a-cial-dev/ses-community', excluded: 'experiment', note: '1 日で止めたひな形', decidedAt: '2026-12-07' },
  { repo: 'a-cial-dev/stella-devlab', excluded: 'experiment', note: '中身のないテンプレート。アーカイブ済み', decidedAt: '2026-12-07' },
  { repo: 'a-cial-dev/tb-base', works: ['tb-force'], note: 'TB Force から社員向けの機能を分ける途中。単独では載せない' },
  { repo: 'a-cial-dev/tb-board', excluded: 'confidential', note: '社内限定（README に外部公開不可と明記）。引き継いだ物', decidedAt: '2026-12-07' },
  { repo: 'a-cial-dev/tb-force', works: ['tb-force'] },
  { repo: 'a-cial-dev/tb-palette', works: ['tb-palette'] },
  { repo: 'a-cial-dev/tb-plan-review', excluded: 'confidential', note: '社内の資料を扱う', decidedAt: '2026-12-07' },
];

/**
 * 名前を書かない非公開リポジトリ（otomatty。受託の顧客名を含む）。
 * ledger:check は、otomatty の非公開のうち台帳にない物が、この件数と同じかを確かめる。
 */
export const hiddenPrivateRepos: Array<{ alias: string; works?: string[]; pending?: string }> = [
  { alias: '印刷会社の HP・業務システム', works: ['printing-erp'] },
  { alias: '建設資材商社の HP', works: ['materials-hp-prototype'] },
  { alias: '学習塾のサイト', works: ['website-production'] },
  { alias: '学習塾のサイト（CMS 連携の版）', works: ['cram-school-system'] },
  { alias: 'ギフトショップの HP・EC・在庫管理の試作', pending: 'どの実績にも当たらない。載せるなら受託の新しい項目になる' },
];
