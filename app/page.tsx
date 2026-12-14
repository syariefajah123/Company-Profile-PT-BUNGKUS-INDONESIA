import HeroSection from "@/COMPANY_PROFILE/HeroSection/HeroSection";


export default function Home() {
  const currentYear = 2026;

  return (
    <main>
      <HeroSection currentYear={currentYear} /> 
      
    </main>
  );
}
