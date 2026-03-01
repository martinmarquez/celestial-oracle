interface Props {
  message?: string
}

export function LoadingSpinner({ message = 'Consulting the cosmos...' }: Props) {
  return (
    <div className="flex flex-col items-center gap-4 py-8">
      <div className="w-12 h-12 border-4 border-mystic-gold border-t-transparent rounded-full animate-spin" />
      <p className="font-garamond text-mystic-silver italic text-lg">{message}</p>
    </div>
  )
}
