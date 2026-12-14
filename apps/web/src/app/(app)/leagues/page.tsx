import { redirect } from 'next/navigation';

/** The real league tables moved onto Home; old links still land on them. */
const LeaguesPage = () => redirect('/home#leagues');

export default LeaguesPage;
