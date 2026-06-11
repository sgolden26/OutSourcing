import { useEffect, useState } from "react";

export type WorkType = "Remote" | "Hybrid" | "In Person";

export interface OpenRole {
  id: string;
  name: string;
  workType: WorkType;
  description: string;
  link: string;
}

const STORAGE_KEY = "8reach-open-roles";

const DEFAULT_ROLES: OpenRole[] = [
  {
    id: "ml-research-scientist-health-sensing",
    name: "ML Research Scientist (Health & Sensing)",
    workType: "Remote",
    description: "Custom Plan for R&D Machine Learning Scientist",
    link: "https://app.ashbyhq.com/jobs/3b0e5815-31b5-4498-8333-22786bff2bef/candidate-pipeline/active",
  },
];

function loadRoles(): OpenRole[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored) as OpenRole[];
  } catch {
    // ignore corrupt storage
  }
  return DEFAULT_ROLES;
}

function saveRoles(roles: OpenRole[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(roles));
}

export function formatRoleSubtitle(role: OpenRole): string {
  return `${role.workType} - US - ${role.description}`;
}

export function useOpenRoles() {
  const [roles, setRoles] = useState<OpenRole[]>(loadRoles);

  useEffect(() => {
    saveRoles(roles);
  }, [roles]);

  function addRole(role: Omit<OpenRole, "id">) {
    setRoles((prev) => [...prev, { ...role, id: crypto.randomUUID() }]);
  }

  return { roles, addRole };
}
