import { Metadata } from 'next';
import LandingBox from '@/components/LandingBox';

export const metadata: Metadata = {
  title: 'Hashlists',
  description: 'tbd',
};

export default function Home() {
  return (
    <main>
      <div>
        <LandingBox />
      </div>
    </main>
  );
}
