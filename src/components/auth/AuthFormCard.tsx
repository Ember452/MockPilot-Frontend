import { useState, useRef, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, Eye, EyeOff, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import type {
  AuthFormData,
  AuthMode,
} from "@/hooks/auth/useAuthPageController";

type AuthFormCardProps = {
  mode: AuthMode;
  formData: AuthFormData;
  errorMessage: string;
  isSubmitting: boolean;
  onSwitchMode: (mode: AuthMode) => void;
  onInputChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: () => void;
};

// password strength levels (index = score)
const STRENGTH_META = [
  { color: "bg-muted", label: "" },
  { color: "bg-red-500", label: "弱" },
  { color: "bg-amber-500", label: "较弱" },
  { color: "bg-yellow-500", label: "中等" },
  { color: "bg-emerald-500", label: "强" },
];

type FloatInputProps = {
  id: string;
  name: string;
  label: string;
  type?: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  inputClass: string;
  rightSlot?: React.ReactNode;
};

/** Input with a floating label that lifts up on focus / when filled. */
function FloatInput({
  id,
  name,
  label,
  type = "text",
  value,
  onChange,
  inputClass,
  rightSlot,
}: FloatInputProps) {
  return (
    <div className="relative">
      <Input
        id={id}
        name={name}
        type={type}
        placeholder=" "
        value={value}
        onChange={onChange}
        className={cn(inputClass, rightSlot ? "pr-12" : "")}
      />
      <label
        htmlFor={id}
        className={cn(
          "absolute left-4 -translate-y-1/2 pointer-events-none transition-all duration-200 text-muted-foreground",
          value ? "top-2 text-xs" : "top-7 text-sm",
          "peer-focus:top-2 peer-focus:text-xs peer-focus:text-link",
        )}
      >
        {label}
      </label>
      {rightSlot}
    </div>
  );
}

export default function AuthFormCard({
  mode,
  formData,
  errorMessage,
  isSubmitting,
  onSwitchMode,
  onInputChange,
  onSubmit,
}: AuthFormCardProps) {
  const isLogin = mode === "login";
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ── 滑动指示器状态 ──────────────────────────────────────────
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  const loginTabRef = useRef<HTMLButtonElement>(null);
  const registerTabRef = useRef<HTMLButtonElement>(null);
  const tabBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tabRef = isLogin ? loginTabRef.current : registerTabRef.current;
    const container = tabBarRef.current;
    if (tabRef && container) {
      const containerRect = container.getBoundingClientRect();
      const tabRect = tabRef.getBoundingClientRect();
      setIndicator({
        left: tabRect.left - containerRect.left,
        width: tabRect.width,
      });
    }
  }, [isLogin]);

  // ── 密码强度（注册模式） ───────────────────────────────────
  const passwordStrength = useMemo(() => {
    const pwd = formData.password;
    if (!pwd) return 0;
    let score = 1; // any password is at least "weak"
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return Math.min(score, 4);
  }, [formData.password]);

  // ── 输入框公共样式（peer + pt-4 给浮动标签留位） ───────────
  const inputClass =
    "peer h-12 rounded-lg border-input bg-muted/50 px-4 pt-4 text-sm text-foreground placeholder:text-transparent " +
    "focus-visible:outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 " +
    "transition-all duration-200 ease-in-out";

  const renderEyeToggle = (show: boolean, toggle: () => void) => (
    <button
      type="button"
      onClick={toggle}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-200"
      tabIndex={-1}
    >
      {show ? (
        <EyeOff className="h-[18px] w-[18px]" />
      ) : (
        <Eye className="h-[18px] w-[18px]" />
      )}
    </button>
  );

  return (
    <Card
      className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-xl border border-border dark:border-white/10 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
      style={{ padding: "40px 32px" }}
    >
      {/* ── 胶囊切换标签（弹簧滑动指示器） ──────────────────── */}
      <div
        ref={tabBarRef}
        className="relative flex items-center rounded-3xl bg-muted p-1"
        style={{ height: 56 }}
      >
        <motion.div
          className="absolute top-1 bottom-1 rounded-2xl bg-primary"
          animate={{ left: indicator.left, width: indicator.width }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />

        <button
          ref={loginTabRef}
          type="button"
          onClick={() => onSwitchMode("login")}
          className={cn(
            "relative z-10 flex-1 h-full rounded-2xl text-sm transition-colors duration-200 ease-in-out",
            isLogin
              ? "text-primary-foreground font-semibold"
              : "text-muted-foreground font-normal hover:text-foreground",
          )}
        >
          登录
        </button>
        <button
          ref={registerTabRef}
          type="button"
          onClick={() => onSwitchMode("register")}
          className={cn(
            "relative z-10 flex-1 h-full rounded-2xl text-sm transition-colors duration-200 ease-in-out",
            !isLogin
              ? "text-primary-foreground font-semibold"
              : "text-muted-foreground font-normal hover:text-foreground",
          )}
        >
          注册
        </button>
      </div>

      {/* ── 表单区域（切换时淡入上移） ──────────────────────── */}
      <motion.div
        key={mode}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="mt-8 space-y-6"
      >
        {/* 用户名 */}
        <FloatInput
          id="auth-username"
          name="username"
          label="用户名"
          value={formData.username}
          onChange={onInputChange}
          inputClass={inputClass}
        />

        {/* 密码 + 强度条 */}
        <div className="space-y-2">
          <FloatInput
            id="auth-password"
            name="password"
            label="密码"
            type={showPassword ? "text" : "password"}
            value={formData.password}
            onChange={onInputChange}
            inputClass={inputClass}
            rightSlot={renderEyeToggle(showPassword, () =>
              setShowPassword((v) => !v),
            )}
          />
          {!isLogin && formData.password && (
            <div className="flex items-center gap-2 pt-1">
              <div className="flex gap-1 flex-1">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-1 flex-1 rounded-full transition-colors duration-300",
                      i <= passwordStrength
                        ? STRENGTH_META[passwordStrength].color
                        : "bg-muted",
                    )}
                  />
                ))}
              </div>
              <span className="text-xs text-muted-foreground w-8 text-right">
                {STRENGTH_META[passwordStrength].label}
              </span>
            </div>
          )}
        </div>

        {/* 确认密码（注册模式） */}
        {!isLogin && (
          <FloatInput
            id="auth-confirm"
            name="confirmPassword"
            label="确认密码"
            type={showConfirmPassword ? "text" : "password"}
            value={formData.confirmPassword}
            onChange={onInputChange}
            inputClass={inputClass}
            rightSlot={renderEyeToggle(showConfirmPassword, () =>
              setShowConfirmPassword((v) => !v),
            )}
          />
        )}

        {/* 错误提示（抖动动画） */}
        {errorMessage && (
          <motion.p
            key={errorMessage}
            initial={{ x: 0 }}
            animate={{ x: [0, -6, 6, -4, 4, 0] }}
            transition={{ duration: 0.4 }}
            className="text-xs text-destructive"
          >
            {errorMessage}
          </motion.p>
        )}
      </motion.div>

      {/* ── 提交按钮（shimmer 光泽扫过） ────────────────────── */}
      <Button
        onClick={onSubmit}
        disabled={isSubmitting}
        className={cn(
          "btn-shimmer w-full mt-8 rounded-xl bg-primary text-primary-foreground text-base font-semibold transition-all duration-200 ease-in-out border-0",
          isSubmitting
            ? "opacity-70 cursor-not-allowed hover:bg-primary hover:shadow-none hover:translate-y-0"
            : "hover:bg-primary/90 hover:shadow-[0_6px_16px_rgba(0,0,0,0.15)] hover:-translate-y-px",
        )}
        style={{ height: 52 }}
      >
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isLogin ? "登录进入" : "注册并开始"}
      </Button>

      {/* ── 底部文字 ────────────────────────────────────────── */}
      <div className="mt-6 flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          登录即代表同意
          <a
            href="/terms"
            className="text-link hover:underline transition-all duration-200"
          >
            服务条款
          </a>
          与
          <a
            href="/privacy"
            className="text-link hover:underline transition-all duration-200"
          >
            隐私政策
          </a>
        </span>
        <Link
          to={ROUTES.home}
          className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-all duration-200"
        >
          返回首页
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </Card>
  );
}
