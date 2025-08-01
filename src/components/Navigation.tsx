import React from 'react';
interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}
export const Navigation: React.FC<NavigationProps> = () => {
  return (
    <nav className="px-3 py-1">
      {}
    </nav>
  );
};

