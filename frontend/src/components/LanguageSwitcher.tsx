"use client";

import { useLanguageStore, LANGUAGES, type LangCode } from '@/store/useLanguageStore';
import { GlassButton, GlassCard } from '@/components/liquid-glass';

function applyLang(code: string) {
  const domain = window.location.hostname;
  document.cookie = `googtrans=/en/${code}; path=/; domain=${domain}`;
  document.cookie = `googtrans=/en/${code}; path=/`;
  window.location.reload();
}

export default function LanguageSwitcher({ compact }: { compact?: boolean }) {
  const { lang, setLang } = useLanguageStore();

  if (compact) {
    return (
      <select
        value={lang}
        onChange={(e) => { setLang(e.target.value as LangCode); applyLang(e.target.value); }}
        className="text-xs font-medium bg-[#FFFDF9]/80 dark:bg-neutral-900/80 border border-[#E5DFD3] dark:border-white/[0.12] text-foreground px-3 py-1.5 rounded-full cursor-pointer focus:outline-none"
        title="Select Language"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>{l.native}</option>
        ))}
      </select>
    );
  }

  return (
    <GlassCard className="p-6 mb-6">
      <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-4">
        Select Language
      </h3>
      <div className="flex flex-wrap gap-2.5">
        {LANGUAGES.map((l) => {
          const active = lang === l.code;
          return (
            <GlassButton
              key={l.code}
              size="sm"
              material={active ? 'tinted' : 'clear'}
              className={active ? 'bg-[#2F5D50] text-white' : ''}
              onClick={() => { setLang(l.code); applyLang(l.code); }}
            >
              {l.native}
            </GlassButton>
          );
        })}
      </div>
    </GlassCard>
  );
}
