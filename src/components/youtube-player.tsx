"use client"

interface YouTubePlayerProps {
  videoUrl: string
  title?: string
}

export function YouTubePlayer({ videoUrl, title = "Video" }: YouTubePlayerProps) {
  return (
    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-black">
      <iframe
        src={videoUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="absolute inset-0 w-full h-full"
      />
    </div>
  )
}
