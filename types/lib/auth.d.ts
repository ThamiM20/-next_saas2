import { AuthUser } from '@/lib/auth/options';

declare module '@/lib/auth' {
  export const auth: () => Promise<{ user: AuthUser | null }>;
  export const handlers: any;
  export const signIn: any;
  export const signOut: any;
  export default any;
}
