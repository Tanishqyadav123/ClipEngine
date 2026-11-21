import {
  useState,
  type FormEvent,
  type ReactElement,
  type SubmitEvent,
} from "react";
import { Video } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Controller, useForm } from "react-hook-form";
import { signInUserSchema, signUpUserSchema } from "@repo/validation";
import { z } from "zod";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUserContext } from "@/context/user.context";
import { useNavigate } from "react-router-dom";
import axios, { AxiosError } from "axios";

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [loggedInError, setLoggedInError] = useState<string>("");
  const { handleSignInUser, handleSignUpUser } = useUserContext();
  type SignUpFormData = z.infer<typeof signUpUserSchema>;
  type SignInFormData = z.infer<typeof signInUserSchema>;
  const navigate = useNavigate();
  const activeSchema = isRegister ? signUpUserSchema : signInUserSchema;

  // Infering the form Schema using Zod :-
  const { handleSubmit, clearErrors, setValues, control } = useForm<
    SignInFormData | SignUpFormData
  >({
    resolver: zodResolver(activeSchema),
    defaultValues: {
      email: "",
      password: "",
      username: "",
    },
    mode: "onChange",
  });

  const handleFormSubmit = async (
    data: z.infer<typeof signUpUserSchema> | z.infer<typeof signInUserSchema>,
  ) => {
    if (isRegister) {
      const payload = data as z.infer<typeof signUpUserSchema>;
      // hit th;e signup api

      await handleSignUpUser(payload);
    } else {
      // hit the login api
      console.log("Hetting Herewe");
      try {
        const payload = data as z.infer<typeof signInUserSchema>;

        await handleSignInUser(payload);
        navigate("/upload");
      } catch (error) {
        if (axios.isAxiosError(error))
          setLoggedInError(error.response?.data.message);
        setTimeout(() => {
          setLoggedInError("");
        }, 1000);
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Logo / Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="p-3 rounded-xl bg-indigo-600 text-white shadow-md">
            <Video className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            ClipEngine
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            AI-powered video repurposing platform
          </p>
        </div>

        {/* Auth Card */}
        <Card className="border-zinc-200 dark:border-zinc-800 shadow-sm bg-white dark:bg-zinc-900">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              {isRegister ? "Create an account" : "Welcome back"}
            </CardTitle>
            <CardDescription className="text-zinc-500 dark:text-zinc-400">
              {isRegister
                ? "Enter your details below to set up your account"
                : "Enter your credentials to access your workspace"}

              {loggedInError && (
                <FieldError errors={[{ message: loggedInError }]} />
              )}
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <CardContent className="space-y-4">
              {isRegister && (
                <div className="space-y-2">
                  <FieldGroup>
                    <Controller
                      name="email"
                      control={control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor="form-rhf-demo-title">
                            Email
                          </FieldLabel>
                          <Input
                            {...field}
                            id="form-rhf-demo-title"
                            aria-invalid={fieldState.invalid}
                            autoComplete="off"
                          />

                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                  </FieldGroup>
                </div>
              )}

              <div className="space-y-2">
                <FieldGroup>
                  <Controller
                    name="username"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="form-rhf-demo-title">
                          Username
                        </FieldLabel>
                        <Input
                          {...field}
                          id="form-rhf-demo-title"
                          aria-invalid={fieldState.invalid}
                          autoComplete="off"
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />

                  <Controller
                    name="password"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="form-rhf-demo-title">
                          Password
                        </FieldLabel>
                        <Input
                          {...field}
                          type="password"
                          id="form-rhf-demo-title"
                          aria-invalid={fieldState.invalid}
                          autoComplete="off"
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                </FieldGroup>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col space-y-4 pt-2">
              <Button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors p-2 w-[20%] rounded-md "
              >
                {isRegister ? "Sign Up" : "Sign In"}
              </Button>

              <div className="text-center text-sm text-zinc-500 dark:text-zinc-400">
                {isRegister ? (
                  <span>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setIsRegister(false);
                        clearErrors();
                        setValues({ email: "", password: "", username: "" });
                      }}
                      className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline focus:outline-none"
                    >
                      Sign in
                    </button>
                  </span>
                ) : (
                  <span>
                    Does not have an account?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setIsRegister(true);
                        clearErrors();
                        setValues({ email: "", password: "", username: "" });
                      }}
                      className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline focus:outline-none"
                    >
                      Register
                    </button>
                  </span>
                )}
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
