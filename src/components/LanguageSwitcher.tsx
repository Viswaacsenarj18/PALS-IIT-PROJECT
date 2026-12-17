import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, ChevronDown, Globe2 } from "lucide-react";

const LANGUAGES = [
  { code: "en", label: "English", shortLabel: "EN" },
  { code: "ta", label: "தமிழ்", shortLabel: "TA" },
  { code: "kn", label: "ಕನ್ನಡ", shortLabel: "KN" },
  { code: "hi", label: "हिन्दी", shortLabel: "HI" },
];

const LanguageSwitcher = () => {
  const { i18n, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const currentLanguageCode = (i18n.resolvedLanguage || i18n.language).split("-")[0];
  const currentLanguage =
    LANGUAGES.find((language) => language.code === currentLanguageCode) || LANGUAGES[0];

  const selectLanguage = (languageCode: string) => {
    void i18n.changeLanguage(languageCode);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        aria-label={t("language")}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <Globe2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
        <span>{currentLanguage.shortLabel}</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 z-30 mt-2 w-48 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10"
          role="menu"
          aria-label={t("language")}
        >
          {LANGUAGES.map((language) => {
            const selected = language.code === currentLanguageCode;

            return (
              <button
                key={language.code}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => selectLanguage(language.code)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  selected
                    ? "bg-emerald-50 font-semibold text-emerald-800"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span>{language.label}</span>
                {selected && <Check className="h-4 w-4" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;
