import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps, FC } from "react"

export const iconVariants = cva("", {
    variants: {
        animate: {
            false: "",
            true: "animate-spin"
        }
    },
    defaultVariants: {
        animate: false
    }
})

//IconProps diz que Icon recebe propriedades normais de SVG, variantes do cva e um componente SVG; o Icon então renderiza esse componente recebido aplicando as classes configuradas.
interface IconProps extends ComponentProps<"svg">, VariantProps<typeof iconVariants> {
    svg: FC<ComponentProps<"svg">>
}

export default function Icon({
    svg: SvgComponent, 
    animate, 
    className, 
    ...props
}: IconProps) {
    return <SvgComponent className={iconVariants({animate, className})} {...props} />
}