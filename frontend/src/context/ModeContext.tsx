import {
  createContext,
  useContext,
  useState
} from 'react';

import type { ReactNode } from 'react';

interface ModeContextType {
  demo: boolean;
  setDemo: (value: boolean) => void;
  refreshKey: number;
  refreshData: () => void;
}

const ModeContext =
  createContext<ModeContextType | undefined>(
    undefined
  );

export function ModeProvider({
  children
}: {
  children: ReactNode;
}) {
  const [demo, setDemo] = useState(() => {
    return localStorage.getItem('app-mode') !== 'live';
  });

  const [refreshKey, setRefreshKey] = useState(0);

  function changeMode(value: boolean) {
    setDemo(value);

    localStorage.setItem(
      'app-mode',
      value ? 'demo' : 'live'
    );
  }

  function refreshData() {
    setRefreshKey(previous => previous + 1);
  }

  return (
    <ModeContext.Provider
      value={{
        demo,
        setDemo: changeMode,
        refreshKey,
        refreshData
      }}
    >
      {children}
    </ModeContext.Provider>
  );
}

export function useMode() {
  const context = useContext(ModeContext);

  if (!context) {
    throw new Error(
      'useMode must be used inside ModeProvider'
    );
  }

  return context;
}