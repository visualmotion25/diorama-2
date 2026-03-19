import React from 'react';

interface TopBarProps {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}

export const TopBar: React.FC<TopBarProps> = ({ title, subtitle, actions }) => {
  return (
    <div className="h-12 bg-[#0a0a0e] border-bottom border-[#2c2c36] flex items-center px-5 gap-3 shrink-0">
      <div>
        <div className="text-[13px] font-bold tracking-wider uppercase text-[#d8d6e0]">{title}</div>
        <div className="font-mono text-[10px] text-[#52505c]">{subtitle}</div>
      </div>
      <div className="ml-auto flex gap-2 items-center">
        {actions}
      </div>
    </div>
  );
};
