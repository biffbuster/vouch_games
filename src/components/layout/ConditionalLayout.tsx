'use client';

import { usePathname } from 'next/navigation';
import { usePrivy } from '@privy-io/react-auth';
import { Sidebar } from './Sidebar';

// Routes that should show the sidebar (game/app routes)
const sidebarRoutes = ['/scout', '/roster', '/play', '/leaderboard', '/rewards', '/history', '/settings', '/rules'];

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { ready, authenticated } = usePrivy();

  // Check if current route should show sidebar
  const isSidebarRoute = sidebarRoutes.some(route => pathname.startsWith(route));

  // Only show sidebar if user is authenticated AND on a sidebar route
  const showSidebar = isSidebarRoute && ready && authenticated;

  if (showSidebar) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 ml-56">
          <div className="max-w-5xl mx-auto px-8 py-10">
            {children}
          </div>
        </main>
      </div>
    );
  }

  // Home page, public pages, or not authenticated - no sidebar, full viewport
  return (
    <main className="min-h-screen bg-[#0f0f0f]">
      {children}
    </main>
  );
}
