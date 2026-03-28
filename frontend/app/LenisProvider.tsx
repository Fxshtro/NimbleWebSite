"use client";

import type { PropsWithChildren } from "react";
import { ReactLenis } from "lenis/react";

export default function LenisProvider({ children }: PropsWithChildren) {
  return <ReactLenis root>{children}</ReactLenis>;
}

