import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { writePortfolioText } from "./ai-writer.server";
import { aiWriteInputSchema } from "./portfolio-schema";

// Signed-in members only: every call spends the site's AI allowance.
export const writePortfolioTextFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => aiWriteInputSchema.parse(d))
  .handler(async ({ data }) => writePortfolioText(data));
