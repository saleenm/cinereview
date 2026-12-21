import { Bomb, Clapperboard, Compass, Drama, Eye, Fingerprint, Ghost, Heart, Landmark, Laugh, MoonStar, Rocket, Shapes, Video, type LucideIcon } from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  drama: Drama, action: Bomb, thriller: Eye, comedy: Laugh, horror: Ghost, romance: Heart, scifi: Rocket, animation: Shapes,
  documentary: Video, history: Landmark, crime: Fingerprint, adventure: Compass, arabic: MoonStar,
}
export default function GenreIcon({ g, size = 18 }: { g: string; size?: number }) {
  const Icon = ICONS[g] ?? Clapperboard
  return <Icon size={size} strokeWidth={1.9} aria-hidden className="inline-block shrink-0" />
}
