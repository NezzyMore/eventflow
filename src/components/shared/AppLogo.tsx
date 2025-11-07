import { cva } from "class-variance-authority";
import { CalendarDays } from "lucide-react";
import Link from "next/link";

const logoVariants = cva("flex items-center gap-2", {
    variants: {
        size: {
            sm: "text-sm",
            md: "text-xl",
            lg: "text-2xl",
            xl: "text-4xl",
        },
    },
    defaultVariants: {
        size: "md",
    },
});

const iconVariants = cva("", {
    variants: {
        size: {
            sm: "h-4 w-4",
            md: "h-6 w-6",
            lg: "h-8 w-8",
            xl: "h-10 w-10",
        },
    },
    defaultVariants: {
        size: "md",
    },
});

export default function AppLogo({
    href,
    size = "md",
    mini = false,
}: {
    href?: string;
    size?: "sm" | "md" | "lg" | "xl";
    mini?: boolean;
}) {
    const content = (
        <div className={logoVariants({ size })}>
            <CalendarDays className={iconVariants({ size })} />
            {!mini && <span className="font-bold">EventFlow</span>}
        </div>
    );

    if (href) {
        return <Link href={href}>{content}</Link>;
    }

    return content;
}
export { AppLogo };
