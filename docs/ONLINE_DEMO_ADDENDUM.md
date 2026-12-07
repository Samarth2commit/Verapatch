# Online demo addendum

The user requested this extension after the original local-only build spec.
Where the two conflict, this newer request controls the demo scope.

## Outcome

- Anyone can view a public, sanitized demonstration.
- Only explicitly approved people can start runs or submit local demo reviews.
- An authorized run should execute real Semgrep and Trivy scans, request a real
  AI patch, execute independent validation on the fixed sample, and show a PR
  preview. Any unavailable or replayed step must be labeled and cannot count
  as live evidence. There is no automatic merge or provider PR write.
- Use free tiers where feasible, with explicit limits; do not assume a free
  service is unlimited or add paid resources without the user's approval.

## Proposed boundary — decisions still open

1. A public frontend presents only curated sample information and public-safe
   results. Public read access grants no write, job, model or runner authority.
2. A server-side authentication and authorization layer checks every mutation,
   CSRF protection, approved identity, rate and concurrency limits. A GitHub
   sign-in plus an account allowlist is a proposed default pending the user's
   choice. Browser-only hiding of buttons is not authorization.
3. A separate ephemeral worker executes only a pinned sample revision, with no
   user-provided repository, shell command, production credential or Docker
   socket inside its validation container. Real scanner rules and databases
   must be pinned and their origin/coverage recorded. Validation and model
   output remain tied to exact base and candidate revisions.
4. A durable, access-controlled store records jobs and evidence. Public output
   must be sanitized; private operator logs and secrets are never public.
5. The real model's location and provider are **not yet selected**. The local
   Ollama installation is an option for a controlled worker, but two live
   attempts have not produced an accepted patch. A public service must not
   silently forward code or depend on an unapproved paid provider.

Do **not** expose the current loopback-only API, local Docker socket, Ollama
port or a developer's workstation directly to the internet. It has no online
identity or authorization boundary. Design and test the public boundary first.

## Free-tier research, checked 7 December 2026

- [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions):
  standard hosted runners are free for public repositories; private repositories
  draw from the owner's included compute and storage allowances. Usage beyond
  the allowance can be charged if billing is enabled. The project fork is
  private; do not make it public or enable billing without authorization.
- [Render free services](https://render.com/docs/free): free web services can
  spin down and their local filesystem is ephemeral, so the existing SQLite
  file alone cannot provide durable online job history.
- [Vercel Hobby](https://vercel.com/docs/plans/hobby) is intended for personal,
  non-commercial use and has usage limits; confirm suitability for this team's
  demo before choosing it. A web frontend host alone is not an isolated worker.
- [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/) can connect an
  origin without a public IP, but a tunnel does not by itself provide the
  application's authorization, job isolation or uptime. Do not create one
  until the authenticated architecture and operator have been approved.

## Open inputs

- Which identities may run the demo and which sign-in method should be used?
- Which hosting accounts or existing domain can the team use?
- Where will the real model run, and what free-tier availability is acceptable?
- Which versioned scanner rules/database, worker image and durable database
  can the team prepare and verify within the free budget?
- Is an intermittent demo acceptable, or must it run independently of a
  developer's laptop? Record the answer before selecting infrastructure.
