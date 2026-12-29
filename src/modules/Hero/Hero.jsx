"use client";

import { useState } from "react";
import Link from "next/link";
import Widget from "@/shared/components/Widget";
import Dialog from "@/shared/components/Dialog";

export default function Hero() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <section
      id="home"
      className="w-full px-20 max-[1200px]:px-5 flex flex-col gap-70 max-[1200px]:gap-16"
    >
      <div className="flex justify-end">
        <p className="max-w-73 font-normal font-[family-name:var(--font-geist)] text-[rgba(255,255,255,1)] text-[16px] text-right leading-relaxed">
          Ukraine-born product development team with 10+ years of engineering experience. We build MVPs, web, mobile and AI-powered products for businesses in Europe and beyond.
        </p>
      </div>
      <div className="flex flex-col gap-5">
        <p className="max-w-[80%] max-[600px]:max-w-full mx-auto text-center font-[family-name:var(--font-geist)] text-[rgba(255,255,255,1)] font-normal text-[38px] max-[600px]:text-[28px] leading-[1.2]">
          We help founders and businesses turn ideas into launch-ready digital
          products, with a focused MVP built for real users.
        </p>
        <p className="max-w-[80%] max-[600px]:max-w-full mx-auto text-center font-[family-name:var(--font-geist)] text-[rgba(255,255,255,1)] font-normal text-[16px] leading-[1.2]">
          Start with the features that matter. Validate your idea, launch faster,
          and keep developing the product with the same team.
        </p>
      </div>
      <div className="flex justify-between items-center max-[1200px]:flex-col max-[1200px]:items-start max-[1200px]:gap-5">
        <div>
          <div className="bg-[rgba(248,239,239,0.1)] border-l-2 border-[rgba(171,171,171,1)] mb-4 w-fit h-6 px-2 flex justify-center items-center">
            <p className="font-[family-name:var(--font-geist-mono)] font-normal text-[rgba(255,255,255,1)] text-xs uppercase tracking-widest">
              Rapid MVP & Product Development
            </p>
          </div>
          <h1 className="font-[family-name:var(--font-geist)] max-w-[400px] text-[rgba(255,255,255,1)] font-normal text-[clamp(2.5rem,5vw,3.5rem)] leading-[1.2]">
            From idea to market in weeks.
          </h1>
          <Link href="/mvp-calculator" className="mt-6 inline-flex min-h-12 items-center bg-orange px-6 py-3 font-medium text-black hover:brightness-110">Estimate your MVP</Link>
        </div>

        <Widget
          name="Discuss your MVP"
          role="Product team"
          image="/assets/Avatar.png"
          className="max-[500px]:w-full"
          onButtonClick={() => setDialogOpen(true)}
        />
      </div>

      <Dialog
        isOpen={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Tell us about your product"
        emailLabel="Your Email"
        titleLabel="Subject"
        descriptionLabel="Message"
      />
    </section>
  );
}
