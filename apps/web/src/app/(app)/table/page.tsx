import type { Metadata } from 'next';
import { StagePlaceholder } from '@/features/app-shell';

export const metadata: Metadata = { title: 'Table' };

const TablePage = () => <StagePlaceholder title="Table" stage={5} />;

export default TablePage;
