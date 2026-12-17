"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { signUpAction, type AuthState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signUpAction, {});
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("mahasiswa");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#f2c9c9] bg-redLight px-4 py-3 text-[13px] text-red">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      ) : null}
      {state.message ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#c8e9d8] bg-greenLight px-4 py-3 text-[13px] text-green">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </div>
      ) : null}

      <div>
        <label className="label" htmlFor="full_name">Nama lengkap<span className="text-red">*</span></label>
        <input
          id="full_name"
          name="full_name"
          required
          className="input-base"
          placeholder="Nama sesuai KTM"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
      </div>
      <div>
        <label className="label" htmlFor="email">Email kampus<span className="text-red">*</span></label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="input-base"
          placeholder="nama@mhs.unesa.ac.id"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <p className="mt-1.5 text-[12px] text-muted">Hanya email @unesa.ac.id atau @mhs.unesa.ac.id.</p>
      </div>
      <div>
        <label className="label" htmlFor="role">Peran<span className="text-red">*</span></label>
        <Select id="role" name="role" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="mahasiswa">Mahasiswa</option>
          <option value="dosen">Dosen</option>
          <option value="staf">Staf / Tendik</option>
        </Select>
        <p className="mt-1.5 text-[12px] text-muted">Peran Security dan Admin diberikan oleh pengelola kampus.</p>
      </div>
      <div>
        <label className="label" htmlFor="password">Kata sandi<span className="text-red">*</span></label>
        <input
          id="password"
          name="password"
          type="password"
          minLength={8}
          required
          className="input-base"
          placeholder="Minimal 8 karakter"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <label className="flex items-start gap-2.5 text-[12px] leading-relaxed text-muted">
        <input
          type="checkbox"
          required
          className="mt-0.5 h-4 w-4 accent-primary"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
        />
        <span>
          Saya menyetujui data saya diproses untuk layanan ini sesuai Kebijakan Privasi kampus dan
          UU No. 27/2022.
        </span>
      </label>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Buat akun
      </Button>

      <p className="text-center text-[13px] text-muted">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">Masuk</Link>
      </p>
    </form>
  );
}
