import {
  createClient as baseCreateClient,
  type ClientConfig,
} from '@prismicio/client';
import { z } from 'zod';

import config from '../prismic.config.json';

export const repositoryName = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]*$/)
  .parse(process.env.PRISMIC_REPOSITORY?.trim() || config.repositoryName);

export function createClient(options: ClientConfig = {}) {
  return baseCreateClient(repositoryName, {
    routes: config.routes,
    accessToken: process.env.PRISMIC_ACCESS_TOKEN || undefined,
    fetchOptions: { cache: 'no-store', signal: AbortSignal.timeout(12000) },
    ...options,
  });
}
