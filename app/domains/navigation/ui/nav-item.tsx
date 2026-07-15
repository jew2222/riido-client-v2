import type { ReactNode } from 'react';

import { cn } from '~/shared/lib';

// Context 공용 표현 컴포넌트: fetch/mutation 없음. 활성 여부는 상위가 판단해 내려준다.
// 1.0 `.sub-menu-item` 시각을 그대로 옮긴다. 색은 1.0 토큰 값을 직접 적는다
// (menubar-focused/hover, grayscale) — v2 디자인 토큰 확정 시 교체 지점.
// 최종 라우팅은 네이티브 <a> -> TanStack Router Link 교체 지점.
export interface NavItemProps {
  href: string;
  label: string;
  active?: boolean;
  icon?: ReactNode;
  badge?: number;
  variant?: 'section' | 'child';
}

export function NavItem({
  href,
  label,
  active = false,
  icon,
  badge,
  variant = 'section',
}: NavItemProps) {
  return (
    <a
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex w-full items-center gap-1.5 rounded-sm py-1 text-sm text-[#0f172a]',
        variant === 'section' ? 'pr-3 pl-6' : 'pr-3 pl-2',
        active ? 'bg-[#e5e3fe]' : 'hover:bg-[#f3f2ff]',
      )}
      href={href}
    >
      {icon ? (
        <span className="flex size-3.5 shrink-0 items-center justify-center text-[#64748b]">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {typeof badge === 'number' && badge > 0 ? (
        <span className="ml-auto flex items-center justify-center rounded-full bg-[#e2e8f0] px-1 py-0.5 text-[10px] leading-none text-[#475569]">
          {badge}
        </span>
      ) : null}
    </a>
  );
}
