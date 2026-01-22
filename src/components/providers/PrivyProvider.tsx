'use client';

import { PrivyProvider as PrivyAuthProvider } from '@privy-io/react-auth';
import { ReactNode } from 'react';

// Use environment variable (required)
const PRIVY_APP_ID = process.env.NEXT_PUBLIC_PRIVY_APP_ID;

if (!PRIVY_APP_ID) {
  throw new Error('NEXT_PUBLIC_PRIVY_APP_ID environment variable is required');
}

export function PrivyProvider({ children }: { children: ReactNode }) {
  return (
    <PrivyAuthProvider
      appId={PRIVY_APP_ID}
      config={{
        loginMethodsAndOrder: {
          primary: ['privy:cm5l76en107pt1lpl2ve2ocfy'], // Ethos Everywhere wallet
        },
        appearance: {
          theme: 'dark',
          accentColor: '#0052FF',
          logo: '/clout-cup-logo.svg',
        },
        embeddedWallets: {
          createOnLogin: 'users-without-wallets',
        },
      }}
    >
      {children}
    </PrivyAuthProvider>
  );
}
