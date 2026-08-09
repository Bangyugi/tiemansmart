import React from 'react';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'rectangle' | 'circle' | 'text';
}

export function Skeleton({
  className = '',
  variant = 'rectangle',
  ...props
}: SkeletonProps) {
  const variantStyles = {
    rectangle: 'rounded-xl',
    circle: 'rounded-full',
    text: 'rounded-md h-4 w-full',
  };

  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer ${variantStyles[variant]} ${className}`}
      {...props}
    />
  );
}
