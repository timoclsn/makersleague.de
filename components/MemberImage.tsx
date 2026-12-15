import { WebsiteMember } from "lib/members";
import { getBaseUrl, isProductionDeployment } from "lib/utils";
import { getImageProps } from "next/image";

// easyVerein stores profile pictures at 300x300 px, so every larger
// transformation returns the same pixels. Requesting one fixed size keeps it at
// one image optimization transformation per member instead of four.
const SOURCE_SIZE = 300;

interface Props {
  member: WebsiteMember;
  size: number;
  className?: string;
}

export const MemberImage = ({ member, size, className }: Props) => {
  const {
    props: { srcSet: _srcSet, ...props },
  } = getImageProps({
    src: `${getBaseUrl()}/api/get-easyverein-image?url=${encodeURIComponent(
      member.profilePicture,
    )}`,
    alt: member.name,
    width: SOURCE_SIZE,
    height: SOURCE_SIZE,
    unoptimized: !isProductionDeployment,
    quality: 100,
  });

  return (
    // eslint-disable-next-line @next/next/no-img-element -- next/image would add a srcset with more sizes of the same 300 px source
    <img
      {...props}
      alt={member.name}
      width={size}
      height={size}
      className={className}
    />
  );
};
