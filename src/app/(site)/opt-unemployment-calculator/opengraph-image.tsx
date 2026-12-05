import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";
import { PUBLIC_TOOLS } from "@/lib/public-tools";

const tool = PUBLIC_TOOLS.unemployment;

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = tool.name;

export default function Image() {
  return ogImage({ title: tool.name, description: tool.og });
}
