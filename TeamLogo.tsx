import React from 'react';

interface TeamLogoProps {
  logo?: string | undefined;
  logo_url?: string | undefined;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'custom';
  className?: string;
}

export const isLogoUrl = (logoString: string | undefined): boolean => {
  if (!logoString) return false;
  const clean = logoString.trim();
  // If it starts with http, https, data:image, or contains an extension / slash, it's a URL/base64
  return (
    clean.startsWith('http://') ||
    clean.startsWith('https://') ||
    clean.startsWith('data:image/') ||
    clean.startsWith('/') ||
    clean.includes('.')
  );
};

export const TeamLogo: React.FC<TeamLogoProps> = ({ logo, logo_url, name, size = 'md', className = '' }) => {
  // Determine standard Tailwind sizes
  // sm: matches/players list (e.g. 24x24 px)
  // md: default list/tables (e.g. 32x32 px)
  // lg: main team page/header (60x60 px on mobile, 80x80 px on desktop)
  let sizeClasses = '';
  
  if (size === 'sm') {
    sizeClasses = 'w-6 h-6 rounded-md';
  } else if (size === 'md') {
    sizeClasses = 'w-8 h-8 rounded-lg';
  } else if (size === 'lg') {
    sizeClasses = 'w-[60px] h-[60px] md:w-20 md:h-20 rounded-xl';
  }

  const baseClasses = `bg-[#181b24] border border-zinc-800/80 shrink-0 flex items-center justify-center overflow-hidden ${sizeClasses} ${className}`;

  const activeLogo = logo || logo_url;

  if (isLogoUrl(activeLogo)) {
    return (
      <div className={baseClasses}>
        <img
          src={activeLogo}
          alt={name || 'Logo'}
          className="w-full h-full object-contain shrink-0"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  // If there's no logo (or if it is an emoji/placeholder, since we don't want emojis, letters or icons),
  // we show a completely neutral empty container
  return (
    <div className={baseClasses} />
  );
};
