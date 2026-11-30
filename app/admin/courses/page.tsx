"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Edit3, Plus, Trash2 } from "lucide-react";

interface AdminExercise {
  id: string;
  title: string;
  difficulty: string;
  published: boolean;
}

interface AdminLesson {
  id: string;
  title: string;
}

interface AdminTopic {
  id: string;
  title: string;
  order: number;
  lessons: AdminLesson[];
  exercises: AdminExercise[];
}

interface AdminCourse {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: string;
  published: boolean;
  topics: AdminTopic[];
}

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("BEGINNER");
  const [error, setError] = useState("");

  async function loadCourses() {
    const res = await fetch("/api/admin/courses");
    const data = await res.json();
    setCourses(data.courses ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/courses")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setCourses(data.courses ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateCourse(e: FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        slug,
        description,
        difficulty,
        tags: [],
        published: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.error?.message || "Failed to create course");
      return;
    }
    setTitle("");
    setSlug("");
    setDescription("");
    loadCourses();
  }

  async function handleAddTopic(courseId: string) {
    const topicTitle = window.prompt("New topic title:");
    if (!topicTitle) return;
    await fetch("/api/admin/topics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, title: topicTitle, order: 0 }),
    });
    loadCourses();
  }

  async function handleAddLesson(topicId: string) {
    const lessonTitle = window.prompt("New lesson title:");
    if (!lessonTitle) return;
    await fetch("/api/admin/lessons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topicId,
        title: lessonTitle,
        markdownContent: `# ${lessonTitle}\n\nWrite lesson content here.`,
        order: 0,
      }),
    });
    loadCourses();
  }

  async function handleAddExercise(topicId: string) {
    const exTitle = window.prompt("New exercise title:");
    if (!exTitle) return;
    await fetch("/api/admin/exercises", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topicId,
        title: exTitle,
        description: `Solve **${exTitle}**.`,
        difficulty: "BEGINNER",
        starterCode: { python: "def solve():\n    pass\n" },
        testCases: [{ input: "", expectedOutput: "ok", isHidden: false, weight: 1 }],
        published: false,
      }),
    });
    loadCourses();
  }

  async function handleDeleteCourse(id: string) {
    if (!window.confirm("Delete this course and its topics?")) return;
    await fetch(`/api/admin/courses/${id}`, { method: "DELETE" });
    loadCourses();
  }

  return (
    <main className="max-w-6xl w-full mx-auto px-6 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Manage Courses &amp; Curriculum
          </h1>
          <p className="text-sm text-slate-400">
            Create courses, topics, lessons, and edit exercise test cases.
          </p>
        </div>
        <Link href="/admin" className="text-sm text-slate-400 hover:text-white">
          ← Admin Home
        </Link>
      </div>

      <form
        onSubmit={handleCreateCourse}
        className="p-6 rounded-xl bg-slate-900/70 border border-slate-800 space-y-4"
      >
        <h2 className="font-semibold text-white">Create New Course</h2>
        {error && <p className="text-sm text-rose-400">{error}</p>}
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Course Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm"
          />
          <input
            type="text"
            required
            placeholder="slug-like-this"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm"
          />
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm"
          >
            <option value="BEGINNER">BEGINNER</option>
            <option value="INTERMEDIATE">INTERMEDIATE</option>
            <option value="ADVANCED">ADVANCED</option>
          </select>
        </div>
        <textarea
          required
          minLength={10}
          placeholder="Course description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Course
        </button>
      </form>

      {loading ? (
        <p className="text-slate-400 text-sm">Loading courses...</p>
      ) : (
        <div className="space-y-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {course.title}{" "}
                    <span className="text-xs text-slate-400 font-normal">
                      ({course.slug})
                    </span>
                  </h3>
                  <p className="text-sm text-slate-400">{course.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddTopic(course.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white cursor-pointer"
                  >
                    + Topic
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(course.id)}
                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    aria-label="Delete course"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-3 pl-4 border-l border-slate-800">
                {course.topics.map((topic) => (
                  <div
                    key={topic.id}
                    className="p-4 rounded-lg bg-slate-950/60 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm text-slate-200">
                        {topic.title}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddLesson(topic.id)}
                          className="text-xs text-indigo-400 hover:underline cursor-pointer"
                        >
                          + Lesson
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddExercise(topic.id)}
                          className="text-xs text-emerald-400 hover:underline cursor-pointer"
                        >
                          + Exercise
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                      {topic.lessons.map((l) => (
                        <span
                          key={l.id}
                          className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300"
                        >
                          Lesson: {l.title}
                        </span>
                      ))}
                      {topic.exercises.map((ex) => (
                        <Link
                          key={ex.id}
                          href={`/admin/exercises/${ex.id}/edit`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20"
                        >
                          <Edit3 className="h-3 w-3" />
                          {ex.title} {!ex.published && "(Draft)"}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
