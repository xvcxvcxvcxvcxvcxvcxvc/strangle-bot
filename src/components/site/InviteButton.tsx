import { DiscordIcon } from "@/components/site/Logo";
import { Button, type ButtonProps } from "@/components/ui/button";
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
    <Button asChild size={size} {...(className ? { className } : {})}>
      <a href={INVITE_URL} target="_blank" rel="noreferrer">
        <DiscordIcon className={size === "xl" ? "size-5" : "size-4"} />
        {label}
        <span className="sr-only"> (opens Discord in a new tab)</span>
      </a>
    </Button>
  );
}
