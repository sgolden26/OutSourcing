import { useEffect, useState, useRef, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { getWorkflow, confirmIdea } from "../api.ts";
import type {
  WorkflowView as WorkflowViewType,
  IdeaConfirmationOutput,
  MarketResearchOutput,
  ContactOutput,
  TaskStatus,
} from "@valid8/shared";
import Clarification from "../components/Clarification.tsx";
import HomeButton from "../components/HomeButton.tsx";
import OutreachPanel from "../components/OutreachPanel.tsx";
import WorkflowActivityLog from "../components/WorkflowActivityLog.tsx";
import MarketResearchPanel from "../components/MarketResearchPanel.tsx";

// ---------------------------------------------------------------------------
// Data extraction helpers — pull structured data from raw task outputs.
// ---------------------------------------------------------------------------

function taskStatus(workflow: WorkflowViewType, type: string): TaskStatus {
  return (workflow.tasks.find((t) => t.type === type)?.status ?? "pending") as TaskStatus;
}

function extractContacts(workflow: WorkflowViewType): ContactOutput["contacts"] {
  const discovery = workflow.tasks.find(
    (t) => t.type === "contact_discovery" && t.status === "completed",
  );
  if (!discovery?.output) return [];
  return (discovery.output as ContactOutput).contacts;
}

function extractResearch(workflow: WorkflowViewType): MarketResearchOutput | null {
  const task = workflow.tasks.find(
    (t) => t.type === "market_research" && t.status === "completed",
  );
  return task?.output ? (task.output as MarketResearchOutput) : null;
}

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------

export default function WorkflowView() {
  const { id } = useParams<{ id: string }>();
  const [workflow, setWorkflow] = useState<WorkflowViewType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(null);

  useEffect(() => {
    if (!id) return;
    getWorkflow(id)
      .then(setWorkflow)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
    intervalRef.current = setInterval(() => getWorkflow(id).then(setWorkflow), 3000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [id]);

  useEffect(() => {
    if (workflow && (workflow.status === "completed" || workflow.status === "failed")) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  }, [workflow?.status]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-sm text-gray-400">
        Loading...
      </div>
    );
  }

  if (error || !workflow) {
    return (
      <div className="flex items-center justify-center h-full text-sm">
        <span className="text-red-600">{error ?? "Not found"}</span>
        <span className="mx-2">&mdash;</span>
        <Link to="/" className="text-blue-600 hover:text-blue-800">
          back
        </Link>
      </div>
    );
  }

  const confirmTask = workflow.tasks.find((t) => t.type === "idea_confirmation");
  const needsConfirmation = confirmTask?.status === "waiting_for_input";

  if (needsConfirmation && confirmTask?.output) {
    return (
      <Clarification
        ideaText={workflow.ideaText}
        confirmation={confirmTask.output as IdeaConfirmationOutput}
        onConfirm={async () => {
          if (id) {
            await confirmIdea(id, true);
            getWorkflow(id).then(setWorkflow);
          }
        }}
        onRevise={async (r) => {
          if (id) {
            await confirmIdea(id, false, r);
            getWorkflow(id).then(setWorkflow);
          }
        }}
      />
    );
  }

  return <Dashboard workflow={workflow} />;
}

// ---------------------------------------------------------------------------
// Dashboard — the 4-panel layout
// ---------------------------------------------------------------------------

function Dashboard({ workflow }: { workflow: WorkflowViewType }) {
  const contacts = useMemo(() => extractContacts(workflow), [workflow]);
  const research = extractResearch(workflow);
  const researchStatus = taskStatus(workflow, "market_research");

  return (
    <div className="h-full flex flex-col p-4 gap-3">
      <div className="flex items-start justify-between gap-4 shrink-0">
        <h1 className="text-lg font-semibold text-gray-900 truncate flex-1 min-w-0">
          {workflow.ideaText}
        </h1>
        <HomeButton />
      </div>

      <WorkflowActivityLog workflow={workflow} />

      <div className="flex-1 grid grid-cols-2 gap-3 min-h-0">
        <div className="min-h-0">
          <OutreachPanel contacts={contacts} workflow={workflow} />
        </div>
        <div className="min-h-0">
          <MarketResearchPanel research={research} status={researchStatus} />
        </div>
      </div>
    </div>
  );
}
