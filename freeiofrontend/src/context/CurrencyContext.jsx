import React, { createContext, useContext, useState, useEffect } from "react";

const CurrencyContext = createContext();

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
};

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrencyState] = useState("USD");
  const [rate, setRate] = useState(83.5); // Fallback exchange rate (1 USD = 83.5 INR)

  // Initialize currency preference from local storage or navigator/document defaults
  useEffect(() => {
    const cached = localStorage.getItem("selected_currency");
    if (cached) {
      setCurrencyState(cached.toUpperCase());
    } else {
      const docCur = document.documentElement.dataset.currency;
      if (docCur) {
        setCurrencyState(docCur.toUpperCase());
      }
    }
  }, []);

  // Fetch exchange rate dynamically from open exchange rate API
  useEffect(() => {
    const fetchRate = async () => {
      try {
        const res = await fetch("https://open.er-api.com/v6/latest/USD");
        if (res.ok) {
          const data = await res.json();
          if (data?.rates?.INR) {
            setRate(Number(data.rates.INR));
            console.log(`[Currency] Loaded dynamic exchange rate: 1 USD = ${data.rates.INR} INR`);
          }
        }
      } catch (err) {
        console.warn("[Currency] Failed to fetch live exchange rate, using fallback (83.5):", err);
      }
    };
    fetchRate();
  }, []);

  const setCurrency = (cur) => {
    const upper = cur.toUpperCase();
    setCurrencyState(upper);
    localStorage.setItem("selected_currency", upper);
    document.documentElement.dataset.currency = upper;
    // Dispatch event to notify any standard event listeners
    window.dispatchEvent(new CustomEvent("currency:changed", { detail: upper }));
  };

  const convert = (amountInUSD) => {
    const num = Number(amountInUSD) || 0;
    if (currency === "INR") {
      return num * rate;
    }
    return num;
  };

  const symbol = currency === "INR" ? "₹" : "$";

  const format = (amountInUSD) => {
    const converted = convert(amountInUSD);
    return `${symbol}${converted.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        symbol,
        rate,
        convert,
        format,
        setCurrency,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export default CurrencyProvider;
