"use client";

import Link from "next/link";
import { BookOpen, ExternalLink, HelpCircle, PlayCircle, Tv } from "lucide-react";
import {
  getYouTubeEmbedUrl,
  getYouTubeWatchUrl,
  type VideoLecture,
} from "@/lib/video-lectures";

const LEVEL_STYLES: Record<VideoLecture["level"], string> = {
  BEGINNER: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  INTERMEDIATE: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  ADVANCED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

interface VideoLecturePlayerProps {
  lecture: VideoLecture;
  compact?: boolean;
}

export function VideoLecturePlayer({
  lecture,
  compact = false,
}: VideoLecturePlayerProps) {
  const embedUrl = getYouTubeEmbedUrl(lecture);
  const watchUrl = getYouTubeWatchUrl(lecture);

  return (
    <div className="rounded-xl bg-slate-950/80 border border-slate-800 overflow-hidden">
      <div className="relative w-full aspect-video bg-black">
        {embedUrl ? (
          <iframe
            key={embedUrl}
            src={embedUrl}
            title={lecture.title}
            className="absolute inset-0 w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-2 p-6 text-center">
            <PlayCircle className="h-10 w-10 text-slate-600" />
            <p className="text-sm">Video preview unavailable for this lecture.</p>
          </div>
        )}
      </div>

      <div className={compact ? "p-4 space-y-2.5" : "p-5 space-y-3"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                LEVEL_STYLES[lecture.level]
              }`}
            >
              {lecture.level}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              {lecture.durationLabel}
            </span>
            <span className="text-xs text-slate-400">{lecture.category}</span>
          </div>

          {watchUrl && (
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Open on YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        <div>
          <h3 className="text-lg font-semibold text-white leading-snug">
            {lecture.title}
          </h3>
          <a
            href={lecture.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 mt-1 transition-colors"
          >
            <Tv className="h-3.5 w-3.5 text-indigo-400" />
            {lecture.channel}
          </a>
        </div>

        {!compact && (
          <p className="text-sm text-slate-400 leading-relaxed">
            {lecture.description}
          </p>
        )}

        <div className="flex flex-wrap gap-1.5 pt-1">
          {lecture.topics.map((topic) => (
            <span
              key={topic}
              className="px-2 py-0.5 rounded text-[11px] bg-slate-900 text-slate-400 border border-slate-800"
            >
              {topic}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
          <Link
            href={`/study?tab=notes&videoId=${encodeURIComponent(lecture.id)}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-xs font-medium text-indigo-300 transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5" />
            AI Lecture Notes
          </Link>
          <Link
            href={`/study?tab=quiz&videoId=${encodeURIComponent(lecture.id)}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-medium text-emerald-300 transition-colors"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Take Lecture Quiz
          </Link>
        </div>
      </div>
    </div>
  );
}
