import { BookOpen, RotateCcw, Scale, Shield } from 'lucide-react';
import { RungId } from '@/src/lib/delegation';

interface RungIconProps {
  rungId: RungId;
  className?: string;
  strokeWidth?: number;
}

export function RungIcon({ rungId, className = 'w-4 h-4', strokeWidth = 2 }: RungIconProps) {
  switch (rungId) {
    case RungId.Assist:
      return <BookOpen className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case RungId.Recommend:
      return <Scale className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case RungId.Execute:
      return <RotateCcw className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case RungId.NeverDelegate:
      return <Shield className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
}
