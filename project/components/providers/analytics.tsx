"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "";

export function Analytics() {
  useEffect(() => {
    const consent = localStorage.getItem("streecha-cookie-consent");
    if (consent !== "accepted") return;

    if (GA_MEASUREMENT_ID) {
      const script = document.createElement("script");
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
      script.async = true;
      document.head.appendChild(script);

      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer!.push(args);
      };
      window.gtag("js", new Date());
      window.gtag("config", GA_MEASUREMENT_ID, { anonymize_ip: true });
    }

    if (PLAUSIBLE_DOMAIN) {
      const script = document.createElement("script");
      script.defer = true;
      script.dataset.domain = PLAUSIBLE_DOMAIN;
      script.src = "https://plausible.io/js/script.js";
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    function handleConsentAccepted() {
      if (GA_MEASUREMENT_ID) {
        const script = document.createElement("script");
        script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
        script.async = true;
        document.head.appendChild(script);

        window.dataLayer = window.dataLayer || [];
        window.gtag = function gtag(...args: unknown[]) {
          window.dataLayer!.push(args);
        };
        window.gtag("js", new Date());
        window.gtag("config", GA_MEASUREMENT_ID, { anonymize_ip: true });
      }

      if (PLAUSIBLE_DOMAIN) {
        const script = document.createElement("script");
        script.defer = true;
        script.dataset.domain = PLAUSIBLE_DOMAIN;
        script.src = "https://plausible.io/js/script.js";
        document.head.appendChild(script);
      }
    }

    window.addEventListener("cookie-consent-accepted", handleConsentAccepted);
    return () => window.removeEventListener("cookie-consent-accepted", handleConsentAccepted);
  }, []);

  return null;
}
