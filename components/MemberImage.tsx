import { WebsiteMember } from "lib/members";

interface Props {
  member: WebsiteMember;
  size: number;
  className?: string;
}

// The image proxy already returns a small WebP that the CDN caches, so the
// picture bypasses next/image: every next/image view is a paid Image
// Optimization cache read on Vercel.
export const MemberImage = ({ member, size, className }: Props) => (
  // eslint-disable-next-line @next/next/no-img-element -- see above
  <img
    src={`/api/get-easyverein-image?url=${encodeURIComponent(
      member.profilePicture,
    )}`}
    alt={member.name}
    width={size}
    height={size}
    loading="lazy"
    decoding="async"
    style={{ color: "transparent" }}
    className={className}
  />
);
