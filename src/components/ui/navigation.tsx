'use client';

import { Button } from './button';
import { Home, Users, Calculator, Settings } from 'lucide-react';
import { UserProfile } from '@/components/auth/UserProfile';

interface NavigationProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
  onSettingsClick?: () => void;
}

export function Navigation({ currentPath = '/', onNavigate, onSettingsClick }: NavigationProps) {
  const navItems = [
    {
      path: '/',
      label: 'Home',
      icon: Home,
      description: 'Dashboard and overview',
    },
    {
      path: '/groups',
      label: 'Groups',
      icon: Users,
      description: 'Manage expense groups',
    },
    {
      path: '/expenses',
      label: 'Expenses',
      icon: Calculator,
      description: 'Track and split expenses',
    },
  ];

  return (
    <nav className="bg-background border-b">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between items-center">
          <div className="flex items-center">
            <div className="flex flex-shrink-0 items-center">
              <h1 className="text-xl font-bold">Mame Split</h1>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = currentPath === item.path;

                return (
                  <Button
                    key={item.path}
                    variant={isActive ? 'default' : 'ghost'}
                    onClick={() => onNavigate?.(item.path)}
                    className="flex items-center gap-2"
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                );
              })}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate?.('/settings')}
              className="hidden sm:flex items-center gap-2"
            >
              <Settings className="h-4 w-4" />
              Settings
            </Button>
            
            <UserProfile onSettingsClick={onSettingsClick} />
          </div>
        </div>
      </div>
    </nav>
  );
}

// Mobile navigation component
interface MobileNavigationProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  onSettingsClick?: () => void;
}

export function MobileNavigation({
  currentPath = '/',
  onNavigate,
  isOpen,
  onClose,
}: MobileNavigationProps) {
  const navItems = [
    {
      path: '/',
      label: 'Home',
      icon: Home,
    },
    {
      path: '/groups',
      label: 'Groups',
      icon: Users,
    },
    {
      path: '/expenses',
      label: 'Expenses',
      icon: Calculator,
    },
  ];

  if (!isOpen) return null;

  return (
    <div className="bg-background/80 fixed inset-0 z-50 backdrop-blur-sm">
      <div className="bg-background fixed inset-y-0 left-0 w-64 border-r">
        <div className="p-4">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Menu</h2>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ×
            </Button>
          </div>
          <nav className="space-y-2">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = currentPath === item.path;

              return (
                <Button
                  key={item.path}
                  variant={isActive ? 'default' : 'ghost'}
                  onClick={() => {
                    onNavigate?.(item.path);
                    onClose?.();
                  }}
                  className="w-full justify-start gap-2"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Button>
              );
            })}
            
            <div className="pt-4 border-t">
              <Button
                variant="ghost"
                onClick={() => {
                  onNavigate?.('/settings');
                  onClose?.();
                }}
                className="w-full justify-start gap-2"
              >
                <Settings className="h-4 w-4" />
                Settings
              </Button>
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}
