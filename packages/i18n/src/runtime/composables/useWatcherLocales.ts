import { useCookie, useI18n } from "#imports";

import { LOCALES, type LocaleCode } from "../../locales";

export const useWatcherLocales = () => {
  const { locale, setLocale } = useI18n();
  const saved_locale = useCookie("watcher_locale", { maxAge: 365 * 24 * 3600, sameSite: "lax" });

  const options = LOCALES.map(({ code, name, flag }) => ({ value: code, label: name, icon: flag }));

  const changeLocale = async (code: string) => {
    if (LOCALES.some((l) => l.code === code)) {
      await setLocale(code as LocaleCode);
      saved_locale.value = code;
    }
  };

  return { locale, options, changeLocale };
};
