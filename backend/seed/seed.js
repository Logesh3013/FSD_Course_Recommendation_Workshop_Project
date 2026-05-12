import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Review from "../models/Review.js";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/course_recommendation";

const sampleCourses = [
  {
    title: "Complete React Developer",
    description:
      "Hooks, context, performance patterns, and production-ready React apps.",
    tags: ["react", "javascript", "frontend", "web"],
  },
  {
    title: "Node.js Microservices",
    description: "Design scalable APIs with Express, MongoDB, and Docker.",
    tags: ["node", "backend", "mongodb", "api"],
  },
  {
    title: "Python for Data Science",
    description: "NumPy, pandas, and visualization with real datasets.",
    tags: ["python", "data-science", "machine-learning"],
  },
  {
    title: "UI/UX Design Fundamentals",
    description: "Typography, layout, accessibility, and design systems.",
    tags: ["design", "ui", "figma"],
  },
  {
    title: "AWS Cloud Practitioner",
    description: "Core AWS services, billing, security, and architecture basics.",
    tags: ["aws", "cloud", "devops"],
  },
  {
    title: "Docker & Kubernetes",
    description: "Containerize apps and orchestrate clusters in production.",
    tags: ["docker", "kubernetes", "devops", "cloud"],
  },
  {
    title: "TypeScript Deep Dive",
    description: "Advanced types, generics, and patterns for large codebases.",
    tags: ["typescript", "javascript", "frontend"],
  },
  {
    title: "MongoDB Mastery",
    description: "Schema design, aggregation, indexing, and scaling.",
    tags: ["mongodb", "database", "backend"],
  },
  {
    title: "Machine Learning Basics",
    description: "Supervised learning, evaluation, and scikit-learn workflows.",
    tags: ["machine-learning", "python", "data-science"],
  },
  {
    title: "GraphQL API Design",
    description: "Queries, mutations, subscriptions, and Apollo Server.",
    tags: ["graphql", "api", "node", "backend"],
  },
  {
    title: "Responsive CSS & Tailwind",
    description: "Modern layouts, grids, and utility-first styling.",
    tags: ["css", "tailwind", "frontend", "web"],
  },
  {
    title: "Cybersecurity Essentials",
    description: "Threat modeling, OWASP, and secure coding practices.",
    tags: ["security", "networking", "backend"],
  },
];

async function seed() {
  await mongoose.connect(uri);
  console.log("Connected for seeding");

  await Review.deleteMany({});
  await Course.deleteMany({});
  await User.deleteMany({});

  const adminPass = await bcrypt.hash("admin123", 10);
  const userPass = await bcrypt.hash("user123", 10);

  const admin = await User.create({
    name: "Admin User",
    email: "admin@example.com",
    password: adminPass,
    interests: ["react", "node", "mongodb"],
    role: "admin",
  });

  const demo = await User.create({
    name: "Demo Learner",
    email: "demo@example.com",
    password: userPass,
    interests: ["python", "data-science", "machine-learning"],
    role: "user",
  });

  const courses = await Course.insertMany(
    sampleCourses.map((c) => ({
      ...c,
      tags: c.tags.map((t) => t.toLowerCase()),
      averageRating: 0,
      reviewCount: 0,
    }))
  );

  // Seed a few reviews so averageRating / trending work
  const reviewSeeds = [
    { userId: admin._id, courseId: courses[0]._id, rating: 5, comment: "Excellent!" },
    { userId: demo._id, courseId: courses[0]._id, rating: 4, comment: "Very good" },
    { userId: admin._id, courseId: courses[1]._id, rating: 5, comment: "Solid backend course" },
    { userId: demo._id, courseId: courses[2]._id, rating: 5, comment: "Great for ML intro" },
    { userId: admin._id, courseId: courses[2]._id, rating: 4, comment: "Clear examples" },
    { userId: demo._id, courseId: courses[3]._id, rating: 4, comment: "Nice design focus" },
    { userId: admin._id, courseId: courses[4]._id, rating: 3, comment: "Good overview" },
    { userId: demo._id, courseId: courses[5]._id, rating: 5, comment: "Best DevOps intro" },
  ];

  await Review.insertMany(reviewSeeds);

  for (const c of courses) {
    const agg = await Review.aggregate([
      { $match: { courseId: c._id } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    const avg = agg[0]?.avg ?? 0;
    const count = agg[0]?.count ?? 0;
    await Course.findByIdAndUpdate(c._id, {
      averageRating: Math.round(avg * 100) / 100,
      reviewCount: count,
    });
  }

  console.log("Seed complete.");
  console.log("Admin: admin@example.com / admin123");
  console.log("User:  demo@example.com / user123");
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
