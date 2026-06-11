import type { TaskHandler } from "../engine/types.js";
import { generatePersonalizedPageHtml } from "../services/ai.js";
import type { ContactOutput } from "@valid8/shared";
import { nanoid } from "nanoid";
import { db, schema } from "../db/index.js";

const BASE_URL = (process.env.BASE_URL ?? `http://localhost:${process.env.PORT || 3000}`).replace(
  /\/+$/,
  "",
);

interface Input {
  base: { pageId: string; url: string; html: string };
  contact: ContactOutput["contacts"][number];
}

interface Output {
  variantId: string;
  url: string;
}

export const personalizePageHandler: TaskHandler<Input, Output> = {
  type: "personalize_page",
  dependencies: [
    { kind: "after", taskType: "base_landing_page" },
    { kind: "after", taskType: "contact_discovery" },
  ],
  resolveInput: (ctx) => {
    const base = ctx.getTaskOutput("base_landing_page") as {
      pageId: string;
      url: string;
      html: string;
    };
    const contact = ctx.requireScopedContact() as ContactOutput["contacts"][number];
    return { base, contact };
  },
  execute: async (input, ctx) => {
    const html = await generatePersonalizedPageHtml(input.base.html, {
      name: input.contact.name,
      company: input.contact.company,
      role: input.contact.role,
    });

    const variantId = nanoid();
    const url = `${BASE_URL}/p/${variantId}`;

    await db.insert(schema.landingPageVariants).values({
      id: variantId,
      workflowId: ctx.workflowId,
      contactId: input.contact.id,
      basePageId: input.base.pageId,
      html,
      url,
    });

    return { variantId, url };
  },
};
