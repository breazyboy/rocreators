// Sample roster shown until the real staff list replaces it.
export type StaffMember = { name: string; handle?: string; role: string; avatarUrl?: string };
export type StaffDepartment = { name: string; description: string; members: StaffMember[] };

export const STAFF_DEPARTMENTS: StaffDepartment[] = [
  {
    name: "Leadership",
    description: "Set the direction for RoCreators and look after every team below.",
    members: [
      { name: "Ravenhall", handle: "ravenhall", role: "Community Owner" },
      { name: "Tamsin", handle: "tamsin.dev", role: "Community Manager" },
      { name: "Ibarra", handle: "ibarra", role: "Head Administrator" },
    ],
  },
  {
    name: "Moderators",
    description: "Keep conversations fair, safe and on topic across the community.",
    members: [
      { name: "Castellane", handle: "castellane", role: "Head Moderator" },
      { name: "Wren", handle: "wrenbuilds", role: "Senior Moderator" },
      { name: "Dmitri", handle: "dmitri_lua", role: "Moderator" },
      { name: "Sable", handle: "sablevfx", role: "Moderator" },
      { name: "Finch", role: "Trial Moderator" },
    ],
  },
  {
    name: "Post Approvers",
    description: "Review hiring and for-hire posts so the listings members see are real and useful.",
    members: [
      { name: "Halloran", handle: "halloran", role: "Head Post Approver" },
      { name: "Priya", handle: "priya.ui", role: "Post Approver" },
      { name: "Bexley", role: "Trial Post Approver" },
    ],
  },
  {
    name: "Community Organizers",
    description: "Plan game jams, showcases and events that give members reasons to build together.",
    members: [
      { name: "Lucero", handle: "lucero", role: "Head Community Organizer" },
      { name: "Anselm", handle: "anselm_anim", role: "Community Organizer" },
    ],
  },
  {
    name: "Helpers",
    description: "Answer questions, point members to the right place and help newcomers settle in.",
    members: [
      { name: "Odalys", handle: "odalys", role: "Head Helper" },
      { name: "Kit", handle: "kit.scripts", role: "Helper" },
      { name: "Marlowe", role: "Helper" },
    ],
  },
];
