import Image from "next/image";
import Link from "next/link";
import { CASES } from "./constants";
// Shared with the static case pages, so the list and the cases always look the same
import "../../../public/cases/css/cases.css";

export default function CasesPage() {
  return (
    <main className="cd-case">
      <section className="cd-hero">
        <div className="cd-inner">
          <header className="cd-top">
            <nav className="cd-nav" aria-label="Cases navigation">
              <Link href="/">/ Home</Link>
              <Link href="/#contact">/ Contact</Link>
            </nav>
            <Link className="cd-logo" href="/">
              <Image src="/assets/logoWithText.svg" alt="CrashDevils" width={171} height={30} priority />
            </Link>
          </header>
          <div className="cd-title">
            <p className="cd-tag">Cases</p>
            <h1 className="cd-long">Products our team has worked on</h1>
            <p className="cd-lead">What each product does, what we worked on, and the result.</p>
          </div>
        </div>
      </section>

      <section className="cd-work" aria-label="All cases">
        <div className="cd-inner">
          <div className="cd-work-grid">
            {CASES.map(({ slug, category, title, description, stack, image, alt, position }, i) => (
              // Plain link: case pages are static HTML outside the Next.js router
              <a key={slug} className="cd-work-card" href={`/cases/${slug}`}>
                <figure className="cd-cover">
                  <Image
                    src={image}
                    alt={alt}
                    width={1564}
                    height={714}
                    sizes="(max-width: 1000px) 100vw, 800px"
                    priority={i === 0}
                    className="aspect-[1564/714] w-full object-cover"
                    style={{ objectPosition: position ?? "top" }}
                  />
                </figure>
                <div className="cd-work-text">
                  <p className="cd-num">
                    / {String(i + 1).padStart(2, "0")} {category}
                  </p>
                  <h3>{title}</h3>
                  <p className="cd-muted">{description}</p>
                  <p className="cd-num">{stack}</p>
                  <span className="cd-link">View case</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="cd-inner cd-cta">
        <h2 className="cd-h2">Let&apos;s Build Something Great Together</h2>
        <Link className="cd-button" href="/#contact">
          Let&apos;s Talk
        </Link>
      </section>
    </main>
  );
}
