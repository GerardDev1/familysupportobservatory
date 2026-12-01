import { RouterProvider, usePath } from './lib/router';
import { CompareProvider } from './lib/compare';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import Spending from './pages/Spending';
import Supports from './pages/Supports';
import Receive from './pages/Receive';
import Costs from './pages/Costs';
import Poverty from './pages/Poverty';
import Employment from './pages/Employment';
import Insights from './pages/Insights';
import Compare from './pages/Compare';
import Sources from './pages/Sources';
import { useEffect } from 'react';
import { NAV } from './components/Layout';

const ROUTES: Record<string, () => React.JSX.Element> = {
  '/': Home,
  '/spending': Spending,
  '/supports': Supports,
  '/receive': Receive,
  '/costs': Costs,
  '/poverty': Poverty,
  '/employment': Employment,
  '/insights': Insights,
  '/compare': Compare,
  '/sources': Sources,
};

function Routes() {
  const path = usePath();
  const Page = ROUTES[path] ?? Home;
  useEffect(() => {
    const label = NAV.find((n) => n.to === path)?.label;
    document.title = path === '/' || !label ? 'Ireland & Europe Family Support Observatory' : `${label} · Family Support Observatory`;
  }, [path]);
  return <Page />;
}

export default function App() {
  return (
    <RouterProvider>
      <CompareProvider>
        <Layout>
          <Routes />
        </Layout>
      </CompareProvider>
    </RouterProvider>
  );
}
