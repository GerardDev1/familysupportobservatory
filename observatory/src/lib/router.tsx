import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

/**
 * Tiny hash router. Hash routes (#/poverty) work on GitHub Pages with no
 * server configuration and no 404 redirects.
 */
function current(): string {
  const h = window.location.hash.replace(/^#/, '');
  return h.startsWith('/') ? h.split('?')[0] : '/';
}

const RouteCtx = createContext('/');

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(current());
  useEffect(() => {
    const on = () => {
      setPath(current());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return <RouteCtx.Provider value={path}>{children}</RouteCtx.Provider>;
}

export const usePath = () => useContext(RouteCtx);

export function Link({ to, children, className, ...rest }: { to: string; children: ReactNode; className?: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const path = usePath();
  return (
    <a href={`#${to}`} className={className} aria-current={path === to ? 'page' : undefined} {...rest}>
      {children}
    </a>
  );
}
