"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { SettingsSection } from "@/components/dashboard/settings";
import {
  Badge, Button, CopyButton, Input, Menu, MenuDivider, MenuItem, Note, useToast,
} from "@/components/ui";
import { CheckCircle, ExternalLink, Globe, MoreHorizontal, Plus, Trash, Warning } from "@/components/icons";
import { formatDate, isValidDomain } from "@/lib/utils";

export default function DomainsSettingsPage() {
  const project = useProjectParam();
  const store = useStore();
  const { toast } = useToast();

  const [newDomain, setNewDomain] = useState("");
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState<string | null>(null);

  if (!project) return <ProjectNotFound />;

  const add = () => {
    const domain = newDomain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
    if (!domain) {
      setError("Enter a domain.");
      return;
    }
    if (!isValidDomain(domain)) {
      setError("That does not look like a valid domain name.");
      return;
    }
    if (project.domains.some((d) => d.name === domain)) {
      setError("That domain is already assigned to this project.");
      return;
    }
    setError("");
    store.addDomain(project.id, domain);
    setNewDomain("");
    toast({
      message: domain.endsWith(".vercel.app")
        ? `Added ${domain}`
        : `Added ${domain} — configure DNS to verify`,
      type: "success",
    });
  };

  const verify = (domainId: string, name: string) => {
    setVerifying(domainId);
    // Stands in for the DNS propagation check the real dashboard performs.
    setTimeout(() => {
      store.verifyDomain(project.id, domainId);
      setVerifying(null);
      toast({ message: `${name} verified`, type: "success" });
    }, 1600);
  };

  return (
    <>
      <SettingsSection
        title="Domains"
        description="Add a domain you own, or use the free .vercel.app domain assigned to this project. TLS certificates are issued and renewed automatically."
        footerNote={`${project.domains.length} domain${project.domains.length === 1 ? "" : "s"} assigned`}
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            placeholder="example.com"
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
            error={error}
          />
          <Button onClick={add} prefix={<Plus size={14} />} className="sm:mt-0">
            Add
          </Button>
        </div>
      </SettingsSection>

      {project.domains.length === 0 ? (
        <Note>No domains yet. Add one above to route traffic to this project.</Note>
      ) : (
        project.domains.map((domain) => (
          <div
            key={domain.id}
            className="overflow-hidden rounded-xl border border-gray-400 bg-background-100"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`https://${domain.name}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-[15px] font-medium text-gray-1000 hover:underline"
                  >
                    {domain.name}
                    <ExternalLink size={13} className="text-gray-700" />
                  </a>
                  {domain.isPrimary && <Badge variant="blue-subtle">Primary</Badge>}
                  {domain.redirectTo && (
                    <Badge variant="gray-subtle">Redirects to {domain.redirectTo}</Badge>
                  )}
                </div>

                <p className="mt-2 flex items-center gap-1.5 text-[13px]">
                  {domain.verified ? (
                    <>
                      <CheckCircle size={13} className="text-green-700" />
                      <span className="text-green-900">Valid Configuration</span>
                    </>
                  ) : (
                    <>
                      <Warning size={13} className="text-amber-700" />
                      <span className="text-amber-900">Invalid Configuration</span>
                    </>
                  )}
                  <span className="text-gray-700">· Added {formatDate(domain.createdAt)}</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!domain.verified && (
                  <Button
                    variant="secondary"
                    size="small"
                    loading={verifying === domain.id}
                    onClick={() => verify(domain.id, domain.name)}
                  >
                    Refresh
                  </Button>
                )}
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
                    {!domain.isPrimary && (
                      <MenuItem
                        icon={<Globe size={15} />}
                        onClick={() => {
                          store.setPrimaryDomain(project.id, domain.id);
                          toast({ message: `${domain.name} is now the primary domain`, type: "success" });
                        }}
                      >
                        Set as Primary
                      </MenuItem>
                    )}
                    <MenuItem href={`https://${domain.name}`} external icon={<ExternalLink size={15} />}>
                      Visit
                    </MenuItem>
                    <MenuDivider />
                    <MenuItem
                      danger
                      icon={<Trash size={15} />}
                      onClick={() => {
                        store.removeDomain(project.id, domain.id);
                        toast({ message: `Removed ${domain.name}` });
                      }}
                    >
                      Remove Domain
                    </MenuItem>
                  </>
                </Menu>
              </div>
            </div>

            {!domain.verified && (
              <div className="border-t border-gray-400 bg-background-200 p-5">
                <p className="mb-3 text-[13px] text-gray-900">
                  Set the following record on your DNS provider to verify {domain.name}:
                </p>
                <div className="overflow-x-auto rounded-lg border border-gray-400 bg-background-100">
                  <table className="w-full min-w-[420px] text-sm">
                    <thead>
                      <tr className="border-b border-gray-400 text-xs text-gray-700">
                        <th className="px-4 py-2 text-left font-medium">Type</th>
                        <th className="px-4 py-2 text-left font-medium">Name</th>
                        <th className="px-4 py-2 text-left font-medium">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="px-4 py-2.5 font-mono text-[13px] text-gray-1000">
                          {domain.name.split(".").length > 2 ? "CNAME" : "A"}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[13px] text-gray-1000">
                          {domain.name.split(".").length > 2 ? domain.name.split(".")[0] : "@"}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[13px] text-gray-1000">
                              {domain.name.split(".").length > 2
                                ? "cname.vercel-dns.com"
                                : "76.76.21.21"}
                            </span>
                            <CopyButton
                              value={
                                domain.name.split(".").length > 2
                                  ? "cname.vercel-dns.com"
                                  : "76.76.21.21"
                              }
                              label="DNS value"
                            />
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="mt-3 text-xs text-gray-700">
                  Or point your nameservers at{" "}
                  <span className="font-mono text-gray-1000">{domain.nameservers.join(", ")}</span>{" "}
                  to let Vercel manage DNS for you.
                </p>
              </div>
            )}
          </div>
        ))
      )}
    </>
  );
}
