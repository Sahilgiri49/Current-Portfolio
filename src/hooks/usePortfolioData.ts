import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_PORTFOLIO_BUNDLE } from '../data/seedPortfolio';
import { testFirestoreConnection } from '../lib/firebase/client';
import { fetchPublicPortfolio, invalidatePortfolioCache } from '../lib/firebase/portfolioService';
import { scheduleScrollTriggerRefresh } from '../lib/motion/gsap';
import type { PortfolioBundle } from '../types/portfolio';

interface PortfolioContextValue {
  data: PortfolioBundle;
  loading: boolean;
  refresh: (bypassCache?: boolean) => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue>({
  data: INITIAL_PORTFOLIO_BUNDLE,
  loading: false,
  refresh: async () => {},
});

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioBundle>(INITIAL_PORTFOLIO_BUNDLE);
  const [loading, setLoading] = useState<boolean>(true);

  const refresh = useCallback(async (bypassCache = false) => {
    if (bypassCache) invalidatePortfolioCache();
    setLoading(true);
    try {
      const bundle = await fetchPublicPortfolio({ bypassCache });
      setData(bundle);
      scheduleScrollTriggerRefresh(180);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    void refresh(false);

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => scheduleScrollTriggerRefresh(150));
    }
  }, [refresh]);

  return React.createElement(
    PortfolioContext.Provider,
    { value: { data, loading, refresh } },
    children
  );
}

export function usePortfolioData(): PortfolioContextValue {
  return useContext(PortfolioContext);
}
