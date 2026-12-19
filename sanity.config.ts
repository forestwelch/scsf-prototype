"use client";

/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `/app/studio/[[...tool]]/page.tsx` route
 */

import { defineConfig, type useInitialValueResolverContext } from "sanity";
import {media} from "sanity-plugin-media";
import { structureTool } from "sanity/structure";

// Go to https://www.sanity.io/docs/api-versioning to learn how API versioning works
import { apiVersion, dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemaTypes";
import {StudioSessionHint} from './sanity/components/StudioSessionHint';
import {visualEditing} from './sanity/presentation';
import { structure } from "./sanity/structure";
import {getSitePageDefaults} from './lib/site-page-defaults';
import type {SiteSettings} from './lib/sanity.queries';
import {disableNoopPublish} from "./sanity/document-actions";

export default defineConfig({
  basePath: "/studio",
  projectId,
  dataset,
  studio: {components: {layout: StudioSessionHint}},
  // Add and edit the content schema in the './sanity/schemaTypes' folder
  schema: {
    types: schemaTypes,
    templates: (prev) => [
      ...prev,
      {
        id: 'sitePageWithRoute',
        title: 'Website page',
        schemaType: 'sitePage',
        parameters: [{name: 'route', type: 'string'}, {name: 'title', type: 'string'}],
        value: async (params: {route: string; title: string}, context: ReturnType<typeof useInitialValueResolverContext>) => {
          const settings = await context.getClient({apiVersion}).fetch<SiteSettings | null>(
            '*[_type == "siteSettings"][0]', {}, {perspective: 'published'},
          );
          return getSitePageDefaults(params.route, params.title, settings ?? {});
        },
      },
    ],
  },
  plugins: [
    structureTool({ structure }),
    visualEditing,
    media(),
  ],
  tools: (tools) => tools.map((tool) => tool.name === "media" ? {...tool, title: "Image library"} : tool),
  form: {
    image: {
      assetSources: (sources) => {
        const library = sources.find((source) => source.name === "media");
        return library ? [{...library, title: "Image library"}] : sources;
      },
    },
  },
  // Vision and the duplicate management tables are intentionally omitted from
  // the editor navigation. Everyday editing and spreadsheet import now live
  // under Structure, where content is organized by task.
  document: {
    actions: (prev, context) => {
      const pageActions = context.schemaType === 'sitePage'
        ? prev.filter((action) => action.action !== 'delete' && action.action !== 'duplicate')
        : prev
      return pageActions.map((action) =>
        action.action === 'publish' ? disableNoopPublish(action) : action
      )
    },
  },
});
