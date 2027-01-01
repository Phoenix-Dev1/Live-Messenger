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
import { motion, AnimatePresence, Variants } from "framer-motion";
import { CgSpinner } from "react-icons/cg";

type Variant = "LOGIN" | "REGISTER";

/** Shared demo account, filled in so visitors can look around. */
const DEMO_LOGIN = {
  name: "",
  email: "visit@mail.co.il",
  password: "RedDawnCoffee34!",
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

const AuthForm = () => {
  const session = useSession();
  const router = useRouter();
  const [variant, setVariant] = useState<Variant>("LOGIN");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [shake, setShake] = useState(false);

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
      router.replace("/users");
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
    setShake(true);
    setTimeout(() => setShake(false), 500);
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
    signIn(provider, { callbackUrl: "/users" }).catch(() =>
      showError("Something went wrong. Please try again.")
    );
  };

  return (
    <div className="relative w-full">
      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-ash-50"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="text-forest-500 mb-4"
            >
              <CgSpinner size={40} />
            </motion.div>
            <motion.h3
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-ash-900 font-bold text-lg"
            >
              Authenticating...
            </motion.h3>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate={shake ? { x: [-10, 10, -10, 10, 0], transition: { duration: 0.4 } } : "show"}
        className="w-full"
      >
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-3 bg-rose-50 border-l-4 border-rose-500 text-rose-700 text-sm font-semibold"
            >
              {errorMsg}
            </motion.div>
          )}
        </AnimatePresence>

        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {variant === "REGISTER" && (
            <motion.div variants={itemVariants}>
              <Input
                id="name"
                label="Name"
                register={register}
                errors={errors}
                disabled={isLoading || isSuccess}
              />
            </motion.div>
          )}
          <motion.div variants={itemVariants}>
            <Input
              id="email"
              label="Email Address"
              type="email"
              register={register}
              errors={errors}
              disabled={isLoading || isSuccess}
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <Input
              id="password"
              label="Password"
              type="password"
              register={register}
              errors={errors}
              disabled={isLoading || isSuccess}
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <Button disabled={isLoading || isSuccess} fullWidth type="submit">
              {isLoading ? "Please wait..." : variant === "LOGIN" ? "Sign in" : "Register"}
            </Button>
          </motion.div>
        </form>

        <motion.div variants={itemVariants} className="mt-8">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-ash-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest font-semibold">
              <span className="bg-ash-50 px-2 text-ash-400">Or continue with</span>
            </div>
          </div>
          <div className="mt-6 flex gap-4">
            <AuthSocialButton
              icon={BsGithub}
              onClick={() => socialAction("github")}
            />
            <AuthSocialButton
              icon={BsGoogle}
              onClick={() => socialAction("google")}
            />
          </div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="flex flex-col gap-2 mt-8 text-sm text-ash-500 font-medium"
        >
          <div className="flex gap-2 justify-start">
            <div>
              {variant === "LOGIN" ? "New here?" : "Already registered?"}
            </div>
            <button
              type="button"
              onClick={toggleVariant}
              disabled={isLoading || isSuccess}
              className="text-ash-900 font-bold hover:underline underline-offset-4 disabled:opacity-50"
            >
              {variant === "LOGIN" ? "Create an account" : "Sign in"}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default AuthForm;
