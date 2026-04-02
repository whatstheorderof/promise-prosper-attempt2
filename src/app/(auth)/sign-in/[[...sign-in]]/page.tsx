import { SignIn } from "@clerk/nextjs";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#1A3358] via-[#1E3D6B] to-[#234A7E]">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 backdrop-blur">
            <span className="text-lg font-bold text-white">H</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome back</h1>
          <p className="mt-1 text-sm text-blue-100/60">
            Sign in to your PROMISE | PROSPER account
          </p>
        </div>
        <SignIn
          fallbackRedirectUrl="/dashboard"
          appearance={{
            elements: {
              rootBox: "mx-auto",
              card: "bg-white/95 backdrop-blur shadow-2xl",
              headerTitle: "text-[#1A3358]",
              headerSubtitle: "text-[#1A3358]/60",
              socialButtonsBlockButton:
                "border-[#1A3358]/20 hover:bg-[#1A3358]/5",
              formButtonPrimary: "bg-[#E8A020] hover:bg-[#D4911C]",
              footerActionLink: "text-[#E8A020] hover:text-[#D4911C]",
            },
          }}
        />
      </div>
    </div>
  );
}
