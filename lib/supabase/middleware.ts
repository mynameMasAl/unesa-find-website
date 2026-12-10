import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const USER_PATHS = ["/lapor", "/klaim", "/riwayat", "/notifikasi", "/akun", "/laporan"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const path = request.nextUrl.pathname;
  const isUserPath = USER_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
  const isSecurity = path === "/security" || path.startsWith("/security/");
  const isAdmin = path === "/admin" || path.startsWith("/admin/");
  const isLogin = path === "/login" || path === "/daftar";

  // Public routes: jangan panggil Supabase sama sekali.
  if (!isUserPath && !isSecurity && !isAdmin && !isLogin) {
    return response;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // getSession() membaca cookie dan hanya melakukan refresh bila token kedaluwarsa.
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user;

  // Halaman user dilindungi oleh layout/page masing-masing; middleware hanya refresh sesi.
  if (isUserPath) {
    return response;
  }

  if (!user) {
    if (isSecurity || isAdmin) {
      const redirect = request.nextUrl.clone();
      redirect.pathname = "/login";
      redirect.searchParams.set("next", path + (request.nextUrl.search || ""));
      return NextResponse.redirect(redirect);
    }
    return response;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const role = profile?.role;

  if (isLogin) {
    const redirect = request.nextUrl.clone();
    redirect.pathname =
      role === "admin" ? "/admin" : role === "security" ? "/security" : "/";
    redirect.search = "";
    return NextResponse.redirect(redirect);
  }

  if ((isSecurity || isAdmin) && !role) {
    const redirect = request.nextUrl.clone();
    redirect.pathname = "/akses-ditolak";
    return NextResponse.redirect(redirect);
  }

  if (isAdmin && role !== "admin") {
    const redirect = request.nextUrl.clone();
    redirect.pathname = "/akses-ditolak";
    return NextResponse.redirect(redirect);
  }

  if (isSecurity && !["security", "admin"].includes(role ?? "")) {
    const redirect = request.nextUrl.clone();
    redirect.pathname = "/akses-ditolak";
    return NextResponse.redirect(redirect);
  }

  return response;
}
