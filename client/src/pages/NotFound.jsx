import { Link } from 'react-router-dom';
import { usePageTitle } from '../hooks/useApi.js';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-3 font-serif text-6xl">This scent has evaporated</h1>
      <p className="mb-8 mt-4 max-w-md text-sm font-light text-obsidian-800/70">The page you are looking for does not exist or has moved.</p>
      <div className="flex gap-4"><Link to="/" className="btn-dark">Back home</Link><Link to="/shop" className="btn-outline">Shop collections</Link></div>
    </div>
  );
}
