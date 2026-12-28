import { type VariantProps, cva } from "class-variance-authority";
import { createElement, type ComponentProps, type JSX } from "react";

export const containerVariants = cva("mx-auto", {
    variants: {
        size: {
            md: "max-w-[31.5rem] px-2"
        }
    },
    defaultVariants: {
        size: "md"
    }
});

interface ContainerProps extends VariantProps<typeof containerVariants>,
    ComponentProps<"div"> {
        as?: keyof JSX.IntrinsicElements;
    }

export default function Container({
    as = "div",
    size,
    children,
    className,
    ...props
}: ContainerProps) {
    return createElement(
        as,
        {
            className: containerVariants({ size, className }),
            ...props,
        },
        children
    )
}