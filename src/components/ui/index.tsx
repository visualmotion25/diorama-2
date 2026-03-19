import React from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'red' | 'ghost' | 'blue' | 'green' | 'amber';
  size?: 'sm' | 'md' | 'lg' | 'xs';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'ghost', 
  size = 'md', 
  fullWidth, 
  className, 
  ...props 
}) => {
  const variants = {
    red: "bg-[#f43f5e] text-white hover:bg-[#e11d48] shadow-[0_0_15px_rgba(244,63,94,0.3)]",
    ghost: "bg-[#14141c] text-[#9494a0] border border-[#24242e] hover:border-[#32323e] hover:text-[#e0e0e6] hover:bg-[#1c1c26]",
    blue: "bg-[rgba(59,130,246,0.12)] text-[#3b82f6] border border-[rgba(59,130,246,0.25)] hover:bg-[rgba(59,130,246,0.2)] hover:border-[rgba(59,130,246,0.4)]",
    green: "bg-[rgba(16,185,129,0.12)] text-[#10b981] border border-[rgba(16,185,129,0.25)] hover:bg-[rgba(16,185,129,0.2)] hover:border-[rgba(16,185,129,0.4)]",
    amber: "bg-[rgba(245,158,11,0.12)] text-[#f59e0b] border border-[rgba(245,158,11,0.25)] hover:bg-[rgba(245,158,11,0.2)] hover:border-[rgba(245,158,11,0.4)]",
  };

  const sizes = {
    xs: "px-2 py-0.5 text-[10px] font-mono font-medium",
    sm: "px-3 py-1.5 text-[11px] font-semibold",
    md: "px-4 py-2 text-[12px] font-bold",
    lg: "px-6 py-3 text-[14px] font-bold",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md tracking-wider transition-all duration-200 active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100 whitespace-nowrap",
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cn("bg-[#0e0e14] border border-[#24242e] rounded-lg p-5 shadow-xl", className)}>
    {children}
  </div>
);

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className, ...props }) => (
  <input
    className={cn(
      "w-full bg-[#14141c] border border-[#24242e] text-[#e0e0e6] font-sans text-[13px] px-4 py-2.5 rounded-lg outline-none transition-all focus:border-[#f43f5e] focus:ring-1 focus:ring-[#f43f5e]/30 placeholder:text-[#5a5a66]",
      className
    )}
    {...props}
  />
);

export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className, ...props }) => (
  <textarea
    className={cn(
      "w-full bg-[#14141c] border border-[#24242e] text-[#e0e0e6] font-sans text-[13px] px-4 py-2.5 rounded-lg outline-none transition-all focus:border-[#f43f5e] focus:ring-1 focus:ring-[#f43f5e]/30 placeholder:text-[#5a5a66] resize-none min-h-[80px] leading-relaxed",
      className
    )}
    {...props}
  />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ children, className, ...props }) => (
  <select
    className={cn(
      "w-full bg-[#14141c] border border-[#24242e] text-[#e0e0e6] font-sans text-[13px] px-4 py-2.5 rounded-lg outline-none transition-all focus:border-[#32323e] appearance-none cursor-pointer",
      className
    )}
    {...props}
  >
    {children}
  </select>
);

export const Label: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <label className={cn("font-mono text-[10px] font-semibold tracking-[1.8px] uppercase text-[#5a5a66] block mb-2", className)}>
    {children}
  </label>
);
