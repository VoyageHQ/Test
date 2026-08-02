"use client";

import { useState } from "react";
import { Button, Input, Note, Select, Textarea } from "@/components/ui";
import { Check } from "@/components/icons";
import { isValidEmail } from "@/lib/utils";

const BENEFITS = [
  "A solutions architect who maps your current stack",
  "A cost model based on your actual traffic profile",
  "A migration plan with a concrete cutover date",
  "Security review materials for your compliance team",
];

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    teamSize: "11-50",
    interest: "Enterprise plan",
    message: "",
  });

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.firstName.trim()) next.firstName = "Required";
    if (!form.lastName.trim()) next.lastName = "Required";
    if (!isValidEmail(form.email)) next.email = "Enter a valid work email";
    if (!form.company.trim()) next.company = "Required";
    setErrors(next);
    if (Object.keys(next).length === 0) setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6">
      <div className="grid gap-14 lg:grid-cols-2">
        <div>
          <h1 className="text-display-3 text-gray-1000">Talk to our team</h1>
          <p className="mt-4 text-base leading-relaxed text-gray-900">
            Tell us what you are building and we will put you in touch with the right people. Most
            teams hear back within one business day.
          </p>

          <ul className="mt-8 flex flex-col gap-3">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-sm text-gray-900">
                <Check size={15} className="mt-0.5 shrink-0 text-green-700" />
                {b}
              </li>
            ))}
          </ul>

          <div className="mt-10 rounded-xl border border-gray-400 bg-background-200 p-6">
            <p className="text-sm font-medium text-gray-1000">Looking for support instead?</p>
            <p className="mt-2 text-sm leading-relaxed text-gray-900">
              Hobby and Pro customers get help through the{" "}
              <a href="/help" className="text-gray-1000 underline underline-offset-4">
                help center
              </a>
              . Enterprise customers should use their dedicated Slack Connect channel.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-gray-400 bg-background-100 p-7">
          {submitted ? (
            <div className="flex flex-col items-center py-12 text-center">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-green-200 text-green-900">
                <Check size={22} />
              </div>
              <h2 className="text-heading-1 text-gray-1000">Thanks, {form.firstName}</h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-900">
                We received your message and will reply to{" "}
                <span className="text-gray-1000">{form.email}</span> shortly.
              </p>
              <Button
                variant="secondary"
                className="mt-7"
                onClick={() => {
                  setSubmitted(false);
                  setForm({ ...form, message: "" });
                }}
              >
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="First name"
                  value={form.firstName}
                  onChange={set("firstName")}
                  error={errors.firstName}
                />
                <Input
                  label="Last name"
                  value={form.lastName}
                  onChange={set("lastName")}
                  error={errors.lastName}
                />
              </div>

              <Input
                label="Work email"
                type="email"
                value={form.email}
                onChange={set("email")}
                error={errors.email}
                placeholder="you@company.com"
              />

              <Input
                label="Company"
                value={form.company}
                onChange={set("company")}
                error={errors.company}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Select label="Team size" value={form.teamSize} onChange={set("teamSize")}>
                  <option>1-10</option>
                  <option>11-50</option>
                  <option>51-200</option>
                  <option>201-1000</option>
                  <option>1000+</option>
                </Select>
                <Select label="Interested in" value={form.interest} onChange={set("interest")}>
                  <option>Enterprise plan</option>
                  <option>Migrating to Vercel</option>
                  <option>AI Gateway</option>
                  <option>Security review</option>
                  <option>Something else</option>
                </Select>
              </div>

              <Textarea
                label="How can we help?"
                rows={4}
                value={form.message}
                onChange={set("message")}
                placeholder="Tell us about your stack, traffic, and timeline."
              />

              <Note type="info">
                This replica does not transmit anything. Submitting validates the form locally.
              </Note>

              <Button type="submit" size="large" fullWidth>
                Talk to Sales
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
