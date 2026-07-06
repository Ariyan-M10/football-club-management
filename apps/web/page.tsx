"use client";

import { motion, AnimatePresence, type Variants } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Eye,
  EyeOff,
  Loader2,
  Moon,
  Shield,
  Mail,
  Lock,
  Sun,
  Users,
  BarChart3,
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import { useState } from "react";
import { useTheme } from "next-themes";
import { useLogin } from "@/lib/auth/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "ایمیل الزامی است")
    .email("فرمت ایمیل نامعتبر است"),
  password: z.string().min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد"),
});

type LoginForm = z.infer<typeof loginSchema>;

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.15 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

/** Tactical pitch line-art used as ambient backdrop on the branding panel */
function PitchLines() {
  return (
    <svg
      viewBox="0 0 400 800"
      fill="none"
      className="absolute inset-0 h-full w-full stroke-primary/[0.12]"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect x="24" y="24" width="352" height="752" rx="6" strokeWidth="1.5" />
      <line x1="24" y1="400" x2="376" y2="400" strokeWidth="1.5" />
      <circle cx="200" cy="400" r="72" strokeWidth="1.5" />
      <circle cx="200" cy="400" r="2.5" fill="currentColor" stroke="none" />
      {/* top box */}
      <path d="M112 24 H288 V132 H112 Z" strokeWidth="1.5" />
      <path d="M160 24 H240 V64 H160 Z" strokeWidth="1.5" />
      <path d="M170 132 A 40 32 0 0 0 230 132" strokeWidth="1.5" />
      <circle cx="200" cy="108" r="2.5" fill="currentColor" stroke="none" />
      {/* bottom box */}
      <path d="M112 776 H288 V668 H112 Z" strokeWidth="1.5" />
      <path d="M160 776 H240 V736 H160 Z" strokeWidth="1.5" />
      <path d="M170 668 A 40 32 0 0 1 230 668" strokeWidth="1.5" />
      <circle cx="200" cy="692" r="2.5" fill="currentColor" stroke="none" />
      {/* corner arcs */}
      <path d="M24 24 a16 16 0 0 1 16 16" strokeWidth="1.5" />
      <path d="M376 24 a16 16 0 0 0 -16 16" strokeWidth="1.5" />
      <path d="M24 776 a16 16 0 0 0 16 -16" strokeWidth="1.5" />
      <path d="M376 776 a16 16 0 0 1 -16 -16" strokeWidth="1.5" />
    </svg>
  );
}

type FeatureCard = {
  icon: typeof Users;
  title: string;
  desc: string;
  className: string;
  floatDelay: number;
  floatDuration: number;
};

const featureCards: FeatureCard[] = [
  {
    icon: Users,
    title: "مدیریت یکپارچه اعضا",
    desc: "بازیکنان، مربیان و کادر فنی در یک سامانه",
    className: "right-6 top-20 lg:right-10 lg:top-24",
    floatDelay: 0,
    floatDuration: 4.5,
  },
  {
    icon: BarChart3,
    title: "تحلیل لحظه‌ای عملکرد",
    desc: "آمار دقیق، نمودار راداری و روند فصل",
    className: "left-4 top-1/2 -translate-y-1/2 lg:left-6",
    floatDelay: 0.6,
    floatDuration: 5.2,
  },
  {
    icon: ShieldCheck,
    title: "امنیت اطلاعات باشگاه",
    desc: "دسترسی نقش‌محور و ایزوله‌سازی داده‌ها",
    className: "right-10 bottom-24 lg:right-16 lg:bottom-28",
    floatDelay: 1.1,
    floatDuration: 4.8,
  },
];

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { theme, setTheme } = useTheme();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginForm) => {
    login.mutate(data);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <Button
        variant="ghost"
        size="icon"
        className="absolute left-4 top-4 z-20 h-10 w-10 border border-border/60 bg-card/70 text-muted-foreground shadow-sm backdrop-blur-xl transition-colors hover:text-foreground sm:left-6 sm:top-6"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        title="تغییر تم"
      >
        <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        <span className="sr-only">تغییر تم</span>
      </Button>

      {/* Ambient gradient wash spanning the whole viewport */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.07] via-background to-accent/[0.06]" />
      <div className="pointer-events-none absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-primary/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[480px] w-[480px] rounded-full bg-accent/10 blur-[120px]" />

      <div className="relative grid min-h-screen lg:grid-cols-2">
        {/* ── Left panel: branding / tactics board ─────────────────── */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative hidden flex-col justify-between overflow-hidden border-l border-border/50 p-12 lg:flex"
        >
          <PitchLines />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/10 via-transparent to-background/60" />

          {/* Logo */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <span className="block font-bold leading-none tracking-tight">
                FCM
              </span>
              <span
                dir="ltr"
                className="block text-[10px] font-medium leading-tight tracking-[0.2em] text-muted-foreground"
              >
                Football Club Management
              </span>
            </div>
          </div>

          {/* Floating feature cards */}
          {featureCards.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 24, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.4 + i * 0.15, ease: "easeOut" }}
                className={cn("absolute z-10 w-56", card.className)}
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{
                    duration: card.floatDuration,
                    delay: card.floatDelay,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  whileHover={{ scale: 1.04 }}
                  className="group rounded-2xl border border-border/60 bg-card/60 p-4 shadow-lg shadow-black/5 backdrop-blur-xl transition-colors hover:border-primary/30"
                >
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-110">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    {card.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {card.desc}
                  </p>
                </motion.div>
              </motion.div>
            );
          })}

          {/* Quote */}
          <div className="relative z-10 max-w-sm space-y-3">
            <blockquote className="text-2xl font-medium leading-relaxed text-foreground/90">
              «مدیریت حرفه‌ای، نتایج برتر»
            </blockquote>
            <p className="text-sm text-muted-foreground">
              پلتفرم جامع مدیریت باشگاه فوتبال — از بازیکنان تا مسابقات
            </p>
          </div>
        </motion.div>

        {/* ── Right panel: form ─────────────────────────────────────── */}
        <div className="flex items-center justify-center p-6 lg:p-12">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full max-w-sm"
          >
            <div className="rounded-3xl border border-border/60 bg-card/50 p-7 shadow-2xl shadow-black/5 backdrop-blur-2xl sm:p-9">
              {/* Mobile logo */}
              <motion.div
                variants={itemVariants}
                className="mb-8 flex items-center gap-3 lg:hidden"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                <span className="font-bold tracking-tight">FCM</span>
              </motion.div>

              {/* Kicker + Heading */}
              <motion.div variants={itemVariants} className="mb-8 space-y-2">
                <span
                  dir="ltr"
                  className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary/80"
                >
                  Football Club Management
                </span>
                <h1 className="text-2xl font-bold tracking-tight">
                  ورود به پنل 
                </h1>
                <p className="text-sm text-muted-foreground">
                  برای دسترسی به داشبورد باشگاه خود وارد شوید
                </p>
              </motion.div>

              {/* Form */}
              <motion.form
                variants={itemVariants}
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-5"
                noValidate
              >
                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email">ایمیل</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@club.ir"
                      autoComplete="email"
                      dir="ltr"
                      className={cn(
                        "pl-10 text-left transition-shadow focus-visible:ring-2 focus-visible:ring-primary/40",
                        errors.email &&
                          "border-destructive focus-visible:ring-destructive/40",
                      )}
                      {...register("email")}
                    />
                  </div>
                  <AnimatePresence>
                    {errors.email && (
                      <motion.p
                        initial={{ opacity: 0, y: -4, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-1 text-xs text-destructive"
                      >
                        <AlertCircle className="h-3 w-3" />
                        {errors.email.message}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="password">رمز عبور</Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-10 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      dir="ltr"
                      className={cn(
                        "pl-16 text-left transition-shadow focus-visible:ring-2 focus-visible:ring-primary/40",
                        errors.password &&
                          "border-destructive focus-visible:ring-destructive/40",
                      )}
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                      tabIndex={-1}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {showPassword ? (
                          <motion.span
                            key="eye-off"
                            initial={{ opacity: 0, rotate: -45 }}
                            animate={{ opacity: 1, rotate: 0 }}
                            exit={{ opacity: 0, rotate: 45 }}
                            transition={{ duration: 0.15 }}
                            className="block"
                          >
                            <EyeOff className="h-4 w-4" />
                          </motion.span>
                        ) : (
                          <motion.span
                            key="eye"
                            initial={{ opacity: 0, rotate: -45 }}
                            animate={{ opacity: 1, rotate: 0 }}
                            exit={{ opacity: 0, rotate: 45 }}
                            transition={{ duration: 0.15 }}
                            className="block"
                          >
                            <Eye className="h-4 w-4" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </div>
                  <AnimatePresence>
                    {errors.password && (
                      <motion.p
                        initial={{ opacity: 0, y: -4, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-1 text-xs text-destructive"
                      >
                        <AlertCircle className="h-3 w-3" />
                        {errors.password.message}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {/* API error */}
                <AnimatePresence>
                  {login.isError && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      ایمیل یا رمز عبور اشتباه است. لطفاً دوباره تلاش کنید.
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.div whileTap={{ scale: 0.98 }}>
                  <Button
                    type="submit"
                    className="group w-full"
                    disabled={login.isPending}
                    size="lg"
                  >
                    {login.isPending ? (
                      <>
                        <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                        در حال ورود...
                      </>
                    ) : (
                      <span className="flex items-center gap-2">
                        ورود به سیستم
                        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                      </span>
                    )}
                  </Button>
                </motion.div>
              </motion.form>
            </div>

            {/* Footer */}
            <motion.p
              variants={itemVariants}
              className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground"
            >
              <Shield className="h-3 w-3" />
              Football Club Manager — نسخه ۱.۰
            </motion.p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
