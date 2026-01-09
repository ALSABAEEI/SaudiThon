'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LanguageSwitcherProps {
  currentLocale: string;
}

export function LanguageSwitcher({ currentLocale }: LanguageSwitcherProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const toggleLanguage = () => {
    const newLocale = currentLocale === 'en' ? 'ar' : 'en';
    
    startTransition(() => {
      document.cookie = `locale=${newLocale};path=/;max-age=31536000`;
      router.refresh();
    });
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      disabled={isPending}
      className="gap-2 font-medium rounded-full hover:bg-muted"
    >
      <Globe className="h-4 w-4" />
      <span className="text-sm">{currentLocale === 'en' ? 'العربية' : 'English'}</span>
    </Button>
  );
}
