import { ReactNode } from 'react';

interface LinkProps {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Link({ children, className, onClick }: LinkProps) {
  return (
    <button onClick={onClick} className={className}>
      {children}
    </button>
  );
}
