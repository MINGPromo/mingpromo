"use client";

import React, { createContext, useContext } from "react";
import { defaultFooterConfig, type FooterConfig } from "@/lib/footer-config";

const FooterConfigContext = createContext<FooterConfig>(defaultFooterConfig);

export function FooterConfigProvider({
  config,
  children,
}: {
  config: FooterConfig;
  children: React.ReactNode;
}) {
  return (
    <FooterConfigContext.Provider value={config}>
      {children}
    </FooterConfigContext.Provider>
  );
}

export function useFooterConfig(): FooterConfig {
  return useContext(FooterConfigContext);
}
