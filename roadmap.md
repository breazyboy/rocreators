# Roadmap

## Waiting on the owner
- Real staff roster and pictures. The names on the Staff page are samples (`src/content/staff.ts`).
- Real member quotes. The three on the home page are samples (`src/content/testimonials.ts`).
- Premium: the real perks and, once it goes on sale, the price. The page says "coming soon" and lists assumed perks (`src/content/premium.ts`).
- Community page: confirm the activities and hiring process it describes match the real community.

## In progress (paused: credits ran out)
- Done, not yet checked in a browser: homepage in the rodevs.com layout with live Discord count and featured creators; Staff page reads the staff list from the database; AI writer buttons for About me and Experience; staff notices on the member dashboard.
- Server side done, no screen yet: staff tools (`src/lib/staff.functions.ts`): warn, hide, restore, delete, ban, lift ban, feature, edit staff list, owner gives staff access. Needs the `/staff-tools` page and a header link for staff.
- Not started: `/rules`, `/privacy`, `/terms` pages and footer links; tests for the moderation reason rule and AI notes rule; AGENTS.md rules for staff actions and the AI writer.
- The Discord invite expires on 26 Dec 2026; ask the owner for a permanent one.

## Not built yet
- Reviews and ratings on portfolios.
- Tools for staff to review, hide or remove portfolios, and to edit the staff list without a code change.
- Leaderboard based on Discord activity; it currently ranks by portfolio content.
- Privacy policy and terms pages.

## Discord and Roblox verification (requested 18 Dec 2026, brief in the uploaded "Discord Roblox Verification" file)
- Discord bot connection "ijava's Discord" (bot "RoCreators") is linked, but the bot is in no server yet. Waiting on the owner to add it to "RoCreators - Roblox Developers" with Manage Roles and to place its role above Verified and Unverified.
- Waiting on the owner: Discord application Client ID and Client Secret for member Discord login (ask with the secure form once the callback address exists), and how new joiners get the Unverified role (the site cannot listen for joins live).
- Not started: verification page (Discord login, Roblox profile phrase check, role swap, success screen), tables for links and attempt log.

## Current marketplace completion
- In progress: Roblox account phrase check, game ownership, selling/editing, browse and listing pages.
- In progress: offers, private messages, saves, reports, notifications and independently checked transfer confirmations.
- In progress: marketplace staff review, suspension and dispute controls; site navigation and new uploaded logo.
- In progress: validation tests, browser checks and final verification.
