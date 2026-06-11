import type { TaskHandler } from "../engine/types.js";
import type { PersonaOutput, ContactOutput, IdeaConfirmationOutput } from "@valid8/shared";
import { enrichContactChannels } from "../services/contact-enrichment.js";
import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";

interface Input {
  idea: string;
  personas: PersonaOutput;
}

export const contactDiscoveryHandler: TaskHandler<Input, ContactOutput> = {
  type: "contact_discovery",
  dependencies: [{ kind: "after", taskType: "persona_identification" }],
  resolveInput: (ctx) => {
    const confirmation = ctx.getTaskOutput("idea_confirmation") as IdeaConfirmationOutput;
    return {
      idea: confirmation.summary,
      personas: ctx.getTaskOutput("persona_identification") as PersonaOutput,
    };
  },
  execute: async (input, ctx) => {
    if (input.personas.personas.length === 0) {
      throw new Error(
        "Contact discovery needs at least one persona — persona_identification returned no personas."
      );
    }

    const contacts: ContactOutput["contacts"] = [];

    // Check if manual contacts were already added to the DB
    const existingContacts = await db
      .select()
      .from(schema.contacts)
      .where(
        eq(schema.contacts.workflowId, ctx.workflowId)
      );

    if (existingContacts.length > 0) {
      // Use manually added contacts
      for (const c of existingContacts) {
        contacts.push({
          id: c.id,
          name: c.name,
          email: c.email,
          company: c.company,
          role: c.role,
          personaId: c.personaId ?? input.personas.personas[0]?.id ?? "",
          linkedinUrl: c.linkedinUrl ?? undefined,
        });
      }
    } else {
      const seenLinkedIn = new Set<string>();
      let contactIndex = 0;

      for (const persona of input.personas.personas) {
        for (const company of persona.companies.slice(0, 2)) {
          const discovered = await enrichContactChannels(
            { personaTitle: persona.title, company },
            contactIndex++
          );

          const linkedinUrl = discovered.linkedinUrl?.split("?")[0];
          if (linkedinUrl && seenLinkedIn.has(linkedinUrl)) continue;
          if (linkedinUrl) seenLinkedIn.add(linkedinUrl);

          const contactId = nanoid();
          contacts.push({
            id: contactId,
            name: discovered.fullName,
            email: discovered.email ?? "",
            company,
            role: persona.title,
            personaId: persona.id,
            linkedinUrl,
            discovery: discovered,
          });
        }
      }

      if (contacts.length > 0) {
        await db.insert(schema.contacts).values(
          contacts.map((c) => ({
            id: c.id,
            workflowId: ctx.workflowId,
            name: c.name,
            email: c.email,
            company: c.company,
            role: c.role,
            linkedinUrl: c.linkedinUrl ?? null,
          }))
        );
      }
    }

    return { contacts };
  },
};
