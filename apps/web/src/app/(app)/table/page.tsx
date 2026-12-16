import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { TableScreen } from '@/features/table/table-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Table',
  description: 'The group table. See who is on top.',
  index: false,
});

const TablePage = () => <TableScreen />;

export default TablePage;
