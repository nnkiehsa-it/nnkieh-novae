import { useCallback } from "react";
import { create } from "zustand";
import zhTW from "@/i18n/messages/zh-TW";
import { readLocalStorage, writeLocalStorage } from "@/lib/browser-storage";

export type AppLocale = "zh-TW" | "en";
type TranslationParams = Record<string, string | number>;

type Catalog = Readonly<Record<string, string>>;

const LOCALE_STORAGE_KEY = "novae:locale";
const supportedLocales = new Set<AppLocale>(["zh-TW", "en"]);

/**
 * Traditional Chinese ships with the app and is what a failed download falls
 * back to; English is fetched only by those who read it.
 */
const useLocaleStore = create<{ locale: AppLocale; messages: Catalog }>(() => ({
  locale: "zh-TW",
  messages: zhTW,
}));
let initialized: Promise<void> | null = null;
/** The locale last asked for, so a slower download never overrides a later choice. */
let requested: AppLocale = "zh-TW";

async function loadCatalog(locale: AppLocale): Promise<Catalog> {
  return locale === "en" ? (await import("@/i18n/messages/en")).default : zhTW;
}

function normalizeLocale(value: string | null | undefined): AppLocale | null {
  if (!value) return null;
  if (supportedLocales.has(value as AppLocale)) return value as AppLocale;
  return value.toLowerCase().startsWith("en") ? "en" : "zh-TW";
}

function detectSystemLocale(): AppLocale {
  if (typeof navigator === "undefined") return "zh-TW";
  const languages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  return normalizeLocale(languages[0]) ?? "zh-TW";
}

async function applyLocale(locale: AppLocale) {
  requested = locale;
  try {
    const messages = await loadCatalog(locale);
    if (requested !== locale) return;
    useLocaleStore.setState({ locale, messages });
    if (typeof document !== "undefined") document.documentElement.lang = locale;
  } catch (error) {
    console.warn(`The ${locale} messages could not be loaded.`, error);
  }
}

function interpolate(message: string, params: TranslationParams) {
  return message.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(params, key)
      ? String(params[key])
      : match,
  );
}

function translate(source: string, params: TranslationParams, messages: Catalog) {
  return interpolate(
    Object.hasOwn(messages, source) ? messages[source] : source,
    params,
  );
}

/** Settles once the reader's language is in place, so no screen is drawn in the wrong one. */
export function initializeI18n() {
  initialized ??= applyLocale(
    normalizeLocale(readLocalStorage(LOCALE_STORAGE_KEY)) ?? detectSystemLocale(),
  );
  return initialized;
}

export async function setLocale(locale: AppLocale) {
  writeLocalStorage(LOCALE_STORAGE_KEY, locale);
  await applyLocale(locale);
}

export function hasStoredLocale() {
  return (
    typeof window !== "undefined" &&
    readLocalStorage(LOCALE_STORAGE_KEY) !== null
  );
}

export function t(source: string, params: TranslationParams = {}) {
  return translate(source, params, useLocaleStore.getState().messages);
}

export function getLocale() {
  return useLocaleStore.getState().locale;
}

export function useI18n() {
  const { locale, messages } = useLocaleStore();
  const translateForLocale = useCallback(
    (source: string, params: TranslationParams = {}) =>
      translate(source, params, messages),
    [messages],
  );

  return { locale, setLocale, t: translateForLocale };
}
