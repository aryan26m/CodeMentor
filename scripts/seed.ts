import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../lib/db";
import { User } from "../models/User";
import { Badge } from "../models/Badge";
import { Course } from "../models/Course";
import { Topic } from "../models/Topic";
import { Lesson } from "../models/Lesson";
import { Exercise } from "../models/Exercise";
import { SEED_COURSES } from "./seed-data";

async function seed() {
  await connectDB();
  console.log("Connected to MongoDB. Seeding users, badges, and curriculum...");

  const adminPasswordHash = await bcrypt.hash("Admin@1234", 12);
  const learnerPasswordHash = await bcrypt.hash("Learner@1234", 12);

  await User.findOneAndUpdate(
    { email: "admin@codementor.local" },
    {
      $setOnInsert: {
        name: "Platform Admin",
        email: "admin@codementor.local",
        passwordHash: adminPasswordHash,
        role: "ADMIN",
        plan: "PRO",
        preferredLanguage: "python",
      },
    },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { email: "learner@codementor.local" },
    {
      $setOnInsert: {
        name: "Demo Learner",
        email: "learner@codementor.local",
        passwordHash: learnerPasswordHash,
        role: "LEARNER",
        plan: "FREE",
        preferredLanguage: "python",
        currentStreak: 3,
        longestStreak: 5,
        lastActiveAt: new Date(),
      },
    },
    { upsert: true, new: true }
  );

  const defaultBadges = [
    {
      code: "FIRST_SOLVE",
      name: "First Solve",
      description: "Passed all test cases on your first coding exercise.",
      icon: "trophy",
    },
    {
      code: "STREAK_7",
      name: "7-Day Streak",
      description: "Practised coding for 7 consecutive days.",
      icon: "flame",
    },
    {
      code: "EXERCISES_10",
      name: "10 Exercises",
      description: "Solved 10 coding exercises across any course.",
      icon: "code",
    },
    {
      code: "TOPIC_MASTER",
      name: "Topic Master",
      description: "Reached 80+ mastery score on any topic.",
      icon: "award",
    },
  ];

  for (const badge of defaultBadges) {
    await Badge.findOneAndUpdate(
      { code: badge.code },
      { $setOnInsert: badge },
      { upsert: true }
    );
  }

  let totalExercises = 0;

  for (const cData of SEED_COURSES) {
    const course = await Course.findOneAndUpdate(
      { slug: cData.slug },
      {
        $setOnInsert: {
          title: cData.title,
          slug: cData.slug,
          description: cData.description,
          difficulty: cData.difficulty,
          tags: cData.tags,
          published: true,
        },
      },
      { upsert: true, new: true }
    );

    for (let tIdx = 0; tIdx < cData.topics.length; tIdx++) {
      const tData = cData.topics[tIdx];
      const topic = await Topic.findOneAndUpdate(
        { courseId: course._id, title: tData.title },
        {
          $setOnInsert: {
            courseId: course._id,
            title: tData.title,
            description: tData.description,
            order: tIdx,
          },
        },
        { upsert: true, new: true }
      );

      for (let lIdx = 0; lIdx < tData.lessons.length; lIdx++) {
        const lData = tData.lessons[lIdx];
        await Lesson.findOneAndUpdate(
          { topicId: topic._id, title: lData.title },
          {
            $setOnInsert: {
              topicId: topic._id,
              title: lData.title,
              markdownContent: lData.markdownContent,
              order: lIdx,
            },
          },
          { upsert: true, new: true }
        );
      }

      for (let eIdx = 0; eIdx < tData.exercises.length; eIdx++) {
        const eData = tData.exercises[eIdx];
        await Exercise.findOneAndUpdate(
          { topicId: topic._id, title: eData.title },
          {
            $setOnInsert: {
              topicId: topic._id,
              title: eData.title,
              description: eData.description,
              difficulty: eData.difficulty,
              conceptTags: eData.conceptTags,
              starterCode: eData.starterCode,
              referenceSolution: eData.referenceSolution,
              testCases: eData.testCases,
              limits: {
                timeLimitMs: 2000,
                memoryLimitMb: 128,
                strictOutput: false,
              },
              published: true,
              order: eIdx,
            },
          },
          { upsert: true, new: true }
        );
        totalExercises += 1;
      }
    }
  }

  console.log(
    `Seed complete: ${SEED_COURSES.length} courses, ${totalExercises} exercises.`
  );
  console.log("  Admin   -> admin@codementor.local / Admin@1234");
  console.log("  Learner -> learner@codementor.local / Learner@1234");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
