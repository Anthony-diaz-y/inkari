import { verifySession } from "../dal/dal";

export async function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await verifySession();

  return <>{children}</>;
}
