export type VideoTopicCategory =
  | "Python Programming"
  | "Data Structures & Algorithms"
  | "JavaScript & Web Dev"
  | "Machine Learning & AI"
  | "Data Science & SQL"
  | "Math & Linear Algebra";

export interface VideoLecture {
  id: string;
  title: string;
  channel: string;
  category: VideoTopicCategory;
  description: string;
  /** YouTube video ID (for single videos / full courses) */
  youtubeVideoId?: string;
  /** YouTube playlist ID (for multi-part playlists) */
  youtubePlaylistId?: string;
  durationLabel: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  topics: string[];
  /** Slugs of interactive courses on CodeMentor AI that pair with this video */
  courseSlugs: string[];
  channelUrl: string;
}

export const VIDEO_TOPIC_CATEGORIES: VideoTopicCategory[] = [
  "Python Programming",
  "Data Structures & Algorithms",
  "JavaScript & Web Dev",
  "Machine Learning & AI",
  "Data Science & SQL",
  "Math & Linear Algebra",
];

/**
 * Curated YouTube video lectures and playlists inspired by
 * https://benthecoder.github.io/yt-channels-DS-AI-ML-CS/
 */
export const CURATED_VIDEO_LECTURES: VideoLecture[] = [
  {
    id: "py-freecodecamp-full",
    title: "Learn Python - Full Course for Beginners",
    channel: "freeCodeCamp.org",
    category: "Python Programming",
    description:
      "Complete beginner-friendly Python walkthrough covering variables, data types, conditionals, loops, functions, strings, and lists.",
    youtubeVideoId: "rfscVS0vtbw",
    durationLabel: "4h 26m",
    level: "BEGINNER",
    topics: ["variables", "conditionals", "loops", "functions", "strings", "lists", "python"],
    courseSlugs: ["python-fundamentals"],
    channelUrl: "https://www.youtube.com/@freecodecamp",
  },
  {
    id: "py-corey-schafer-playlist",
    title: "Python Programming Beginner Tutorials (Playlist)",
    channel: "Corey Schafer",
    category: "Python Programming",
    description:
      "Structured multi-episode Python series covering environment setup, strings, lists, tuples, dictionaries, conditionals, loops, and functions.",
    youtubePlaylistId: "PL-osiE80TeTskrapNbzXhwoFUiLCjGgY7",
    durationLabel: "Playlist",
    level: "BEGINNER",
    topics: ["variables", "strings", "lists", "dictionaries", "loops", "functions", "python"],
    courseSlugs: ["python-fundamentals"],
    channelUrl: "https://www.youtube.com/@coreyms",
  },
  {
    id: "dsa-freecodecamp-python",
    title: "Data Structures and Algorithms in Python",
    channel: "freeCodeCamp.org",
    category: "Data Structures & Algorithms",
    description:
      "Visual, code-along course covering binary search, linked lists, stacks, queues, hash tables, binary trees, graphs, and sorting algorithms.",
    youtubeVideoId: "pkYVOmU3MgA",
    durationLabel: "12h 30m",
    level: "INTERMEDIATE",
    topics: [
      "arrays",
      "hash maps",
      "stacks",
      "queues",
      "linked lists",
      "trees",
      "sorting",
      "dsa",
      "algorithms",
    ],
    courseSlugs: ["data-structures"],
    channelUrl: "https://www.youtube.com/@freecodecamp",
  },
  {
    id: "dsa-neetcode-top8",
    title: "Top 8 Data Structures for Coding Interviews",
    channel: "NeetCode",
    category: "Data Structures & Algorithms",
    description:
      "Concise breakdown of arrays, hash maps, stacks, queues, linked lists, trees, heaps, and graphs with interview pattern intuition.",
    youtubeVideoId: "1pkOgXD63yU",
    durationLabel: "18m",
    level: "INTERMEDIATE",
    topics: ["arrays", "hash maps", "stacks", "queues", "linked lists", "trees", "graphs", "dsa"],
    courseSlugs: ["data-structures"],
    channelUrl: "https://www.youtube.com/@NeetCode",
  },
  {
    id: "dsa-freecodecamp-js",
    title: "Data Structures and Algorithms in JavaScript",
    channel: "freeCodeCamp.org",
    category: "Data Structures & Algorithms",
    description:
      "Hands-on implementation of stacks, sets, queues, binary search trees, hash tables, linked lists, tries, and graphs in JavaScript.",
    youtubeVideoId: "t2CEgPswg3U",
    durationLabel: "1h 55m",
    level: "INTERMEDIATE",
    topics: ["stacks", "queues", "trees", "hash maps", "linked lists", "graphs", "javascript", "dsa"],
    courseSlugs: ["data-structures", "javascript-basics"],
    channelUrl: "https://www.youtube.com/@freecodecamp",
  },
  {
    id: "js-freecodecamp-full",
    title: "JavaScript Programming - Full Course",
    channel: "freeCodeCamp.org",
    category: "JavaScript & Web Dev",
    description:
      "Modern JavaScript fundamentals from scratch: variables, control flow, functions, arrays, objects, DOM manipulation, and ES6+ patterns.",
    youtubeVideoId: "jS4aFq5-91M",
    durationLabel: "7h 44m",
    level: "BEGINNER",
    topics: ["variables", "control flow", "functions", "arrays", "objects", "javascript", "nodejs"],
    courseSlugs: ["javascript-basics"],
    channelUrl: "https://www.youtube.com/@freecodecamp",
  },
  {
    id: "ml-statquest-intro",
    title: "A Gentle Introduction to Machine Learning",
    channel: "StatQuest with Josh Starmer",
    category: "Machine Learning & AI",
    description:
      "Crystal-clear visual intuition for supervised learning, train/test splits, cross-validation, and model evaluation.",
    youtubeVideoId: "Gv9_4yMHFhI",
    durationLabel: "10m",
    level: "BEGINNER",
    topics: ["machine learning", "ai", "statistics", "model evaluation"],
    courseSlugs: [],
    channelUrl: "https://www.youtube.com/@statquest",
  },
  {
    id: "ml-karpathy-zero-to-hero",
    title: "Neural Networks: Zero to Hero — Backpropagation & Micrograd",
    channel: "Andrej Karpathy",
    category: "Machine Learning & AI",
    description:
      "Code-first deep dive into neural networks and backpropagation, building an autograd engine from scratch in Python.",
    youtubeVideoId: "VMj-3S1tku0",
    durationLabel: "2h 25m",
    level: "ADVANCED",
    topics: ["neural networks", "deep learning", "backpropagation", "ai", "python"],
    courseSlugs: ["python-fundamentals"],
    channelUrl: "https://www.youtube.com/@andrejkarpathy",
  },
  {
    id: "ml-3b1b-neural-networks",
    title: "But What Is a Neural Network? — Deep Learning Chapter 1",
    channel: "3Blue1Brown",
    category: "Machine Learning & AI",
    description:
      "Visual geometric introduction to neural networks, layers, weights, biases, and activation functions.",
    youtubeVideoId: "aircAruvnKk",
    durationLabel: "19m",
    level: "INTERMEDIATE",
    topics: ["neural networks", "deep learning", "math", "ai"],
    courseSlugs: [],
    channelUrl: "https://www.youtube.com/@3blue1brown",
  },
  {
    id: "ds-freecodecamp-sql",
    title: "SQL Tutorial - Full Database Course for Beginners",
    channel: "freeCodeCamp.org",
    category: "Data Science & SQL",
    description:
      "Relational database fundamentals, schema design, SELECT queries, joins, aggregations, and nested queries.",
    youtubeVideoId: "HXV3zeQKqGY",
    durationLabel: "4h 20m",
    level: "BEGINNER",
    topics: ["sql", "databases", "data science", "data analysis"],
    courseSlugs: [],
    channelUrl: "https://www.youtube.com/@freecodecamp",
  },
  {
    id: "math-3b1b-linear-algebra",
    title: "Essence of Linear Algebra (Playlist)",
    channel: "3Blue1Brown",
    category: "Math & Linear Algebra",
    description:
      "Intuitive geometric animations for vectors, linear transformations, matrices, determinants, and eigenvectors.",
    youtubePlaylistId: "PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab",
    durationLabel: "Playlist",
    level: "INTERMEDIATE",
    topics: ["linear algebra", "vectors", "matrices", "math", "machine learning"],
    courseSlugs: [],
    channelUrl: "https://www.youtube.com/@3blue1brown",
  },
];

export function getYouTubeEmbedUrl(lecture: Pick<VideoLecture, "youtubeVideoId" | "youtubePlaylistId">): string | null {
  if (lecture.youtubeVideoId) {
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(lecture.youtubeVideoId)}?rel=0`;
  }
  if (lecture.youtubePlaylistId) {
    return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(lecture.youtubePlaylistId)}&rel=0`;
  }
  return null;
}

export function getYouTubeWatchUrl(lecture: Pick<VideoLecture, "youtubeVideoId" | "youtubePlaylistId">): string | null {
  if (lecture.youtubeVideoId) {
    return `https://www.youtube.com/watch?v=${encodeURIComponent(lecture.youtubeVideoId)}`;
  }
  if (lecture.youtubePlaylistId) {
    return `https://www.youtube.com/playlist?list=${encodeURIComponent(lecture.youtubePlaylistId)}`;
  }
  return null;
}

/**
 * Extracts a YouTube videoId or playlistId from common YouTube URLs.
 */
export function parseYouTubeUrl(rawUrl: string): {
  youtubeVideoId?: string;
  youtubePlaylistId?: string;
} | null {
  try {
    const url = new URL(rawUrl.trim());
    const host = url.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const videoId = url.pathname.replace(/^\//, "").split("/")[0];
      return videoId ? { youtubeVideoId: videoId } : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const listId = url.searchParams.get("list");
      const vId = url.searchParams.get("v");

      if (vId) {
        return listId ? { youtubeVideoId: vId, youtubePlaylistId: listId } : { youtubeVideoId: vId };
      }
      if (listId) {
        return { youtubePlaylistId: listId };
      }
      if (url.pathname.startsWith("/embed/")) {
        const embedId = url.pathname.replace("/embed/", "").split("/")[0];
        if (embedId && embedId !== "videoseries") {
          return { youtubeVideoId: embedId };
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function getVideosForCourse(courseSlug: string): VideoLecture[] {
  return CURATED_VIDEO_LECTURES.filter((v) => v.courseSlugs.includes(courseSlug));
}

export function getVideosForTopic(courseSlug: string, topicTitle: string): VideoLecture[] {
  const courseVideos = getVideosForCourse(courseSlug);
  const normalized = topicTitle.toLowerCase();
  const matched = courseVideos.filter((v) =>
    v.topics.some((t) => normalized.includes(t) || t.includes(normalized))
  );
  return matched.length > 0 ? matched : courseVideos;
}
