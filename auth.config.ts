import type { NextAuthConfig } from 'next-auth';

const PROTECTED_PREFIXES = ['/dashboard'];

export const authConfig = {
    pages: { signIn: '/login' },
    session: { strategy: 'jwt' },
    providers: [],
    callbacks: {
        authorized({ auth, request }) {
            const isLoggedIn = Boolean(auth?.user);
            const { pathname } = request.nextUrl;

            const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
            const isAuthPage = pathname === '/login' || pathname === '/register';

            if (isProtected) return isLoggedIn;

            if (isAuthPage && isLoggedIn) {
                return Response.redirect(new URL('/dashboard', request.nextUrl));
            }

            return true;
        },
        jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.role = user.role ?? 'Developer';
            }
            return token;
        },
        session({ session, token }) {
            if (typeof token.id === 'string') {
                session.user.id = token.id;
            }
            session.user.role = typeof token.role === 'string' ? token.role : 'Developer';
            return session;
        },
    },
} satisfies NextAuthConfig;