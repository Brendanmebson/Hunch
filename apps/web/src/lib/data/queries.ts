'use client';

import { useQuery } from '@tanstack/react-query';
import { useDataSource } from './data-source-context';

export const queryKeys = {
  groups: ['groups'] as const,
  coinBalance: ['coin-balance'] as const,
  fixtures: ['fixtures'] as const,
  session: ['session'] as const,
};

export const useGroupsQuery = () => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.groups, queryFn: dataSource.listGroups });
};

export const useCoinBalanceQuery = () => {
  const dataSource = useDataSource();
  return useQuery({ queryKey: queryKeys.coinBalance, queryFn: dataSource.getCoinBalance });
};
