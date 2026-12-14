import { cleanI983, I983_EDITION } from "@/lib/form-fill/i983";
import { prefillI983 } from "@/lib/form-fill/i983-prefill";
import { draftRoutes } from "@/lib/form-fill/draft-api";

/** The signed-in person's saved I-983 answers (GET, PUT, DELETE). See src/lib/form-fill/draft-api.ts. */
const routes = draftRoutes({ form: "i-983", edition: I983_EDITION, clean: cleanI983, prefill: prefillI983 });

export const GET = routes.GET;
export const PUT = routes.PUT;
export const DELETE = routes.DELETE;
