import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

export default function ThemeToggle({ isDark, onToggle }) {
  return (
    <div className="flex items-center gap-2">
      <Sun className={`h-4 w-4 ${isDark ? 'text-slate-400' : 'text-amber-500'}`} />
      <Switch
        checked={isDark}
        onCheckedChange={onToggle}
      />
      <Moon className={`h-4 w-4 ${isDark ? 'text-blue-400' : 'text-slate-400'}`} />
    </div>
  );
}