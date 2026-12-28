export type TeamAccent = "vermilion" | "pink" | "blue";

export interface TeamMember {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  /**
   * Image path under /public.
   * Swapping an illustrated avatar for a real photo is a one-line change here
   * (e.g. "/team/alisha-avatar.png" -> "/team/alisha.jpg").
   */
  readonly image: string;
  readonly alt: string;
  readonly accent: TeamAccent;
}

export interface FutureMemberSlot {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
}

export function isAvatarPlaceholder(imagePath: string): boolean {
  return imagePath.includes("-avatar.");
}

export const TEAM_MEMBERS: readonly TeamMember[] = [
  {
    id: "mohasin-bagwan",
    name: "Mohasin Bagwan",
    role: "Founder",
    image: "/team/mohasin.jpg",
    alt: "Portrait of Mohasin Bagwan, Founder at Bawaal Media",
    accent: "vermilion",
  },
  {
    id: "alisha",
    name: "Alisha",
    role: "Strategic Planner & Content Head",
    image: "/team/alisha.jpg",
    alt: "Portrait of Alisha, Strategic Planner & Content Head at Bawaal Media",
    accent: "pink",
  },
  {
    id: "ajim-rangrej",
    name: "Ajim Rangrej",
    role: "Visual Artist",
    image: "/team/ajim.jpg",
    alt: "Portrait of Ajim Rangrej, Visual Artist at Bawaal Media",
    accent: "blue",
  },
  {
    id: "rehan-bagwan",
    name: "Rehan Bagwan",
    role: "Operations Manager",
    image: "/team/rehan.jpg",
    alt: "Portrait of Rehan Bagwan, Operations Manager at Bawaal Media",
    accent: "vermilion",
  },
  {
    id: "satyam-tiwari",
    name: "Satyam Tiwari",
    role: "Developer",
    image: "/team/satyam.jpg",
    alt: "Portrait of Satyam Tiwari, Developer at Bawaal Media",
    accent: "pink",
  },
  {
    id: "ayesha-pathan",
    name: "Ayesha Pathan",
    role: "Digital Marketing Executive",
    image: "/team/ayesha.jpg",
    alt: "Portrait of Ayesha Pathan, Digital Marketing Executive at Bawaal Media",
    accent: "blue",
  },
  {
    id: "vaishnavi",
    name: "Vaishnavi",
    role: "",
    image: "/team/vaishnavi.jpg",
    alt: "Portrait of Vaishnavi at Bawaal Media",
    accent: "vermilion",
  },
] as const;

export const FUTURE_MEMBER_SLOT: FutureMemberSlot = {
  id: "future-member",
  title: "Future member",
  subtitle: "Joining soon",
} as const;
