import Link from "next/link";
import { homeStructuredData, asJsonLd } from "@/shared/seo.mjs";
import Header from "@/modules/Header";
import Hero from "@/modules/Hero";
import About from "@/modules/About";
import Technology from "@/modules/Technology";
import Feature from "@/modules/Feature";
//import Cases from "@/modules/Cases";
//import Blog from "@/modules/Blog";
import Footer from "@/modules/Footer";
import ServicesSection from "@/modules/Services/ServicesSection";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main className="flex flex-col gap-9">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: asJsonLd(homeStructuredData) }}/>
      <div className="flex flex-col gap-9 min-[1200px]:bg-[radial-gradient(circle_at_50%_27%,#e6936b_0%_-1%,#bc4a13_16%_15%,#010004_40%_69%)] max-[1200px]:bg-[radial-gradient(circle_at_50%_27%,#bc4a13_0%_1%,#010004_35%_66%)]">
        <Header />
        <Hero />
        <About />
      </div>
      <ServicesSection />
      <section className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-6 px-5 pb-10 min-[1200px]:px-20">
        <div className="max-w-3xl"><h2 className="text-3xl tracking-tight sm:text-4xl">What does it cost to build an MVP?</h2><p className="mt-3 leading-relaxed text-muted">Understand the cost drivers, choose your first-release scope and compare what can move to a later phase.</p></div>
        <Link href="/mvp-development-cost" className="border-b border-orange pb-2 text-sm hover:text-orange">Read the MVP cost guide ↗</Link>
      </section>
      <Technology />
      <Feature />
      {/* <Cases /> */}

      <div className="flex flex-col gap-9 min-[1200px]:bg-[radial-gradient(circle_at_50%_54%,#e5b69d_2%_3%,#010004_53%_65%)] max-[1200px]:bg-[radial-gradient(circle_at_50%_43%,#e5b69d_2%_3%,#010004_53%_65%)] max-[800px]:bg-[radial-gradient(circle_at_50%_43%,#e5b69d_1%_-1%,#010004_33%_59%)]">
        {/* <Blog /> */}
        <Footer />
      </div>
    </main>
  );
}
