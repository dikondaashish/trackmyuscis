import { cleanI765, I765_EDITION } from "@/lib/form-fill/i765";
import { prefillI765 } from "@/lib/form-fill/i765-prefill";
import { draftRoutes } from "@/lib/form-fill/draft-api";

/** The signed-in person's saved I-765 answers (GET, PUT, DELETE). See src/lib/form-fill/draft-api.ts. */
const routes = draftRoutes({ form: "i-765", edition: I765_EDITION, clean: cleanI765, prefill: prefillI765 });

export const GET = routes.GET;
export const PUT = routes.PUT;
export const DELETE = routes.DELETE;
