import { SITE } from "@/lib/site";

export const PREMIUM_PERKS: { group: string; items: { label: string; free: boolean; premium: boolean }[] }[] = [
  {
    group: "On the site",
    items: [
      { label: "Publish a portfolio with projects, skills and links", free: true, premium: true },
      { label: "Appear on the leaderboard", free: true, premium: true },
    ],
  },
  {
    group: "In Discord",
    items: [
      { label: "Access to hiring and for-hire channels", free: true, premium: true },
      { label: "Coloured Premium role", free: false, premium: true },
      { label: "Member-only channels", free: false, premium: true },
      { label: "Post images, links and embeds in chat", free: false, premium: true },
    ],
  },
  {
    group: "In the community",
    items: [
      { label: "Join game jams and events", free: true, premium: true },
      { label: "Vote on changes to the community", free: false, premium: true },
      { label: "Helps fund jam prizes and events", free: false, premium: true },
    ],
  },
];

export const PREMIUM_FAQ: { q: string; a: string }[] = [
  {
    q: "When can I get Premium?",
    a: "Premium isn't on sale yet. Join the Discord and you'll hear about it there first.",
  },
  {
    q: "Where will the money go?",
    a: `Back into the community: game jam prizes, events and the cost of running ${SITE.name}.`,
  },
  {
    q: "Do I need Premium to post a portfolio?",
    a: "No. Portfolios, the leaderboard and the community itself are free for every member.",
  },
];
