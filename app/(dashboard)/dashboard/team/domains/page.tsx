"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import {
  Badge, Button, EmptyState, Input, Menu, MenuDivider, MenuItem, Modal, Note, Select, useToast,
} from "@/components/ui";
import { CheckCircle, ExternalLink, Globe, MoreHorizontal, Plus, Search, Trash, Warning } from "@/components/icons";
import { formatDate, isValidDomain } from "@/lib/utils";

const TLD_PRICES: Record<string, number> = {
  ".com": 20,
  ".dev": 15,
  ".io": 42,
  ".app": 18,
  ".ai": 78,
  ".sh": 55,
};

export default function TeamDomainsPage() {
  const store = useStore();
  const { toast } = useToast();

  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [newDomain, setNewDomain] = useState("");
  const [assignTo, setAssignTo] = useState("");
  const [error, setError] = useState("");
  const [buying, setBuying] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const domains = store.accountDomains.filter((d) =>
    d.name.toLowerCase().includes(query.toLowerCase())
  );

  const add = () => {
    const domain = newDomain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
    if (!isValidDomain(domain)) {
      setError("Enter a valid domain name.");
      return;
    }
    if (store.accountDomains.some((d) => d.name === domain)) {
      setError("That domain is already on this team.");
      return;
    }
    setError("");
    store.addAccountDomain(domain);
    if (assignTo) {
      store.addDomain(assignTo, domain);
    }
    toast({ message: `Added ${domain}`, type: "success" });
    setNewDomain("");
    setAssignTo("");
    setAdding(false);
  };

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-heading-1 text-gray-1000">Domains</h1>
          <p className="mt-1 text-sm text-gray-900">
            Domains owned by {store.currentTeam.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => setBuying(true)}>
            Buy Domain
          </Button>
          <Button prefix={<Plus size={14} />} onClick={() => setAdding(true)}>
            Add Existing Domain
          </Button>
        </div>
      </div>

      <div className="mb-4 max-w-md">
        <Input
          placeholder="Search domains…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          prefix={<Search size={15} />}
        />
      </div>

      {domains.length === 0 ? (
        <EmptyState
          icon={<Globe size={30} />}
          title="No domains"
          description="Add a domain you already own, or register a new one through Vercel."
          action={
            <Button onClick={() => setAdding(true)} prefix={<Plus size={14} />}>
              Add Domain
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-400 bg-background-100">
          {domains.map((domain, i) => {
            const project = domain.projectId
              ? store.projects.find((p) => p.id === domain.projectId)
              : null;

            return (
              <div
                key={domain.id}
                className={`flex flex-wrap items-center gap-4 px-5 py-4 ${
                  i > 0 ? "border-t border-gray-300" : ""
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`https://${domain.name}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 text-[15px] font-medium text-gray-1000 hover:underline"
                    >
                      {domain.name}
                      <ExternalLink size={12} className="text-gray-700" />
                    </a>
                    {domain.registrar === "vercel" && <Badge variant="blue-subtle">Vercel</Badge>}
                    {domain.redirectTo && (
                      <Badge variant="gray-subtle">→ {domain.redirectTo}</Badge>
                    )}
                  </div>

                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
                    {domain.verified ? (
                      <span className="flex items-center gap-1.5 text-green-900">
                        <CheckCircle size={13} /> Valid Configuration
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-amber-900">
                        <Warning size={13} /> Pending verification
                      </span>
                    )}
                    <span className="text-gray-700">· Added {formatDate(domain.createdAt)}</span>
                    {domain.expiresAt && (
                      <span className="text-gray-700">
                        · Renews {formatDate(domain.expiresAt)}
                      </span>
                    )}
                  </p>
                </div>

                <div className="text-right">
                  {project ? (
                    <Link
                      href={`/dashboard/${project.name}`}
                      className="text-[13px] text-gray-1000 hover:underline"
                    >
                      {project.name}
                    </Link>
                  ) : (
                    <span className="text-[13px] text-gray-700">No project</span>
                  )}
                  <p className="text-xs text-gray-700">Assigned to</p>
                </div>

                <Menu
                  align="end"
                  trigger={
                    <button
                      className="rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000"
                      aria-label="Domain actions"
                    >
                      <MoreHorizontal size={15} />
                    </button>
                  }
                >
                  <>
                    <MenuItem href={`https://${domain.name}`} external icon={<ExternalLink size={15} />}>
                      Visit
                    </MenuItem>
                    <MenuItem href="/docs/domains/managing-dns-records">Manage DNS Records</MenuItem>
                    <MenuDivider />
                    <MenuItem
                      danger
                      icon={<Trash size={15} />}
                      onClick={() => {
                        store.removeAccountDomain(domain.id);
                        toast({ message: `Removed ${domain.name}` });
                      }}
                    >
                      Remove Domain
                    </MenuItem>
                  </>
                </Menu>
              </div>
            );
          })}
        </div>
      )}

      <Note type="info" className="mt-6">
        Nameservers for Vercel-managed domains are{" "}
        <code className="font-mono">ns1.vercel-dns.com</code> and{" "}
        <code className="font-mono">ns2.vercel-dns.com</code>.
      </Note>

      {/* Add domain */}
      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title="Add Existing Domain"
        description="Point a domain you already own at a project on this team."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button onClick={add}>Add Domain</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Domain"
            placeholder="example.com"
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            error={error}
            autoFocus
          />
          <Select
            label="Assign to Project (optional)"
            value={assignTo}
            onChange={(e) => setAssignTo(e.target.value)}
          >
            <option value="">Don&rsquo;t assign yet</option>
            {store.teamProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>
      </Modal>

      {/* Buy domain */}
      <Modal
        open={buying}
        onClose={() => setBuying(false)}
        title="Buy a Domain"
        description="Register a domain through Vercel with DNS and TLS configured automatically."
        width={540}
        footer={
          <Button variant="secondary" onClick={() => setBuying(false)}>
            Close
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Search for a domain"
            placeholder="my-new-idea"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
            prefix={<Search size={15} />}
            autoFocus
          />

          {searchTerm && (
            <div className="overflow-hidden rounded-lg border border-gray-400">
              {Object.entries(TLD_PRICES).map(([tld, price], i) => {
                const taken = (searchTerm.length + tld.length) % 4 === 0;
                return (
                  <div
                    key={tld}
                    className={`flex items-center justify-between gap-3 px-4 py-3 ${
                      i > 0 ? "border-t border-gray-300" : ""
                    }`}
                  >
                    <span className="font-mono text-[13px] text-gray-1000">
                      {searchTerm}
                      {tld}
                    </span>
                    {taken ? (
                      <Badge variant="gray-subtle">Unavailable</Badge>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span className="text-[13px] text-gray-900">${price}/yr</span>
                        <Button
                          size="small"
                          onClick={() => {
                            store.addAccountDomain(`${searchTerm}${tld}`);
                            toast({
                              message: `Registered ${searchTerm}${tld}`,
                              type: "success",
                            });
                            setBuying(false);
                            setSearchTerm("");
                          }}
                        >
                          Buy
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <Note>
            Registration in this replica is simulated — no payment is taken and no domain is
            actually registered.
          </Note>
        </div>
      </Modal>
    </div>
  );
}
