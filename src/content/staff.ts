import { SITE } from "@/lib/site";

// The departments shown on the Staff page, in order. The people in each one
// are managed in the staff tools and stored in the database.
export type StaffDepartment = { name: string; description: string };

export const STAFF_DEPARTMENTS: StaffDepartment[] = [
  {
    name: "Leadership",
    description: `Set the direction for ${SITE.name} and look after every team below.`,
  },
  {
    name: "Moderators",
    description: "Keep conversations fair, safe and on topic across the community.",
  },
  {
    name: "Post Approvers",
    description: "Review hiring and for-hire posts so the listings members see are real and useful.",
  },
  {
    name: "Community Organizers",
    description: "Plan game jams, showcases and events that give members reasons to build together.",
  },
  {
    name: "Helpers",
    description: "Answer questions, point members to the right place and help newcomers settle in.",
  },
];
