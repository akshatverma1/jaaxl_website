import { revalidatePath, revalidateTag } from 'next/cache';
import { PROJECTS_TAG } from '@/lib/projects';

/** Refresh every public page that lists projects after an admin edit. */
export function revalidateProjects() {
  revalidateTag(PROJECTS_TAG, { expire: 0 });
  revalidatePath('/', 'layout');
}
