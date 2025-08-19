export function extractYouTubeId(url: string): string | null {
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

export function getYouTubeThumbnail(videoId: string, quality: 'default' | 'hqdefault' | 'maxresdefault' = 'hqdefault'): string {
  return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
}

export function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${videoId}`;
}

export async function getYouTubeVideoInfo(videoId: string): Promise<{ title: string; thumbnail: string; duration?: string } | null> {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
  
  if (!apiKey) {
    return {
      title: `Video ${videoId}`,
      thumbnail: getYouTubeThumbnail(videoId),
    };
  }
  
  try {
    const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?id=${videoId}&key=${apiKey}&part=snippet,contentDetails`);
    const data = await response.json();
    
    if (data.items && data.items.length > 0) {
      const item = data.items[0];
      return {
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails?.high?.url || getYouTubeThumbnail(videoId),
        duration: item.contentDetails?.duration,
      };
    }
  } catch (error) {
    console.error('Error fetching YouTube video info:', error);
  }
  
  return {
    title: `Video ${videoId}`,
    thumbnail: getYouTubeThumbnail(videoId),
  };
}
