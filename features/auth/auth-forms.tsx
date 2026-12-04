"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, Loader2, LockKeyhole, Mail, UserRound } from "lucide-react";
import { loginAction, registerAction, type AuthState } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="mt-1 w-full" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {pending ? "正在进入…" : label}
      {!pending ? <ArrowRight className="h-4 w-4" /> : null}
    </Button>
  );
}

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <p className="mt-1.5 text-[12px] text-danger">{messages[0]}</p>;
}

function PasswordInput({ name, placeholder }: { name: string; placeholder: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        id={name}
        name={name}
        type={show ? "text" : "password"}
        autoComplete={name === "password" ? "current-password" : "new-password"}
        placeholder={placeholder}
        className="input-base pl-11 pr-11"
        required
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? "隐藏密码" : "显示密码"}
        className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-white/70 hover:text-ink"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function LoginForm() {
  const [state, formAction] = useActionState<AuthState, FormData>(loginAction, null);
  return (
    <form action={formAction} className="space-y-4">
      {state?.error ? (
        <div role="alert" className="rounded-inner border border-danger/20 bg-danger/8 px-4 py-3 text-[13px] text-danger">
          {state.error}
        </div>
      ) : null}
      <div>
        <label htmlFor="email" className="mb-1.5 block text-[12.5px] text-muted">
          邮箱
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="input-base pl-11"
            required
          />
        </div>
        <FieldError messages={state?.fieldErrors?.email} />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="password" className="block text-[12.5px] text-muted">
            密码
          </label>
          <span className="text-[11px] text-muted-2">演示账号可直接登录</span>
        </div>
        <PasswordInput name="password" placeholder="至少 6 位" />
        <FieldError messages={state?.fieldErrors?.password} />
      </div>
      <SubmitButton label="登录" />
      <p className="pt-1 text-center text-[12.5px] text-muted">
        还没有账号？{" "}
        <Link href="/register" className="text-accent-deep underline-offset-4 hover:underline">
          用 30 秒注册
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, formAction] = useActionState<AuthState, FormData>(registerAction, null);
  return (
    <form action={formAction} className="space-y-4">
      {state?.error ? (
        <div role="alert" className="rounded-inner border border-danger/20 bg-danger/8 px-4 py-3 text-[13px] text-danger">
          {state.error}
        </div>
      ) : null}
      <div>
        <label htmlFor="name" className="mb-1.5 block text-[12.5px] text-muted">
          怎么称呼你
        </label>
        <div className="relative">
          <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="name"
            name="name"
            autoComplete="nickname"
            placeholder="陈屿"
            className="input-base pl-11"
            required
          />
        </div>
        <FieldError messages={state?.fieldErrors?.name} />
      </div>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-[12.5px] text-muted">
          邮箱
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="input-base pl-11"
            required
          />
        </div>
        <FieldError messages={state?.fieldErrors?.email} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-[12.5px] text-muted">
          设置密码
        </label>
        <PasswordInput name="password" placeholder="至少 8 位" />
        <FieldError messages={state?.fieldErrors?.password} />
      </div>
      <SubmitButton label="创建账号" />
      <p className="pt-1 text-center text-[12.5px] text-muted">
        已有账号？{" "}
        <Link href="/login" className="text-accent-deep underline-offset-4 hover:underline">
          直接登录
        </Link>
      </p>
    </form>
  );
}
