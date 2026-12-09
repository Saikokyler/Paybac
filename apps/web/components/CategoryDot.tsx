type Props = {
  color: string
  size?: number
}

export default function CategoryDot({ color, size = 10 }: Props) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        flexShrink: 0,
      }}
    />
  )
}
