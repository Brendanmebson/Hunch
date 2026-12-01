import type { Metadata } from 'next';
import { TableScreen } from '@/features/table/table-screen';

export const metadata: Metadata = { title: 'Table' };

const TablePage = () => <TableScreen />;

export default TablePage;
