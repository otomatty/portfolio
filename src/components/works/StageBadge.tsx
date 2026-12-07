import type { Work, WorkStage } from '@/types/works';
import { getStageLabel } from '@/data/works';
import { cn } from '@/lib/utils';

interface StageBadgeProps {
  work: Pick<Work, 'stage' | 'category'>;
  className?: string;
}

/** 状態ごとの印。塗り・輪・破線の輪で、本番に近いほど濃く見せる */
const MARK_CLASSES: Record<WorkStage, string> = {
  production: 'bg-gold',
  public: 'bg-gold/60',
  trial: 'border border-gold',
  development: 'border border-gold',
  poc: 'size-2 border border-dashed border-gold',
  delivered: 'bg-muted-foreground/50',
  reference: 'border border-dashed border-muted-foreground/60',
  ended: 'bg-muted-foreground/50',
};

/**
 * 実績の開発状態を示す小さなラベル。状態を持たないので Astro からも静的に描ける
 */
export const StageBadge = ({ work, className }: StageBadgeProps) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full border border-foreground/25 px-2.5 py-0.5 text-[11px] tracking-[0.08em] text-muted-foreground whitespace-nowrap',
      (work.stage === 'production' || work.stage === 'public') && 'text-foreground',
      className,
    )}
  >
    <i aria-hidden="true" className={cn('inline-block size-[7px] flex-none rounded-full', MARK_CLASSES[work.stage])} />
    {getStageLabel(work)}
  </span>
);
