import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/auth/signin", // <-- Обновили путь здесь
  },
});

export const config = {
  matcher: [
    // Добавили /auth в исключения, чтобы роуты /auth/signin и /auth/register были открыты
    "/((?!api/auth|_next/static|_next/image|favicon.ico|auth).*)" 
  ],
};