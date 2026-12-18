CREATE TABLE public.discord_verifications (
  discord_id text PRIMARY KEY,
  discord_username text NOT NULL,
  roblox_id bigint NOT NULL UNIQUE,
  roblox_username text NOT NULL,
  verified_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.discord_verifications TO service_role;
ALTER TABLE public.discord_verifications ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.verification_challenges (
  discord_id text PRIMARY KEY,
  roblox_id bigint NOT NULL,
  roblox_username text NOT NULL,
  phrase text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.verification_challenges TO service_role;
ALTER TABLE public.verification_challenges ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.verification_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  discord_id text NOT NULL,
  roblox_id bigint,
  outcome text NOT NULL,
  detail text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX verification_attempts_discord_created_idx ON public.verification_attempts (discord_id, created_at DESC);
GRANT ALL ON public.verification_attempts TO service_role;
ALTER TABLE public.verification_attempts ENABLE ROW LEVEL SECURITY;