import { Redirect } from 'expo-router';

/** The app opens on Today, like /today on the web. */
const Index = () => <Redirect href="/today" />;

export default Index;
