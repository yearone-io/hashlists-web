// app/hash-surf/page.tsx

import HashSurfPage from './HashSurfPage';

interface PageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function Page({ searchParams }: PageProps) {
  const filterParam = Array.isArray(searchParams.filter)
    ? searchParams.filter[0]
    : searchParams.filter || 'all';

  return (
    <HashSurfPage
      initialFilter={filterParam as 'profiles' | 'assets' | 'all'}
    />
  );
}
