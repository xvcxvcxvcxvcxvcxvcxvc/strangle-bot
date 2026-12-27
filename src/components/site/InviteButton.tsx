import { DiscordIcon } from "@/components/site/Logo";
import { buttonVariants, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { INVITE_URL } from "@/lib/site";

/** The one primary action of the site. Opens Discord's own add-to-server screen. */
export function InviteButton({
  size = "default",
  className,
  label = "Add to Discord",
}: {
  size?: NonNullable<ButtonProps["size"]>;
  className?: string;
  label?: string;
}) {
  return (
    <a
      href={INVITE_URL}
      target="_blank"
      rel="noreferrer"
      className={cn(buttonVariants({ size }), className)}
    >
      <DiscordIcon className={size === "xl" ? "size-5" : "size-4"} />
      {label}
      <span className="sr-only"> (opens Discord in a new tab)</span>
    </a>
  );
}
