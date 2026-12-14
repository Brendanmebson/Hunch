'use client';

import { useQuery, type DefaultError, type QueryKey, type UseQueryOptions } from '@tanstack/react-query';
import { useHydrated } from '@/lib/use-hydrated';

/**
 * `useQuery` that shows no data while React is taking over the server's HTML.
 * A page hydrates after the header, which has often filled the cache by then,
 * so reading the cache straight away would not match what the server rendered.
 */
export const useHydratedQuery = <TData, TKey extends QueryKey = QueryKey>(
  options: UseQueryOptions<TData, DefaultError, TData, TKey>,
) => {
  const query = useQuery(options);
  const isHydrated = useHydrated();
  return { ...query, data: isHydrated ? query.data : undefined };
};
