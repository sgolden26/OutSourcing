import { useState } from "react";
import HomeButton from "../components/HomeButton.tsx";
import ExternalLinkIcon from "../components/ExternalLinkIcon.tsx";
import AddRoleModal from "../components/AddRoleModal.tsx";
import { useOpenRoles, formatRoleSubtitle } from "../hooks/useOpenRoles.ts";

export default function OpenRoles() {
  const { roles, addRole } = useOpenRoles();
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-end p-4 shrink-0">
        <HomeButton />
      </div>

      <div className="flex-1 overflow-y-auto px-10 pb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Open Roles</h1>

        <div className="space-y-6">
          {roles.map((role) => (
            <div key={role.id}>
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold text-gray-900">{role.name}</span>
                <a
                  href={role.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-gray-900 transition-colors"
                  aria-label={`Open ${role.name} in Ashby`}
                >
                  <ExternalLinkIcon />
                </a>
              </div>
              <p className="text-sm text-gray-400 mt-0.5">{formatRoleSubtitle(role)}</p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="mt-8 flex items-center gap-2 text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          <span className="w-6 h-6 flex items-center justify-center rounded-full border border-gray-300 text-gray-400">
            +
          </span>
          Add Role
        </button>
      </div>

      {showAddModal && (
        <AddRoleModal onClose={() => setShowAddModal(false)} onAdd={addRole} />
      )}
    </div>
  );
}
