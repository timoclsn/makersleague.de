import { WebsiteMember } from "lib/members";

interface Props {
  member: WebsiteMember;
  size: number;
  className?: string;
}

export const MemberImage = ({ member, size, className }: Props) => (
  // The image proxy already returns a small WebP that the CDN caches. Every
  // next/image view would be a paid Image Optimization cache read on Vercel.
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
