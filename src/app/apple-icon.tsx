import { logoMark } from "@/lib/logo-mark";

/** The iOS home-screen icon, at Apple's 180px. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";
 
export default function AppleIcon() {
  return logoMark(size.width);
}
