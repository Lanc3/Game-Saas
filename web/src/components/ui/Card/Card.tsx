import type { HTMLAttributes } from 'react'

import { clsx } from 'clsx'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated'
}

const Card = ({ variant = 'default', className, ...props }: CardProps) => {
  return (
    <div
      className={clsx(
        'rounded-xl border border-slate-200 bg-white',
        variant === 'elevated' && 'shadow-lg',
        variant === 'default' && 'shadow-sm',
        className
      )}
      {...props}
    />
  )
}

const CardHeader = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={clsx('border-b border-slate-200 px-5 py-4', className)}
      {...props}
    />
  )
}

const CardBody = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => {
  return <div className={clsx('p-5', className)} {...props} />
}

const CardFooter = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={clsx(
        'border-t border-slate-200 px-5 py-4 bg-slate-50 rounded-b-xl',
        className
      )}
      {...props}
    />
  )
}

export default Card
export { CardHeader, CardBody, CardFooter }
