import { AppChrome } from "@/components/shell/app-chrome";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <AppChrome
      user={{ name: user.name, email: user.email, streak: user.streak, avatarSeed: user.avatarSeed }}
    >
      {children}
    </AppChrome>
  );
}
