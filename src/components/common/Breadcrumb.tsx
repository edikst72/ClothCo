import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { PageRoute } from '../../types';

interface Crumb {
  label: string;
  page?: PageRoute;
  category?: string;
}

export const Breadcrumb: React.FC<{ items: Crumb[] }> = ({ items }) => {
  const { navigate } = useStore();

  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs text-[#5A5A56] mb-6">
      <button
        onClick={() => navigate('home')}
        className="hover:text-[#111110] transition-colors cursor-pointer"
      >
        Home
      </button>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={item.label}>
            <ChevronRight className="w-3 h-3 text-[#9B9B96]" aria-hidden="true" />
            {isLast || !item.page ? (
              <span className={isLast ? 'text-[#111110] font-medium' : ''}>{item.label}</span>
            ) : (
              <button
                onClick={() => navigate(item.page!, item.category ? { category: item.category } : undefined)}
                className="hover:text-[#111110] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
