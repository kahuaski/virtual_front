import { HomeAuthPanel } from "@/components/organisms/auth/home-auth-panel";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-1 bg-primary-soft/25">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-center px-4 py-6 sm:px-6 sm:py-12 lg:px-8">
        <HomeAuthPanel />
      </div>
    </main>
  );
}
