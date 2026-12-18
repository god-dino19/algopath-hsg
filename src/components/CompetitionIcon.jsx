import {
  Award,
  FileText,
  GraduationCap,
  MapPin,
  School,
  Trophy,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Trophy,
  Award,
  GraduationCap,
  School,
  MapPin,
  Zap,
  FileText,
};

export default function CompetitionIcon({ name, className = 'h-4 w-4' }) {
  const Icon = ICON_MAP[name] || FileText;
  return <Icon className={className} aria-hidden="true" />;
}
