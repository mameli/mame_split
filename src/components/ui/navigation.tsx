"use client";

import { Button } from "./button";
import { Home, Users, Calculator, Settings } from "lucide-react";

interface NavigationProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

export function Navigation({ currentPath = "/", onNavigate }: NavigationProps) {
  const navItems = [
    {
      path: "/",
      label: "Home",
      icon: Home,
      description: "Dashboard and overview"
    },
    {
      path: "/groups",
      label: "Groups",
      icon: Users,
      description: "Manage expense groups"
    },
    {
      path: "/expenses",
      label: "Expenses",
      icon: Calculator,
      description: "Track and split expenses"
    },
    {
      path: "/settings",
      label: "Settings",
      icon: Settings,
      description: "App configuration"
    }
  ];

  return (
    <nav className="border-b bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <h1 className="text-xl font-bold">Mame Split</h1>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.path;
                
                return (
                  <Button
                    key={item.path}
                    variant={isActive ? "default" : "ghost"}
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
}

export function MobileNavigation({ currentPath = "/", onNavigate, isOpen, onClose }: MobileNavigationProps) {
  const navItems = [
    {
      path: "/",
      label: "Home",
      icon: Home
    },
    {
      path: "/groups",
      label: "Groups",
      icon: Users
    },
    {
      path: "/expenses",
      label: "Expenses",
      icon: Calculator
    },
    {
      path: "/settings",
      label: "Settings",
      icon: Settings
    }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
      <div className="fixed inset-y-0 left-0 w-64 bg-background border-r">
        <div className="p-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">Menu</h2>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ×
            </Button>
          </div>
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path;
              
              return (
                <Button
                  key={item.path}
                  variant={isActive ? "default" : "ghost"}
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
          </nav>
        </div>
      </div>
    </div>
  );
}