/* ==========================================================
   PORTFOLIO CONFIG: the only file you need to edit for
   your personal info and settings.
   Experience, education, skills and certifications live in
   linkedin.json.
   ========================================================== */
window.PORTFOLIO_CONFIG = {
  // ---------- About you ----------
  name: "M.A.Harshana Praveen Manchanayaka",
  title: "Aspiring AI/ML Engineer | Python Developer | Computer Science Undergraduate",
  tagline: "Building ideas into intelligent solutions.",
  bio: [
    "I’m Harshana Praveen, a Computer Science undergraduate at the University of Jaffna, passionate about Python development, data analysis, and Artificial Intelligence.",
    "I enjoy transforming ideas into practical projects and exploring how machine learning can solve real-world problems. Currently, I’m developing my skills in AI/ML, software development, and data-driven technologies while continuously learning and building projects."
  ],
  location: "Gampaha, Sri Lanka",
  email: "harshanapraveen836@gmail.com",

  // ---------- Links ----------
  githubUsername: "harshana-2004",
  linkedinUrl: "https://www.linkedin.com/in/harshana-praveen-b8548b356/",
  resumeUrl: "assets/resume.pdf",   // put your PDF here, or set to "" to hide the button
  photo: "assets/photo.jpeg",                         // e.g. "assets/photo.jpg". Leave "" to use your GitHub avatar
  photoAlt: "Portrait of M.A.Harshana Praveen Manchanayaka",

  // ---------- SEO (also edit the static tags in index.html) ----------
  siteUrl: "https://harshana-2004.github.io/",
  description: "Portfolio of M.A.Harshana Praveen Manchanayaka, an aspiring AI/ML engineer and Python developer.",

  // ---------- GitHub (live, via the public REST API) ----------
  github: {
    sortBy: "updated",            // "updated" or "stars"
    maxRepos: 6,                  // how many repo cards to show
    pinned: [],                   // repo names to show first, e.g. ["my-bank-app", "ml-notes"]
    exclude: [],                  // repo names to hide
    includeForks: false,
    includeArchived: false,
    cacheMinutes: 10,             // localStorage cache to avoid API rate limits
    showContributionGraph: true,  // uses the free ghchart.rshah.org image service
    graphColor: "6d5efc"          // hex without #
  }
};
