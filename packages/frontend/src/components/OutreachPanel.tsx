import type { ContactOutput, WorkflowView } from "@valid8/shared";
import { getWorkflowActivityHeadline } from "./WorkflowActivityLog.tsx";

function LinkedInLine({ contact }: { contact: ContactOutput["contacts"][number] }) {
  const url = contact.linkedinUrl ?? contact.discovery?.linkedinUrl;
  if (!url) {
    return (
      <div className="mt-0.5 text-[10px] text-gray-400">No LinkedIn profile found</div>
    );
  }
  return (
    <div className="mt-0.5">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
      >
        LinkedIn
      </a>
    </div>
  );
}

function Initials({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);
  return (
    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600 shrink-0">
      {initials}
    </div>
  );
}

export default function OutreachPanel({
  contacts,
  workflow,
}: {
  contacts: ContactOutput["contacts"];
  workflow?: WorkflowView;
}) {
  return (
    <div className="border border-gray-200 rounded-lg flex flex-col overflow-hidden h-full">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">LinkedIn Contacts</h3>
        <span className="text-xs text-gray-400">{contacts.length} found</span>
      </div>
      <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
        {contacts.map((contact) => (
          <div key={contact.id} className="px-4 py-3 flex items-center gap-3">
            <Initials name={contact.name} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-900 truncate">{contact.name}</div>
              <div className="text-xs text-gray-500 truncate">
                {contact.role}
                <span className="text-gray-400"> · {contact.company}</span>
              </div>
              <LinkedInLine contact={contact} />
            </div>
          </div>
        ))}
        {contacts.length === 0 && (
          <div className="px-4 py-10 text-center text-xs space-y-2">
            {workflow ? (
              <>
                <p className="text-gray-700 font-medium">{getWorkflowActivityHeadline(workflow)}</p>
                <p className="text-gray-400">
                  LinkedIn profiles show here after <span className="text-gray-500">Contact discovery</span> completes
                  (after market research, assumptions, and personas).
                </p>
              </>
            ) : (
              <p className="text-gray-400">Loading workflow status…</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
