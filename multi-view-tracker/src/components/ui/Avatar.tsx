import React from 'react';

interface AvatarProps {
  initials: string;
  bgColor: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ initials, bgColor, size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
  };

  return (
    <div
      className={`rounded-full flex items-center justify-center text-white font-medium ${bgColor} ${sizeClasses[size]} ${className}`}
      title={initials}
    >
      {initials}
    </div>
  );
};
