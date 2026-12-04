"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { defaultCity } from "../lib/businesses";
import { defaultLanguage, type AppLanguage } from "../lib/i18n";

interface SearchRecord {
  query: string;
  city: string;
}

interface AppStateValue {
  favorites: string[];
  preferredCity: string;
  selectedLanguage: AppLanguage;
  recentSearches: SearchRecord[];
  isFavorite: (slug: string) => boolean;
  toggleFavorite: (slug: string) => void;
  setPreferredCity: (city: string) => void;
  setSelectedLanguage: (language: AppLanguage) => void;
  saveRecentSearch: (query: string, city: string) => void;
}

const FAVORITES_KEY = "allmark:favorites";
const CITY_KEY = "allmark:city";
const LANGUAGE_KEY = "allmark:language";
const SEARCHES_KEY = "allmark:recent-searches";

const AppStateContext = createContext<AppStateValue | null>(null);

function readJson<T>(storageKey: string, fallback: T) {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() => readJson(FAVORITES_KEY, []));
  const [preferredCity, setPreferredCityState] = useState<string>(() => {
    if (typeof window === "undefined") {
      return defaultCity;
    }

    const storedCity = window.localStorage.getItem(CITY_KEY);

    if (!storedCity) {
      return defaultCity;
    }

    return storedCity;
  });
  const [recentSearches, setRecentSearches] = useState<SearchRecord[]>(() =>
    readJson(SEARCHES_KEY, []),
  );
  const [selectedLanguage, setSelectedLanguageState] = useState<AppLanguage>(() => {
    if (typeof window === "undefined") {
      return defaultLanguage;
    }

    const storedLanguage = window.localStorage.getItem(LANGUAGE_KEY);

    if (
      storedLanguage === "en" ||
      storedLanguage === "kn" ||
      storedLanguage === "hi" ||
      storedLanguage === "ta" ||
      storedLanguage === "ml" ||
      storedLanguage === "te"
    ) {
      return storedLanguage;
    }

    return defaultLanguage;
  });

  const toggleFavorite = (slug: string) => {
    setFavorites((current) => {
      const next = current.includes(slug)
        ? current.filter((value) => value !== slug)
        : [...current, slug];

      if (typeof window !== "undefined") {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      }

      return next;
    });
  };

  const setPreferredCity = (city: string) => {
    setPreferredCityState(city);

    if (typeof window !== "undefined") {
      window.localStorage.setItem(CITY_KEY, city);
    }
  };

  const setSelectedLanguage = (language: AppLanguage) => {
    setSelectedLanguageState(language);

    if (typeof window !== "undefined") {
      window.localStorage.setItem(LANGUAGE_KEY, language);
    }
  };

  const saveRecentSearch = (query: string, city: string) => {
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      return;
    }

    setRecentSearches((current) => {
      const next = [{ query: cleanQuery, city }, ...current].filter(
        (entry, index, array) =>
          array.findIndex(
            (candidate) =>
              candidate.query.toLowerCase() === entry.query.toLowerCase() &&
              candidate.city.toLowerCase() === entry.city.toLowerCase(),
          ) === index,
      );
      const limited = next.slice(0, 5);

      if (typeof window !== "undefined") {
        window.localStorage.setItem(SEARCHES_KEY, JSON.stringify(limited));
      }

      return limited;
    });
  };

  return (
    <AppStateContext.Provider
      value={{
        favorites,
        preferredCity,
        selectedLanguage,
        recentSearches,
        isFavorite: (slug) => favorites.includes(slug),
        toggleFavorite,
        setPreferredCity,
        setSelectedLanguage,
        saveRecentSearch,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);

  if (!context) {
    throw new Error("useAppState must be used within AppStateProvider");
  }

  return context;
}
