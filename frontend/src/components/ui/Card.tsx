import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'article' | 'section' | 'li';
  padding?: 'sm' | 'md' | 'lg';
};

const paddings = { sm: 'p-4', md: 'p-6', lg: 'p-8' };

export function Card({ as: Tag = 'div', padding = 'md', className, ...props }: CardProps) {
  return (
    <Tag
      className={cn('rounded-card bg-surface shadow-card', paddings[padding], className)}
      {...props}
    />
  );
}
