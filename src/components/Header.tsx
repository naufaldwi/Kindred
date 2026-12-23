import { Globe } from 'lucide-react';
import type { AppTab } from '../types';
import { LANGUAGE_OPTIONS, type LanguageCode, type TranslationDict } from '../i18n/translations';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  userEmail: string | null;
  partnerAName: string;
  isDemo: boolean;
  lang: LanguageCode;
  t: TranslationDict;
  onChangeLang: (lang: LanguageCode) => void;
  onOpenAccount: () => void;
}

export function Header({
  activeTab,
  onSelectTab,
  userEmail,
  partnerAName,
  isDemo,
  lang,
  t,
  onChangeLang,
  onOpenAccount,
}: HeaderProps) {
  const navItems: ReadonlyArray<{ id: AppTab; label: string }> = [
    { id: 'overview', label: t.navOverview },
    { id: 'games', label: t.navGames },
    { id: 'pet', label: t.navPet },
    { id: 'planner', label: t.navPlanner },
    { id: 'memories', label: t.navMemories },
    { id: 'photobox', label: t.navPhotobox },
  ];

  const compactLangLabel: Record<LanguageCode, string> = {
    en: 'EN',
    id: 'ID',
    es: 'ES',
    ja: '日本語',
  };

  return (
    <header className="sticky top-0 z-30 bg-[#f7f7f5]/95 backdrop-blur-sm border-b border-[#e4e3dd]">
      <div className="max-w-[1160px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-4 md:gap-8">
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="font-display text-2xl font-semibold tracking-tight text-[#1c1c1a] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#be123c]"
        >
          Kindred
        </button>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-5 lg:gap-7">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#be123c] ${
                  isActive ? 'text-[#1c1c1a]' : 'text-[#5c5b57] hover:text-[#1c1c1a]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#be123c]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <label
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1c1c1a] bg-white border border-[#e4e3dd] rounded-lg hover:bg-[#f0efe9] transition-colors cursor-pointer"
            title={t.language}
          >
            <Globe className="w-3.5 h-3.5 text-[#5c5b57] shrink-0" aria-hidden="true" />
            <span className="sr-only">{t.language}</span>
            <select
              aria-label={t.language}
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
              className="bg-transparent text-xs font-medium text-[#1c1c1a] focus:outline-none cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {compactLangLabel[opt.code]}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onOpenAccount}
            className="px-3.5 md:px-4 py-2 text-xs font-medium text-white bg-[#1c1c1a] rounded-lg hover:bg-[#33332f] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#be123c]"
          >
            {userEmail ? `${partnerAName} · ${t.roomLabel}` : isDemo ? `${t.demoModeBadge} · ${t.roomLabel}` : t.signIn}
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile"
        className="md:hidden flex items-center justify-between gap-0.5 px-2.5 pb-2.5 -mt-0.5 overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`px-2 py-1.5 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive ? 'bg-[#1c1c1a] text-white' : 'text-[#5c5b57] hover:text-[#1c1c1a]'
              }`}
            >
              {item.id === 'planner' ? t.navPlannerShort : item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
