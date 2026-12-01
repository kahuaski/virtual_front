import { HomeAuthPanel } from "@/components/organisms/auth/home-auth-panel";

export default function Home() {
  return (
    <main className="flex flex-1 bg-background">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-8 px-4 py-10 sm:gap-10 sm:px-10 sm:py-20">
        <HomeAuthPanel />
      </div>
    </main>
  );
}
