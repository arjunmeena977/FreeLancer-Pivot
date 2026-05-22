import Header1 from "@/components/header/Header1";
import LanguageSelector from "@/components/header/LanguageSelector";

import "./globals.css";
import "./styles/freelancepivot-colors.css";
import Footer from "@/components/footer/Footer";
import { useEffect } from "react";
import BottomToTop from "@/components/button/BottomToTop";
import SearchModal1 from "@/components/modal/SearchModal1";
import { useLocation } from "react-router-dom";
import ChatBot from "@/components/chatbot/ChatBot";

import Header2 from "@/components/header/Header2";
import Header3 from "@/components/header/Header3";
import {
  header1,
  header10,
  header11,
  header2,
  header3,
  header4,
  header5,
  header6,
  header7,
  header8,
  header9,
  sidebarEnable,
} from "@/data/header";
import Header4 from "@/components/header/Header4";
import Header5 from "@/components/header/Header5";
import Footer2 from "@/components/footer/Footer2";
import Header6 from "@/components/header/Header6";
import Footer3 from "@/components/footer/Footer3";
import Header7 from "@/components/header/Header7";
import Header8 from "@/components/header/Header8";
import Header9 from "@/components/header/Header9";
import Footer4 from "@/components/footer/Footer4";
import Header10 from "@/components/header/Header10";
import Footer5 from "@/components/footer/Footer5";
import Header11 from "@/components/header/Header11";
import ForgotPassword from "@/components/dashboard/section/ForgotPassword";
import toggleStore from "@/store/toggleStore";
import { footer } from "@/data/footer";
import "react-tooltip/dist/react-tooltip.css";
import NavSidebar from "@/components/sidebar/NavSidebar";
import Footer12 from "@/components/footer/Footer12";
import Footer14 from "@/components/footer/Footer14";
import Footer15 from "@/components/footer/Footer15";
import Footer18 from "@/components/footer/Footer18";
import Footer20 from "@/components/footer/Footer20";
import WOW from "wow.js";
import { CURRENCIES, LANGUAGES } from "@/data/preferences";

import Routes from "./Routes";
import ScrollTopBehaviour from "./components/common/ScrollTopBehaviour";
if (typeof window !== "undefined") {
  import("bootstrap");
}

const COUNTRY_CURRENCY_MAP = {
  AE: "AED",
  AU: "AUD",
  BH: "BHD",
  BR: "BRL",
  CA: "CAD",
  CH: "CHF",
  CN: "CNY",
  DE: "EUR",
  ES: "EUR",
  FR: "EUR",
  GB: "GBP",
  IN: "INR",
  IT: "EUR",
  JP: "JPY",
  KR: "KRW",
  KW: "KWD",
  MX: "MXN",
  NG: "NGN",
  NL: "EUR",
  OM: "OMR",
  QA: "QAR",
  RU: "RUB",
  SA: "SAR",
  SE: "SEK",
  SG: "SGD",
  TH: "THB",
  TR: "TRY",
  US: "USD",
  VN: "VND",
  ZA: "ZAR",
};

const COUNTRY_LANGUAGE_MAP = {
  AE: "ar",
  BH: "ar",
  DZ: "ar",
  EG: "ar",
  IQ: "ar",
  JO: "ar",
  KW: "ar",
  LB: "ar",
  LY: "ar",
  MA: "ar",
  OM: "ar",
  QA: "ar",
  SA: "ar",
  SD: "ar",
  SY: "ar",
  TN: "ar",
  YE: "ar",
  AU: "en",
  CA: "en",
  GB: "en",
  US: "en",
  IE: "en",
  NZ: "en",
  IN: "en",
  ES: "es",
  MX: "es",
  AR: "es",
  CO: "es",
  CL: "es",
  PE: "es",
  FR: "fr",
  BE: "fr",
  DE: "de",
  AT: "de",
  CH: "de",
  IT: "it",
  BR: "pt",
  PT: "pt",
  RU: "ru",
  PL: "pl",
  TR: "tr",
  CN: "zh",
  TW: "zh",
  HK: "zh",
  JP: "ja",
  KR: "ko",
  TH: "th",
  VN: "vi",
  ID: "id",
  MY: "ms",
};

const getCurrencyName = (code, fallbackName) => {
  if (!code) return fallbackName || "";
  const match = CURRENCIES.find((cur) => cur.code === code);
  return match?.name || fallbackName || "";
};

const normalizeLanguageCode = (raw) => {
  if (!raw) return null;
  const cleaned = String(raw).toLowerCase().trim();
  const first = cleaned.split(",")[0].split(";")[0];
  const primary = first.split("-")[0];
  if (LANGUAGES.find((lang) => lang.code === first)) return first;
  if (LANGUAGES.find((lang) => lang.code === primary)) return primary;
  return null;
};

const getLanguageLabel = (code, fallbackLabel) => {
  if (!code) return fallbackLabel || "";
  const match = LANGUAGES.find((lang) => lang.code === code);
  return match ? `${match.native} — ${match.english}` : fallbackLabel || code;
};

const applyLanguageSelection = (code, label, source = "geo") => {
  if (!code || typeof window === "undefined") return;
  const normalized = normalizeLanguageCode(code);
  if (!normalized) return;
  const resolvedLabel = getLanguageLabel(normalized, label);

  localStorage.setItem("selected_language", normalized);
  localStorage.setItem("selected_language_label", resolvedLabel);
  localStorage.setItem("selected_language_source", source);
  document.documentElement.lang = normalized;
};

const applyCurrencySelection = (code, name, source = "geo") => {
  if (!code || typeof window === "undefined") return;
  const normalized = code.toUpperCase();
  const labelName = getCurrencyName(normalized, name);
  const payloadLabel = labelName ? `${normalized} — ${labelName}` : normalized;

  localStorage.setItem("selected_currency", normalized);
  localStorage.setItem("selected_currency_label", payloadLabel);
  localStorage.setItem("selected_currency_source", source);
  document.documentElement.dataset.currency = normalized;
};

function App() {
  const isListingActive = toggleStore((state) => state.isListingActive);

  const { pathname } = useLocation();

  useEffect(() => {
    new WOW({
      live: false,
    }).init();
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const preferredLanguage =
      user?.preferred_language ||
      JSON.parse(localStorage.getItem("preferred_language") || "null");
    const preferredCurrency =
      user?.preferred_currency ||
      JSON.parse(localStorage.getItem("preferred_currency") || "null");

    if (preferredLanguage?.code) {
      applyLanguageSelection(preferredLanguage.code, preferredLanguage.english, "preferred");
    }

    if (preferredCurrency?.code) {
      applyCurrencySelection(preferredCurrency.code, preferredCurrency.name, "preferred");
    }

    const cachedLanguage = localStorage.getItem("selected_language");
    const cachedCurrency = localStorage.getItem("selected_currency");

    if (!preferredLanguage?.code && cachedLanguage) {
      applyLanguageSelection(cachedLanguage, null, "cached");
    }

    if (!preferredCurrency?.code && cachedCurrency) {
      applyCurrencySelection(cachedCurrency, null, "cached");
    }

    const hasLanguage = !!(preferredLanguage?.code || cachedLanguage);
    const hasCurrency = !!(preferredCurrency?.code || cachedCurrency);
    if (hasLanguage && hasCurrency) return;

    const applyNavigatorDefaults = () => {
      const browserLanguage = navigator?.language || null;
      const normalizedLanguage = normalizeLanguageCode(browserLanguage);

      if (!hasLanguage && normalizedLanguage) {
        applyLanguageSelection(normalizedLanguage, null, "navigator");
      }

      if (!hasCurrency) {
        const localeRegion = String(browserLanguage || "")
          .split(",")[0]
          .split(";")[0]
          .split("-")[1]
          ?.toUpperCase();

        const mappedCurrency = localeRegion ? COUNTRY_CURRENCY_MAP[localeRegion] : null;
        if (mappedCurrency) {
          applyCurrencySelection(mappedCurrency, null, "navigator");
        }
      }
    };

    const host = window.location.hostname;
    const isStrictCspHost = host === "freelancepivot.com" || host === "www.freelancepivot.com";

    if (isStrictCspHost) {
      applyNavigatorDefaults();
      return;
    }

    const fetchWithTimeout = async (url, timeoutMs = 2500) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) return null;
        return await response.json();
      } catch (error) {
        return null;
      } finally {
        clearTimeout(timeoutId);
      }
    };

    const resolveGeoPreferences = async () => {
      const primary = await fetchWithTimeout("https://ipapi.co/json/");
      const secondary = !primary ? await fetchWithTimeout("https://ipwho.is/") : null;
      const data = primary || secondary;
      if (!data) return;

      const countryCode =
        data.country ||
        data.country_code ||
        data.country_code2 ||
        data?.country?.code ||
        null;

      if (!hasLanguage) {
        const languageFromApi =
          data.languages ||
          data.language ||
          data?.language?.code ||
          null;
        const mappedLanguage =
          normalizeLanguageCode(languageFromApi) ||
          (countryCode ? COUNTRY_LANGUAGE_MAP[String(countryCode).toUpperCase()] : null);
        if (mappedLanguage) {
          applyLanguageSelection(mappedLanguage, null, "geo");
        } else if (navigator?.language) {
          applyLanguageSelection(navigator.language, null, "navigator");
        }
      }

      if (!hasCurrency) {
        const currencyCode =
          data.currency ||
          data.currency_code ||
          data?.currency?.code ||
          null;
        const currencyName =
          data.currency_name ||
          data?.currency?.name ||
          null;
        const mappedCurrency =
          currencyCode ||
          (countryCode ? COUNTRY_CURRENCY_MAP[String(countryCode).toUpperCase()] : null);

        if (mappedCurrency) {
          applyCurrencySelection(mappedCurrency, currencyName, "geo");
        }
      }
    };

    resolveGeoPreferences();
  }, []);

  return (
    <div
      className={` ${
        pathname === "/register" || pathname === "/login"
          ? "bgc-thm4 mm-wrapper mm-wrapper--position-left-front"
          : sidebarEnable.includes(pathname)
          ? isListingActive
            ? "menu-hidden-sidebar-content"
            : ""
          : ""
      }`}
    >
      <LanguageSelector />
      {!footer.some((p) => pathname === p || pathname.startsWith(`${p}/`)) ? (
        <div className="wrapper ovh mm-page mm-slideout">
          {header1.find(
            (elm) => elm?.split("/")[1] == pathname?.split("/")[1]
          ) && <Header1 />}
          {header2.find(
            (elm) => elm?.split("/")[1] == pathname?.split("/")[1]
          ) && <Header2 />}
          {header3.find(
            (elm) => elm?.split("/")[1] == pathname?.split("/")[1]
          ) && <Header3 />}
          {header4.find(
            (elm) => elm?.split("/")[1] == pathname?.split("/")[1]
          ) && <Header4 />}
          {header5.find(
            (elm) => elm?.split("/")[1] == pathname?.split("/")[1]
          ) && <Header5 />}
          {header6.find(
            (elm) => elm?.split("/")[1] == pathname?.split("/")[1]
          ) && <Header6 />}
          {header7.find(
            (elm) => elm?.split("/")[1] == pathname?.split("/")[1]
          ) && <Header7 />}
          {header8.find(
            (elm) => elm?.split("/")[1] == pathname?.split("/")[1]
          ) && <Header8 />}
          {header9.find(
            (elm) => elm?.split("/")[1] == pathname?.split("/")[1]
          ) && <Header9 />}
          {header10.find(
            (elm) => elm?.split("/")[1] == pathname?.split("/")[1]
          ) && <Header10 />}
          {header11.find(
            (elm) => elm?.split("/")[1] == pathname?.split("/")[1]
          ) && <Header11 />}

          <SearchModal1 />

          <div className="body_content">
            {/* {children} */}
            <Routes />
            {/* footer */}
            {pathname === "/home-4" ||
            pathname === "/home-7" ||
            pathname === "/home-13" ? (
              <Footer2 />
            ) : pathname === "/home-5" ? (
              <Footer3 />
            ) : pathname === "/home-8" ? (
              <Footer4 />
            ) : pathname === "/home-9" ? (
              <Footer5 />
            ) : pathname === "/home-12" ? (
              <Footer12 />
            ) : pathname === "/home-14" ? (
              <Footer14 />
            ) : pathname === "/home-15" ? (
              <Footer15 />
            ) : pathname === "/home-18" ? (
              <Footer18 />
            ) : pathname === "/home-20" ? (
              <Footer20 />
            ) : (
              pathname !== "/service-7" &&
              pathname !== "/invoices" && <Footer />
            )}

            {/* bottom to top */}
            <BottomToTop />
          </div>
        </div>
      ) : (
        <div className="wrapper mm-page mm-slideout">
          <Routes />
          {/* {children} */}
          {/* bottom to top */}
          <BottomToTop />
        </div>
      )}

      {/* AI Chatbot */}
      <ChatBot />

      {/* sidebar mobile navigation */}
      <NavSidebar />
      <ScrollTopBehaviour />
    </div>
  );
}

export default App;
