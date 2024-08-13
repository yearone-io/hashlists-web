import LandingBox from '@/components/LandingBox';

/**
 * Displays the contents of the landing page within the app.
 */
export default function Home() {
  return (
    <main className="flex flex-col items-center justify-between px-16 pb-4 pt-6">
      <div>
        <LandingBox />
      </div>
    </main>
  );
}
