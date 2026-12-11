"use client";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes, singletons } from "./src/sanity/schemas";
import { dataset, projectId } from "./src/sanity/env";

const singletonTypes = new Set<string>(singletons.map((s) => s.type));

export default defineConfig({
  name: "discovery",
  title: "Discovery Aerospace",
  basePath: "/admin",
  projectId,
  dataset,
  plugins: [
    structureTool({
      // A fixed list of pages: the Director edits them, never creates or deletes them.
      structure: (S) =>
        S.list()
          .title("Website")
          .items(singletons.map((s) => S.listItem().id(s.id).title(s.title).child(S.document().schemaType(s.type).documentId(s.id)))),
    }),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter((t) => !singletonTypes.has(t.schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      singletonTypes.has(schemaType)
        ? actions.filter((a) => a.action && ["publish", "discardChanges", "restore"].includes(a.action))
        : actions,
  },
});
