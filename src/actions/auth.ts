"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { loginCredentialsSchema } from "@/lib/auth/login-schema";

export type LoginActionState = {
  message?: string;
};

export async function loginAction(
  _previousState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const parsedCredentials = loginCredentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsedCredentials.success) {
    return { message: "Masukkan email dan kata sandi yang valid." };
  }

  try {
    await signIn("credentials", {
      ...parsedCredentials.data,
      redirectTo: "/admin",
    });
  } catch (error) {
    if (error instanceof AuthError && error.type === "CredentialsSignin") {
      return { message: "Email atau kata sandi salah, atau percobaan login dibatasi." };
    }

    throw error;
  }

  return {};
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: "/admin/login" });
}
