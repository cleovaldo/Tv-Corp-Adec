import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  textColor?: string;
}

export default function Logo({ className = "", size = 32, showText = false, textColor = "text-[#ffb95f]" }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div style={{ width: size, height: size }} className="relative flex items-center justify-center">
        <img 
          src="https://raw.githubusercontent.com/cleovaldo/assets/main/logo-adec.png" 
          alt="TV Corp ADEC Logo" 
          className="w-full h-full object-contain"
          referrerPolicy="no-referrer"
        />
      </div>
      {showText && (
        <div className="flex flex-col">
          <span className={`text-lg font-black leading-tight ${textColor}`}>TV Corp ADEC</span>
          <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Assembleia de Deus</span>
        </div>
      )}
    </div>
  );
}
