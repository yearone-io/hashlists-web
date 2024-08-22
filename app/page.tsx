import { Metadata } from 'next';
import LandingBox from '@/components/LandingBox';

export const metadata: Metadata = {
  title: 'Hashlists Protocol',
  description: 'tbd',
};

export default function Home() {
  console.log('Home');
  return (
    <main>
      <div>
        <LandingBox />
      </div>
    </main>
  );
}
