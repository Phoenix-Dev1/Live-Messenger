"use client";

import axios from "axios";
import { useCallback, useState, useEffect } from "react";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import { BsGithub, BsGoogle } from "react-icons/bs";
import Input from "@/app/components/inputs/Input";
import Button from "@/app/components/Button";
import AuthSocialButton from "./AuthSocialButton";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

type Variant = "LOGIN" | "REGISTER";

/** Shared demo account, filled in so visitors can look around. */
const DEMO_LOGIN = {
  name: "",
  email: "visit@mail.co.il",
  password: "RedDawnCoffee34!",
};

const AuthForm = () => {
  const session = useSession();
  const router = useRouter();
  const [variant, setVariant] = useState<Variant>("LOGIN");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FieldValues>({
    defaultValues: DEMO_LOGIN,
  });

  useEffect(() => {
    if (session.status === "authenticated") {
      setIsSuccess(true);
      router.replace("/conversations");
    }
  }, [session.status, router]);

  const toggleVariant = useCallback(() => {
    const registering = variant === "LOGIN";
    setVariant(registering ? "REGISTER" : "LOGIN");
    reset(registering ? { name: "", email: "", password: "" } : DEMO_LOGIN);
    setErrorMsg("");
  }, [variant, reset]);

  const showError = (message: string) => {
    setErrorMsg(message);
    setIsLoading(false);
  };

  const onSubmit: SubmitHandler<FieldValues> = async (data) => {
    setIsLoading(true);
    setErrorMsg("");

    try {
      if (variant === "REGISTER") {
        await axios.post("/api/register", data);
      }
      const result = await signIn("credentials", { ...data, redirect: false });

      // On success the session changes, and the effect above opens the app.
      if (result?.error) {
        showError("Invalid credentials. Please try again.");
      }
    } catch (error) {
      const reason =
        axios.isAxiosError(error) &&
        [400, 409].includes(error.response?.status ?? 0)
          ? String(error.response?.data)
          : "Something went wrong. Please try again.";
      showError(reason);
    }
  };

  const socialAction = (provider: string) => {
    setIsLoading(true);
    setErrorMsg("");
    // Leaves for the provider's page, so there is no result to handle here.
    signIn(provider, { callbackUrl: "/conversations" }).catch(() =>
      showError("Something went wrong. Please try again.")
    );
  };

  const isRegistering = variant === "REGISTER";
  const isBusy = isLoading || isSuccess;

  return (
    <div>
      <h1 className="text-4xl lg:text-5xl font-bold tracking-tight leading-[1.05] text-balance mb-3">
        {isRegistering ? "Create your account" : "Good to see you again"}
      </h1>
      <p className="text-dim mb-8">
        {isRegistering
          ? "It takes less than a minute."
          : "Just looking? The demo account is filled in, so press Sign in."}
      </p>

      {errorMsg && (
        <p
          role="alert"
          className="mb-5 px-4 py-3 rounded-2xl bg-selected font-semibold"
        >
          {errorMsg}
        </p>
      )}

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        {isRegistering && (
          <Input
            id="name"
            label="Name"
            required
            register={register}
            errors={errors}
            disabled={isBusy}
          />
        )}
        <Input
          id="email"
          label="Email"
          type="email"
          required
          register={register}
          errors={errors}
          disabled={isBusy}
        />
        <Input
          id="password"
          label="Password"
          type="password"
          autoComplete={isRegistering ? "new-password" : "current-password"}
          required
          register={register}
          errors={errors}
          disabled={isBusy}
        />
        <Button disabled={isBusy} fullWidth type="submit" className="!mt-6">
          {isBusy ? "One moment..." : isRegistering ? "Create account" : "Sign in"}
        </Button>
      </form>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <AuthSocialButton
          icon={BsGoogle}
          label="Google"
          disabled={isBusy}
          onClick={() => socialAction("google")}
        />
        <AuthSocialButton
          icon={BsGithub}
          label="GitHub"
          disabled={isBusy}
          onClick={() => socialAction("github")}
        />
      </div>

      <p className="mt-8 text-dim">
        {isRegistering ? "Already have an account?" : "New here?"}{" "}
        <button
          type="button"
          onClick={toggleVariant}
          disabled={isBusy}
          className="min-h-[44px] text-ink font-semibold underline underline-offset-4"
        >
          {isRegistering ? "Sign in instead" : "Create an account"}
        </button>
      </p>
    </div>
  );
};

export default AuthForm;
