'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Files, 
  BookOpen, 
  BarChart3, 
  LogOut, 
  Menu, 
  X, 
  GraduationCap,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [user, setUser] = useState<any>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUser(data.user);
        } else {
          router.push('/login');
        }
      })
      .catch(() => router.push('/login'));
  }, [router]);

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Materials', href: '/materials', icon: Files },
    { name: 'Progress', href: '/progress', icon: BarChart3 },
    { name: 'Premium', href: '/premium', icon: Sparkles, hideIfPremium: true },
  ];

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen bg-background text-text-primary">
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-surface border-r transition-transform duration-300 ease-in-out lg:static lg:translate-x-0",
          !isSidebarOpen && "-translate-x-full lg:w-20"
        )}
      >
        <div className="flex h-16 items-center px-6 border-b">
          <Link href="/dashboard" className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            {isSidebarOpen && <span className="text-xl font-bold text-primary">EasyStudy</span>}
          </Link>
        </div>

        <nav className="p-4 space-y-2 mt-4">
          {navItems.map((item) => {
            if (item.hideIfPremium && user?.tier === 'premium') return null;
            
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md transition-colors",
                  isActive 
                    ? "bg-primary/10 text-primary border-l-4 border-primary rounded-l-none -ml-4 pl-7" 
                    : "text-text-muted hover:bg-gray-100 hover:text-text-primary",
                  item.name === 'Premium' && "text-accent hover:text-accent hover:bg-accent/5"
                )}
                title={!isSidebarOpen ? item.name : ''}
              >
                <item.icon className="h-5 w-5" />
                {isSidebarOpen && <span className="font-medium">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-4 left-0 w-full px-4 space-y-2">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 w-full rounded-md text-text-muted hover:bg-error/10 hover:text-error transition-colors"
            title={!isSidebarOpen ? 'Logout' : ''}
          >
            <LogOut className="h-5 w-5" />
            {isSidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-surface border-b flex items-center justify-between px-4 lg:px-8">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-md hover:bg-gray-100 lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="hidden lg:block">
            {/* Search placeholder */}
          </div>

          <div className="flex items-center gap-4">
            {user && (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium">{user.email}</p>
                  <div className="flex justify-end">
                    {user.tier === 'premium' ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-primary/10 text-primary border border-primary/20 uppercase tracking-widest">
                        <Sparkles className="h-2 w-2 mr-1" />
                        Premium
                      </span>
                    ) : (
                      <span className="text-[10px] text-text-muted capitalize">{user.tier} Tier</span>
                    )}
                  </div>
                </div>
                <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center border border-primary/10 shadow-sm">
                  <User className="h-5 w-5 text-primary" />
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
