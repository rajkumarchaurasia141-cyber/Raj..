import React from 'react';
import { useData } from '../context/DataContext';

interface AppLogoProps {
  className?: string;
  size?: number | string;
  alt?: string;
  variant?: 'circle' | 'square' | 'raw';
  onClick?: () => void;
}

export function AppLogo({
  className = 'w-9 h-9',
  size,
  alt = 'Vidya Agent Coaching Centre',
  variant = 'circle',
  onClick
}: AppLogoProps) {
  const { appConfig } = useData();

  // Ignore legacy app_logo.svg paths so the official Vidya Agent logo always displays
  const rawUrl = appConfig?.appLogoUrl || '';
  const isLegacyLogo = rawUrl.includes('app_logo.svg');
  const logoSrc = rawUrl && !isLegacyLogo ? rawUrl : './vidya-logo.png';

  const shapeClasses = variant === 'circle' 
    ? 'rounded-full' 
    : variant === 'square' 
    ? 'rounded-2xl' 
    : '';

  const styleObj = size ? { width: size, height: size } : undefined;

  return (
    <div 
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden ${shapeClasses} ${className}`}
      style={styleObj}
      onClick={onClick}
    >
      <img
        src={logoSrc}
        alt={alt}
        className={`w-full h-full object-cover transition-transform hover:scale-105 ${shapeClasses}`}
        referrerPolicy="no-referrer"
        onError={(e) => {
          // If custom URL fails, smoothly fallback to default SVG
          const target = e.currentTarget;
          const fallbackUrl = new URL('./vidya-logo.png', window.location.href).href;
          if (target.src !== fallbackUrl) {
            target.src = './vidya-logo.png';
          }
        }}
      />
    </div>
  );
}
