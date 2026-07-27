'use client'
import {
  Search,
  QrCode,
  PiggyBank,
  KeyRound,
  Home as HomeIcon,
  Activity,
  Calendar,
  Ruler,
  Calculator,
  FileCode,
  Binary,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ToolCard, { type Tool } from "@/components/ToolCard";

const tools: Tool[] = [
  {
    name: "QR Code Generator",
    description:
        "Create custom QR codes for links, text and contact info in seconds.",
    category: "Utilities",
    icon: QrCode,
  },
  {
    name: "Financial Freedom Calculator",
    description:
        "Estimate how many years stand between you and financial independence.",
    category: "Finance",
    icon: PiggyBank,
  },
  {
    name: "Password Generator",
    description:
        "Generate strong, random passwords tailored to your security needs.",
    category: "Developer",
    icon: KeyRound,
  },
  {
    name: "Mortgage Calculator",
    description: "Work out monthly payments and total interest on a home loan.",
    category: "Finance",
    icon: HomeIcon,
  },
  {
    name: "BMI Calculator",
    description: "Check your body mass index using your height and weight.",
    category: "Health",
    icon: Activity,
  },
  {
    name: "Age Calculator",
    description:
        "Find your exact age in years, months and days from your birth date.",
    category: "Utilities",
    icon: Calendar,
  },
  {
    name: "Unit Converter",
    description: "Convert length, weight, temperature and more between units.",
    category: "Converter",
    icon: Ruler,
  },
  {
    name: "Loan Calculator",
    description: "Calculate installments and interest for any type of loan.",
    category: "Finance",
    icon: Calculator,
  },
  {
    name: "Markdown Preview",
    description: "Write Markdown and preview the formatted output instantly.",
    category: "Developer",
    icon: FileCode,
  },
  {
    name: "Base64 Encoder",
    description: "Encode and decode text or files to and from Base64 format.",
    category: "Developer",
    icon: Binary,
  },
];

export default function Home() {
  return (
      <>
        <Navbar />

        <main>
          <section id="home" className="hero">
            <div className="hero-glow" aria-hidden="true" />
            <div className="hero-inner">
              <h1 className="hero-title font-display">
                Free Online Tools for Everyday Needs
              </h1>
              <p className="hero-subtitle fade-in fade-in-delay-1">
                A growing collection of fast, simple and free utilities — no
                sign-up, no clutter, just tools that work.
              </p>

              <form
                  className="hero-search fade-in fade-in-delay-2"
                  role="search"
                  onSubmit={(e) => e.preventDefault()}
              >
                <label htmlFor="tool-search" className="sr-only">
                  Search tools
                </label>
                <Search size={18} className="hero-search-icon" aria-hidden="true" />
                <input
                    id="tool-search"
                    type="text"
                    placeholder="Search tools..."
                    className="hero-search-input"
                />
                <button type="submit" className="btn btn-primary hero-search-btn">
                  Search
                </button>
              </form>

              <p className="hero-meta fade-in fade-in-delay-3">
                10 free tools available
              </p>
            </div>
          </section>

          <section id="tools" className="tools-section">
            <div className="section-inner">
              <div className="section-header">
                <h2 className="section-title font-display">Popular Tools</h2>
                <p className="section-subtitle">
                  Handy utilities, ready whenever you need them.
                </p>
              </div>

              <div className="tools-grid" id="categories">
                {tools.map((tool) => (
                    <ToolCard key={tool.name} {...tool} />
                ))}
              </div>
            </div>
          </section>

          <section id="about" className="cta-section">
            <div className="cta-card">
              <h2 className="cta-title font-display">More Tools Coming Soon</h2>
              <p className="cta-subtitle">
                We&apos;re continuously adding new free online utilities.
              </p>
              <div className="cta-actions">
                <a href="#tools" className="btn btn-primary">
                  Browse All Tools
                </a>
                <a href="#" className="btn btn-secondary">
                  Suggest a Tool
                </a>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </>
  );
}