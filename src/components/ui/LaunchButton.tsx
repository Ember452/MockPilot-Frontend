import { useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

type LaunchButtonProps = {
  /** 按钮文字（会被逐字拆分做波动动画） */
  label: string;
  /** 跳转目标路由；传入则点击起飞后 navigate */
  to?: string;
  /** 回调（无 to 时使用，如发送消息）；起飞动画结束后触发 */
  onClick?: () => void;
  /** 默认态图标，默认纸飞机 */
  icon?: ReactNode;
  /** 起飞后显示的图标 */
  sentIcon?: ReactNode;
  /** 尺寸：lg 大按钮（面试入口），md 中号胶囊（导航栏 CTA），sm 圆形图标按钮（发送） */
  size?: "lg" | "md" | "sm";
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
  /** 起飞动画时长（ms），结束后执行跳转/回调 */
  launchDuration?: number;
};

/**
 * 起飞按钮：浅灰白立体玻璃质感 + 品牌青高光，
 * hover 时文字逐字波动 + 外圈旋转光晕，
 * 点击后飞机起飞动画 + 尾迹，动画结束再跳转/发送。
 * adapted from Uiverse marcelodolza.
 */
export default function LaunchButton({
  label,
  to,
  onClick,
  icon,
  sentIcon,
  size = "lg",
  disabled = false,
  type = "button",
  className,
  launchDuration = 800,
}: LaunchButtonProps) {
  const navigate = useNavigate();
  const [launching, setLaunching] = useState(false);

  const handleClick = () => {
    if (disabled || launching) return;
    setLaunching(true);
    window.setTimeout(() => {
      if (to) {
        navigate(to);
        return;
      }
      onClick?.();
      // 发送场景：按钮不卸载，动画结束后恢复可点击
      setLaunching(false);
    }, launchDuration);
  };

  // 文字逐字拆分，每个字符带 --i 用于 stagger 延迟
  const chars = Array.from(label);

  return (
    <button
      type={type}
      onClick={handleClick}
      disabled={disabled || launching}
      aria-label={label}
      className={cn(
        "launch-btn",
        size === "md" && "launch-btn--md",
        size === "sm" && "launch-btn--sm",
        launching && "is-launching",
        className,
      )}
    >
      <span className="outline" aria-hidden="true" />
      <span className="state state--default">
        <span className="icon" aria-hidden="true">
          {icon ?? <Send className="h-5 w-5" />}
        </span>
        <p aria-hidden="true">
          {chars.map((ch, i) => (
            <span
              key={i}
              style={{ "--i": i } as CSSProperties}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </p>
      </span>
      <span className="state state--sent" aria-hidden="true">
        <span className="icon">{sentIcon ?? <Send className="h-5 w-5" />}</span>
      </span>
    </button>
  );
}
