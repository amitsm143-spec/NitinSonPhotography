import type { Metadata } from "next";
import { getVideos } from "@/lib/api";
import { buildMetadata } from "@/lib/seo";
import { VideoGallery } from "@/components/video-gallery";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Video",
  description:
    "Documentary shorts, field dispatches, exhibition walkthroughs and interviews with Dr. Nitin Sonawane.",
  path: "/video",
});

export default async function VideoPage() {
  const videos = await getVideos();
  return (
    <>
      <section className="border-b border-line bg-cream/40">
        <div className="shell pb-12 pt-20 lg:pb-16 lg:pt-28">
          <p className="eyebrow">Moving Image</p>
          <h1 className="display-lg mt-4 text-ink">
            Films & <span className="italic">conversations</span>
          </h1>
          <p className="measure mt-6 text-[0.95rem] leading-relaxed text-muted">
            Short documentaries, field dispatches and long-form interviews. The films
            follow the same concerns as the photographs: labour, water, memory and
            the ethics of looking.
          </p>
        </div>
      </section>

      <section className="shell py-14 lg:py-20">
        {videos.length ? (
          <VideoGallery videos={videos} />
        ) : (
          <p className="font-serif text-2xl text-ink">
            Films from the archive will be published here soon.
          </p>
        )}
      </section>
    </>
  );
}
