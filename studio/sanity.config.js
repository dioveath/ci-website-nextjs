import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';

import { schemaTypes, contentSchemaTypes } from './schemaTypes';
import { structure } from './structure';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'replace-with-project-id';

export default defineConfig([
  {
    name: 'charicha',
    title: 'Website',
    basePath: '/website',
    projectId,
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
    plugins: [structureTool({ structure }), visionTool()],
    schema: { types: schemaTypes },
  },
  {
    name: 'course-content',
    title: 'Course content (private)',
    basePath: '/course-content',
    projectId,
    dataset: process.env.SANITY_STUDIO_CONTENT_DATASET || 'course-content',
    plugins: [structureTool(), visionTool()],
    schema: { types: contentSchemaTypes },
  },
]);
