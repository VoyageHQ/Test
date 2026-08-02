import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { COMPARISON, PRICING_FAQ, PRICING_PLANS } from "@/lib/data/pricing";
import { Accordion, Badge, Button } from "@/components/ui";
import { ArrowRight, Check, Cross } from "@/components/icons";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Vercel pricing — start free on Hobby, scale on Pro at $20/user/month, or contact sales for Enterprise.",
};

export default function PricingPage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-gray-400 py-16 sm:py-20">
        <div className="mx-auto max-w-[1400px] px-4 text-center sm:px-6">
          <h1 className="text-display-2 gradient-text">Pricing built to scale with you</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-gray-900">
            Start for free, then pay only for the managed infrastructure you actually use. No
            surprise seats, no minimum commitments.
          </p>
        </div>
      </section>

      {/* Plans */}
      <section className="border-b border-gray-400 py-16">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <div className="grid gap-5 lg:grid-cols-3">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={cn(
                  "relative flex flex-col rounded-xl border bg-background-100 p-7",
                  plan.highlighted ? "border-gray-1000 shadow-large" : "border-gray-400"
                )}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-7">
                    <Badge variant="inverted" size="md">
                      Most popular
                    </Badge>
                  </span>
                )}

                <h2 className="text-heading-1 text-gray-1000">{plan.name}</h2>
                <p className="mt-3 min-h-[48px] text-sm leading-relaxed text-gray-900">
                  {plan.tagline}
                </p>

                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-[40px] font-semibold leading-none tracking-[-0.04em] text-gray-1000">
                    {plan.price}
                  </span>
                  <span className="text-sm text-gray-900">{plan.priceSuffix}</span>
                </div>

                <Button
                  href={plan.ctaHref}
                  variant={plan.ctaVariant}
                  size="large"
                  fullWidth
                  className="mt-7"
                >
                  {plan.cta}
                </Button>

                <p className="mb-4 mt-8 text-sm font-medium text-gray-1000">
                  {plan.featuresHeading}
                </p>
                <ul className="flex flex-1 flex-col gap-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-gray-900">
                      <Check size={15} className="mt-0.5 shrink-0 text-gray-1000" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-sm text-gray-900">
            Building something for a good cause?{" "}
            <Link href="/contact" className="text-gray-1000 underline underline-offset-4">
              Ask about our open source and non-profit programs
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Comparison table */}
      <section className="border-b border-gray-400 py-16">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <h2 className="mb-10 text-center text-display-3 text-gray-1000">Compare plans</h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead>
                <tr className="sticky top-16 z-10 bg-background-100">
                  <th className="w-[40%] border-b border-gray-400 py-4 text-left font-medium text-gray-1000">
                    Feature
                  </th>
                  {PRICING_PLANS.map((p) => (
                    <th
                      key={p.id}
                      className="border-b border-gray-400 py-4 text-center font-medium text-gray-1000"
                    >
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((section) => (
                  <Fragment key={section.category}>
                    <tr>
                      <td
                        colSpan={4}
                        className="border-b border-gray-400 bg-background-200 px-3 py-2.5 text-xs font-medium uppercase tracking-wider text-gray-700"
                      >
                        {section.category}
                      </td>
                    </tr>
                    {section.rows.map((row) => (
                      <tr key={`${section.category}-${row.feature}`} className="group">
                        <td className="border-b border-gray-300 py-3.5 pr-4 text-gray-900 group-hover:text-gray-1000">
                          {row.feature}
                        </td>
                        <Cell value={row.hobby} />
                        <Cell value={row.pro} />
                        <Cell value={row.enterprise} />
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-b border-gray-400 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="mb-10 text-center text-display-3 text-gray-1000">
            Frequently asked questions
          </h2>
          <Accordion items={PRICING_FAQ.map((f) => ({ question: f.question, answer: f.answer }))} />

          <p className="mt-10 text-center text-sm text-gray-900">
            Still have questions?{" "}
            <Link
              href="/contact"
              className="inline-flex items-center gap-1 text-gray-1000 underline underline-offset-4"
            >
              Talk to our team <ArrowRight size={13} />
            </Link>
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <h2 className="text-display-3 text-gray-1000">Start shipping today</h2>
          <p className="mt-4 text-base text-gray-900">
            Deploy your first project in under a minute. No credit card required.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button href="/signup" size="large">
              Start Deploying
            </Button>
            <Button href="/contact" variant="secondary" size="large">
              Talk to Sales
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

function Cell({ value }: { value: string | boolean }) {
  return (
    <td className="border-b border-gray-300 py-3.5 text-center">
      {typeof value === "boolean" ? (
        value ? (
          <Check size={16} className="mx-auto text-gray-1000" />
        ) : (
          <Cross size={14} className="mx-auto text-gray-600" />
        )
      ) : (
        <span className="text-gray-1000">{value}</span>
      )}
    </td>
  );
}
