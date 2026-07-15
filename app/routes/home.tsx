import type { Route } from './+types/home';
import { HomePage } from '~/pages/home';

export function meta(_args: Route.MetaArgs) {
  return [
    { title: 'Riido 2.0' },
    { name: 'description', content: 'Riido 2.0 client' },
  ];
}

export default function HomeRoute() {
  return <HomePage />;
}
