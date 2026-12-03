"use client";

import { defineConfig, defineSingleton } from "sanity";
import { structureTool } from "sanity/structure";
import { dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schema";

// Singletons: create-menu filtering, duplicate prevention and fixed ids are handled by Studio.
const SINGLETONS = ["homePage", "theoryOfChangePage", "siteSettings"].map((id) => defineSingleton({ documentId: id, schemaType: id }));

export default defineConfig({
  basePath: "/studio",
  title: "DAI-Africa",
  projectId,
  dataset,
  schema: { types: schemaTypes },
  document: { singletons: SINGLETONS },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .id("content")
          .title("Content")
          .items([
            ...SINGLETONS.map((d) => S.listItem().singleton(d.documentId)),
            S.divider(),
            S.documentTypeListItem("post").title("News & Insights"),
            S.documentTypeListItem("project").title("Projects"),
            S.documentTypeListItem("publication").title("Publications"),
            S.documentTypeListItem("teamMember").title("Team"),
          ]),
    }),
  ],
});
