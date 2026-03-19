import React from 'react';
import { cn } from '../lib/utils';
import { Settings, ClipboardList, Package, History, Film, Key } from 'lucide-react';

interface SidebarProps {
  activePage: string;
  onPageChange: (page: string) => void;
  epCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activePage, onPageChange, epCount }) => {
  const navItems = [
    { id: 'setup', icon: Settings, label: 'Setup Episode' },
    { id: 'studio', icon: ClipboardList, label: 'Studio Production' },
    { id: 'modules', icon: Package, label: 'Master Modules' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'api-settings', icon: Key, label: 'API Settings' },
  ];

  return (
    <nav className="w-16 bg-[#08080c] border-r border-[#24242e] flex flex-col items-center py-4 gap-2 shrink-0 z-50 glass">
      <div className="w-10 h-10 bg-[#f43f5e] rounded-xl flex items-center justify-center text-white mb-4 shrink-0 shadow-[0_0_20px_rgba(244,63,94,0.4)]">
        <Film size={22} />
      </div>
      
      <div className="w-8 h-px bg-[#24242e] my-2" />

      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => onPageChange(item.id)}
          className={cn(
            "w-11 h-11 rounded-xl flex items-center justify-center transition-all relative group",
            activePage === item.id 
              ? "bg-[#1c1c26] text-[#e0e0e6] shadow-inner" 
              : "text-[#5a5a66] hover:bg-[#14141c] hover:text-[#9494a0]"
          )}
        >
          <item.icon size={20} className={cn("transition-transform group-hover:scale-110", activePage === item.id && "text-[#f43f5e]")} />
          {activePage === item.id && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[4px] h-6 bg-[#f43f5e] rounded-r-full shadow-[0_0_10px_#f43f5e]" />
          )}
          <span className="absolute left-full ml-3 px-3 py-1.5 bg-[#1c1c26] border border-[#32323e] text-[#e0e0e6] text-[11px] font-bold tracking-wide whitespace-nowrap rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all translate-x-[-10px] group-hover:translate-x-0 z-[100] shadow-2xl">
            {item.label}
          </span>
        </button>
      ))}

      <div className="mt-auto flex flex-col items-center gap-1">
        <div className="font-mono text-[9px] font-bold text-[#5a5a66] text-center leading-tight py-2 bg-[#14141c] w-full border-t border-[#24242e]">
          EP<br />{String(epCount).padStart(3, '0')}
        </div>
      </div>
    </nav>
  );
};
