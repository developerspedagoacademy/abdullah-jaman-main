import { logoMark } from "@/lib/logo-mark";

// 192px: Google wants a square icon in multiples of 48px, and this one
// doubles as the home-screen icon in the manifest.
export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function Icon() {
  return logoMark(size.width);
}
