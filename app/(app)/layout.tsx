import { AppChrome } from "@/components/shell/app-chrome";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { dateKeyShanghai } from "@/lib/utils";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const latest = await prisma.session.findFirst({
    where: { userId: user.id, status: "completed" },
    orderBy: { startedAt: "desc" },
    select: { startedAt: true },
  });
  const todayTrained = latest ? dateKeyShanghai(latest.startedAt) === dateKeyShanghai(new Date()) : false;

  return (
    <AppChrome
      user={{ name: user.name, email: user.email, streak: user.streak, avatarSeed: user.avatarSeed, todayTrained }}
    >
      {children}
    </AppChrome>
  );
}
