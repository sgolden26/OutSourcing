import type { TaskStatus, TaskType, TaskView, WorkflowView } from "@valid8/shared";

const TASK_LABELS: Record<TaskType, string> = {
  idea_confirmation: "Idea confirmation",
  market_research: "Market research",
  base_landing_page: "Landing page",
  assumption_generation: "Assumptions",
  persona_identification: "Personas",
  contact_discovery: "Contact discovery",
  personalize_page: "Personalize page",
  send_email: "Send email",
  voice_call: "Voice call",
  schedule_human_call: "Schedule call",
  results_summary: "Results summary",
  pivot_proposals: "Pivot ideas",
};

/** Main pipeline (global tasks, no contact scope) in execution order. */
const PIPELINE_GLOBAL: TaskType[] = [
  "market_research",
  "assumption_generation",
  "persona_identification",
  "contact_discovery",
];

function globalTask(tasks: TaskView[], type: TaskType): TaskView | undefined {
  return tasks.find((t) => t.type === type && !t.scope);
}

function statusDot(status: TaskStatus): string {
  switch (status) {
    case "completed":
      return "bg-emerald-500";
    case "running":
      return "bg-blue-500 animate-pulse";
    case "failed":
      return "bg-red-500";
    case "waiting_for_input":
      return "bg-amber-500";
    case "skipped":
      return "bg-gray-400";
    case "ready":
      return "bg-sky-400";
    default:
      return "bg-gray-300";
  }
}

function statusLabel(status: TaskStatus): string {
  switch (status) {
    case "completed":
      return "Done";
    case "running":
      return "Running";
    case "failed":
      return "Failed";
    case "waiting_for_input":
      return "Waiting";
    case "skipped":
      return "Skipped";
    case "ready":
      return "Ready";
    default:
      return "Queued";
  }
}

/** One-line status for the agent (what’s happening now). */
export function getWorkflowActivityHeadline(workflow: WorkflowView): string {
  const running = workflow.tasks.find((t) => t.status === "running");
  if (running) {
    const label = TASK_LABELS[running.type] ?? running.type;
    return `${label} — in progress`;
  }
  const ready = workflow.tasks.filter((t) => t.status === "ready");
  if (ready.length > 0) {
    const t = ready[0];
    return `Queued: ${TASK_LABELS[t.type] ?? t.type}`;
  }
  if (workflow.status === "completed") {
    return "Workflow complete";
  }
  if (workflow.status === "failed") {
    const failed = workflow.tasks.filter((t) => t.status === "failed");
    const first = failed[0];
    return first
      ? `Failed at: ${TASK_LABELS[first.type] ?? first.type}`
      : "Workflow failed";
  }
  const pending = workflow.tasks.filter((t) => t.status === "pending");
  if (pending.length > 0) {
    return `Waiting for scheduler — ${pending.length} task(s) pending`;
  }
  return `Progress ${workflow.progress.completed}/${workflow.progress.total} tasks`;
}

function scopedSummary(tasks: TaskView[]): { line: string; running: boolean } | null {
  const scoped = tasks.filter((t) => t.scope?.contactId);
  if (scoped.length === 0) return null;
  const byType = (type: TaskType) => scoped.filter((t) => t.type === type);
  const email = byType("send_email");
  const voice = byType("voice_call");
  const call = byType("schedule_human_call");
  const running = scoped.some((t) => t.status === "running");
  const contacts = new Set(scoped.map((t) => t.scope!.contactId!)).size;
  const parts = [
    `${contacts} contact${contacts !== 1 ? "s" : ""}`,
    email.length ? `email ${email.filter((t) => t.status === "completed").length}/${email.length}` : null,
    voice.length ? `voice ${voice.filter((t) => t.status === "completed").length}/${voice.length}` : null,
    call.length ? `calls ${call.filter((t) => t.status === "completed").length}/${call.length}` : null,
  ].filter(Boolean);
  return { line: `Outreach · ${parts.join(" · ")}`, running };
}

export default function WorkflowActivityLog({ workflow }: { workflow: WorkflowView }) {
  const headline = getWorkflowActivityHeadline(workflow);
  const outreach = scopedSummary(workflow.tasks);

  return (
    <div className="border border-gray-200 rounded-lg bg-gray-50/80 overflow-hidden shrink-0">
      <div className="px-3 py-2 border-b border-gray-200 flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Agent workflow</h2>
        <span className="text-xs text-gray-500 tabular-nums">
          {workflow.progress.completed}/{workflow.progress.total} tasks
        </span>
      </div>
      <div className="px-3 py-2 text-xs text-gray-700 font-medium border-b border-gray-100 bg-white">
        {headline}
      </div>
      <ul className="max-h-36 overflow-y-auto px-3 py-2 space-y-1.5 text-xs text-gray-600">
        {PIPELINE_GLOBAL.map((type) => {
          const task = globalTask(workflow.tasks, type);
          const status = task?.status ?? "pending";
          const label = TASK_LABELS[type];
          return (
            <li key={type} className="flex items-center gap-2 min-w-0">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot(status)}`} title={status} />
              <span className="flex-1 truncate">{label}</span>
              <span className="text-gray-400 shrink-0">{statusLabel(status)}</span>
            </li>
          );
        })}
        {outreach && (
          <li className="flex items-center gap-2 min-w-0 pt-1 border-t border-gray-100 mt-1">
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${outreach.running ? "bg-blue-500 animate-pulse" : "bg-gray-300"}`}
            />
            <span className="flex-1 truncate text-gray-700">{outreach.line}</span>
          </li>
        )}
      </ul>
    </div>
  );
}
