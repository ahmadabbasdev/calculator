import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { CALCULATOR_CATEGORIES, isCalculatorLive } from "@/lib/calculators";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

const categories = CALCULATOR_CATEGORIES.filter((category) =>
  category.calculators.some(isCalculatorLive),
);

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6">
        <p className="text-sm font-semibold text-zinc-500">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950">
          This page is not on CalcDaily
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-zinc-600">
          The address may be mistyped, or the calculator was never published.
          Go back to the homepage or open a category.
        </p>
        <p className="mt-6">
          <Link
            href="/"
            className="inline-flex rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Home
          </Link>
        </p>
        <h2 className="mt-10 text-lg font-semibold text-zinc-950">
          Categories
        </h2>
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/${category.id}`}
                className="block rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-zinc-800 hover:border-zinc-400"
              >
                {category.title}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/calculators"
              className="block rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-zinc-800 hover:border-zinc-400"
            >
              All calculators
            </Link>
          </li>
        </ul>
      </main>
      <Footer />
    </>
  );
}
