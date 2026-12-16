"use client";
import { signIn, useSession } from "@/lib/auth-client";
import { FcGoogle } from "react-icons/fc";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import Logo from "../layout/Logo";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Skeleton } from "../ui/skeleton";
import { toast } from "sonner";

export default function UserButton() {
  const { data: session, isPending } = useSession();

  const handleGoogleSignIn = async () => {
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/",
      });
      toast.success("Login successfull!");
    } catch (error: any) {
      console.log(error);
      toast.error(error);
    }
  };

  if (isPending) {
    return (
      <Avatar className="h-8 w-8">
        {" "}
        {/* Match your avatar size */}
        <Skeleton className="h-full w-full rounded-full" />
      </Avatar>
    );
  }

  if (!session) {
    return (
      <Dialog>
        <DialogTrigger render={<Button variant="outline">Login</Button>} />
        <DialogContent className="sm:max-w-xl p-0 overflow-hidden">
          <div className="bg-sage px-6 py-8 text-center">
            <div className="mb-4 flex justify-center">
              <Logo />
            </div>
            <DialogHeader className="space-y-2">
              <DialogTitle className="text-2xl font-semibold tracking-tight">
                Welcome Back
              </DialogTitle>
              <DialogDescription className="text-sm text-black/60">
                Sign in to explore your personalized design experience.
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="flex flex-col gap-4 p-6">
            <Button variant="outline" onClick={handleGoogleSignIn}>
              <FcGoogle className="mr-2 h-4 w-4" /> {/* Added spacing/sizing */}
              Continue with Google
            </Button>
            <p className="text-center text-xs text-muted-foreground leading-relaxed">
              By continuing, you agree to our{" "}
              <Link href="/terms" className="underline underline-offset-4">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline underline-offset-4">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const userName = session.user?.name ?? "User";
  const userImage = session.user?.image ?? "";
  const isAdmin = session.user?.role === "ADMIN";

  const avatarContent = (
    <Avatar>
      <AvatarImage src={userImage} alt={userName} />
      <AvatarFallback>{userName.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  );

  if (isAdmin) {
    return <Link href="/dashboard">{avatarContent}</Link>;
  }

  return avatarContent;
}
