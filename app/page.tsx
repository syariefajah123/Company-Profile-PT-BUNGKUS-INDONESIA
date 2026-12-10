import HeroSection from "@/components/sections/hero-section";


export default function Home() {
  const currentYear = 2026;

  return (
    <main>
      <HeroSection currentYear={currentYear} />
      
    </main>
  );
}
