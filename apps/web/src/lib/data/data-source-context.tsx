'use client';

import type { HunchDataSource } from '@hunch/supabase';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { createDataSource } from './create-data-source';

const DataSourceContext = createContext<HunchDataSource | null>(null);

export const DataSourceProvider = ({ children }: { readonly children: ReactNode }) => {
  const [dataSource] = useState(createDataSource);
  return <DataSourceContext.Provider value={dataSource}>{children}</DataSourceContext.Provider>;
};

export const useDataSource = (): HunchDataSource => {
  const dataSource = useContext(DataSourceContext);
  if (!dataSource) throw new Error('useDataSource must be used inside DataSourceProvider');
  return dataSource;
};
