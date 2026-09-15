import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  PlayCircle,
  Clock3,
  BookOpen,
  Sparkles,
} from "lucide-react";

import "./CourseContent.css";

const CourseContent = () => {
  const navigate = useNavigate();
  const { courseId } = useParams();

  // =====================================================
  // DEMO COURSE DATA
  // This will later come from the backend/database.
  // =====================================================

  const demoCourse = {
    id: courseId || "spiritual-healing",
    title: "Spiritual Healing",
    description:
      "A guided journey to understand yourself, restore inner balance and develop a deeper connection with your spiritual energy.",
    duration: "6 Weeks",
    lessons: 6,
    level: "Beginner",
  };

  const modules = [
    {
      id: 1,
      title: "Module 1 — Introduction to Spiritual Healing",
      lessons: [
        {
          id: 1,
          title: "Understanding Spiritual Healing",
          description:
            "Learn the basic principles of spiritual healing and how it can support your inner journey.",
          duration: "12 min",
          youtubeVideoId: "inpok4MKVLM",
        },
        {
          id: 2,
          title: "Creating Your Healing Space",
          description:
            "Understand how to create a calm and peaceful environment for your spiritual practice.",
          duration: "10 min",
          youtubeVideoId: "inpok4MKVLM",
        },
      ],
    },
    {
      id: 2,
      title: "Module 2 — Energy & Inner Balance",
      lessons: [
        {
          id: 3,
          title: "Understanding Your Energy",
          description:
            "Explore the relationship between awareness, energy and emotional balance.",
          duration: "15 min",
          youtubeVideoId: "inpok4MKVLM",
        },
        {
          id: 4,
          title: "Mindful Breathing Practice",
          description:
            "A simple guided practice to bring your attention back to the present moment.",
          duration: "8 min",
          youtubeVideoId: "inpok4MKVLM",
        },
      ],
    },
    {
      id: 3,
      title: "Module 3 — Daily Healing Practice",
      lessons: [
        {
          id: 5,
          title: "Building a Daily Spiritual Routine",
          description:
            "Learn how to develop a simple and consistent spiritual practice.",
          duration: "11 min",
          youtubeVideoId: "inpok4MKVLM",
        },
        {
          id: 6,
          title: "Closing Your Healing Practice",
          description:
            "End your practice with grounding, reflection and gratitude.",
          duration: "9 min",
          youtubeVideoId: "inpok4MKVLM",
        },
      ],
    },
  ];

  // =====================================================
  // STATE
  // =====================================================

  const [activeLesson, setActiveLesson] = useState(
    modules[0].lessons[0]
  );

  const [openModules, setOpenModules] = useState({
    1: true,
    2: false,
    3: false,
  });

  const [completedLessons, setCompletedLessons] =
    useState([]);

  // =====================================================
  // MODULE TOGGLE
  // =====================================================

  const toggleModule = (moduleId) => {
    setOpenModules((previous) => ({
      ...previous,
      [moduleId]: !previous[moduleId],
    }));
  };

  // =====================================================
  // SELECT LESSON
  // =====================================================

  const handleLessonSelect = (lesson) => {
    setActiveLesson(lesson);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================================
  // COMPLETE LESSON
  // =====================================================

  const markLessonComplete = () => {
    setCompletedLessons((previous) => {
      if (previous.includes(activeLesson.id)) {
        return previous;
      }

      return [...previous, activeLesson.id];
    });
  };

  const isCompleted = completedLessons.includes(
    activeLesson.id
  );

  const totalLessons = modules.reduce(
    (total, module) =>
      total + module.lessons.length,
    0
  );

  const progress =
    totalLessons > 0
      ? Math.round(
          (completedLessons.length / totalLessons) *
            100
        )
      : 0;

  return (
    <div className="course-content-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="course-content-header">

        <div className="course-content-header-inner">

          <button
            className="course-back-btn"
            onClick={() =>
              navigate("/user/dashboard")
            }
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="course-header-title">

            <span>
              <Sparkles size={14} />
              My Learning
            </span>

            <h1>{demoCourse.title}</h1>

          </div>

        </div>

      </header>

      {/* =================================================
          MAIN
      ================================================= */}

      <main className="course-content-main">

        {/* COURSE INTRO */}

        <section className="course-intro-card">

          <div className="course-intro-content">

            <span className="course-intro-badge">
              <Sparkles size={14} />
              Your Learning Journey
            </span>

            <h2>
              {demoCourse.title}
            </h2>

            <p>
              {demoCourse.description}
            </p>

            <div className="course-info-row">

              <span>
                <Clock3 size={16} />
                {demoCourse.duration}
              </span>

              <span>
                <BookOpen size={16} />
                {demoCourse.lessons} Lessons
              </span>

              <span>
                <Sparkles size={16} />
                {demoCourse.level}
              </span>

            </div>

          </div>

          <div className="course-progress-box">

            <div className="course-progress-circle">

              <strong>
                {progress}%
              </strong>

              <span>Complete</span>

            </div>

            <p>
              {completedLessons.length} of{" "}
              {totalLessons} lessons completed
            </p>

          </div>

        </section>

        {/* =================================================
            CONTENT LAYOUT
        ================================================= */}

        <section className="course-learning-layout">

          {/* =================================================
              LESSON AREA
          ================================================= */}

          <div className="course-video-section">

            <div className="course-section-label">
              <span>Currently Learning</span>

              <h2>
                {activeLesson.title}
              </h2>
            </div>

            {/* YOUTUBE VIDEO */}

            <div className="course-video-card">

              <div className="course-video-wrapper">

                <iframe
                  src={`https://www.youtube.com/embed/${activeLesson.youtubeVideoId}`}
                  title={activeLesson.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />

              </div>

            </div>

            {/* LESSON DETAILS */}

            <div className="course-lesson-details">

              <div className="course-lesson-heading">

                <div>
                  <span className="course-lesson-label">
                    Lesson
                  </span>

                  <h3>
                    {activeLesson.title}
                  </h3>
                </div>

                <span className="course-lesson-duration">
                  <Clock3 size={15} />
                  {activeLesson.duration}
                </span>

              </div>

              <p>
                {activeLesson.description}
              </p>

              <button
                className={`course-complete-btn ${
                  isCompleted
                    ? "course-completed"
                    : ""
                }`}
                onClick={markLessonComplete}
                disabled={isCompleted}
              >
                <CheckCircle2 size={18} />

                {isCompleted
                  ? "Lesson Completed"
                  : "Mark Lesson as Complete"}
              </button>

            </div>

          </div>

          {/* =================================================
              SIDEBAR
          ================================================= */}

          <aside className="course-lessons-sidebar">

            <div className="course-sidebar-heading">

              <div>
                <span>Course Content</span>

                <h3>
                  Lessons
                </h3>
              </div>

              <span className="course-lesson-count">
                {completedLessons.length}/
                {totalLessons}
              </span>

            </div>

            <div className="course-sidebar-progress">

              <div className="course-progress-track">
                <div
                  className="course-progress-fill"
                  style={{
                    width: `${progress}%`,
                  }}
                ></div>
              </div>

            </div>

            <div className="course-module-list">

              {modules.map((module) => (

                <div
                  className="course-module"
                  key={module.id}
                >

                  <button
                    className="course-module-header"
                    onClick={() =>
                      toggleModule(module.id)
                    }
                  >

                    <div>

                      <span>
                        Module {module.id}
                      </span>

                      <strong>
                        {module.title.replace(
                          `Module ${module.id} — `,
                          ""
                        )}
                      </strong>

                    </div>

                    {openModules[module.id] ? (
                      <ChevronUp size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}

                  </button>

                  {openModules[module.id] && (

                    <div className="course-module-lessons">

                      {module.lessons.map(
                        (lesson) => {

                          const lessonCompleted =
                            completedLessons.includes(
                              lesson.id
                            );

                          const lessonActive =
                            activeLesson.id ===
                            lesson.id;

                          return (
                            <button
                              className={`course-lesson-item ${
                                lessonActive
                                  ? "course-lesson-active"
                                  : ""
                              }`}
                              key={lesson.id}
                              onClick={() =>
                                handleLessonSelect(
                                  lesson
                                )
                              }
                            >

                              <div className="course-lesson-icon">

                                {lessonCompleted ? (
                                  <CheckCircle2
                                    size={17}
                                  />
                                ) : (
                                  <PlayCircle
                                    size={17}
                                  />
                                )}

                              </div>

                              <div className="course-lesson-info">

                                <strong>
                                  {lesson.title}
                                </strong>

                                <span>
                                  {lesson.duration}
                                </span>

                              </div>

                            </button>
                          );
                        }
                      )}

                    </div>

                  )}

                </div>

              ))}

            </div>

          </aside>

        </section>

      </main>

    </div>
  );
};

export default CourseContent;