import { createNavigation } from "next-intl/navigation";

import { routing } from "./routing";

/** Link, redirect y hooks que agregan /en cuando corresponde (español sin prefijo). */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
