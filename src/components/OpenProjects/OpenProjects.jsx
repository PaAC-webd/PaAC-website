import "./OpenProjects.css";
import Footer from "../Footer/Footer";
import ProjectCard from "./Card";
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Faq from "./Faq";
import { fetchOpenProjects, getProjectAssignmentUrl } from "./projectsApi";

export default function Events() {
  const location = useLocation();
  const navigate = useNavigate();
  const [projects, setProjects] = useState(null);
  const [registrationSuccess, setRegistrationSuccess] = useState(
    () => location.state?.registrationSuccess || null
  );

  useEffect(() => {
    if (location.state?.registrationSuccess) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!registrationSuccess) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setRegistrationSuccess(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [registrationSuccess]);

  useEffect(() => {
    fetchOpenProjects()
      .then((items) => {
        setProjects(items);
      })
      .catch((error) => {
        console.error(error);
      });
  }, []);

   useEffect(() => {
     window.scrollTo({
       top: 0,
       left: 0,
       behavior: "smooth",
     });
   });

  if (!projects) {
    return "Loading...";
  }

  const getProjectYear = (project) => {
    if (!project || typeof project.date !== "string") return null;
    const yearMatch = project.date.trim().match(/^(\d{4})/);
    if (yearMatch) return Number(yearMatch[1]);
    const parsed = new Date(project.date);
    return Number.isNaN(parsed.getTime()) ? null : parsed.getUTCFullYear();
  };

  const winterProjects2026 = projects.filter(
    (project) => getProjectYear(project) === 2026
  );
  const previousProjects = projects.filter((project) => {
    const year = getProjectYear(project);
    return year !== null && year < 2026;
  });

  return (
    <div className="projects-container">
      {/* <div className="projects-topbar">
        <Topbar />
      </div> */}
      <section className="open-projects">
        <h1>Open Projects</h1>
        <section className="faq">
          {/* <h1>FAQ</h1> */}
          <Faq />
        </section>

        {winterProjects2026.length > 0 && (
          <div className="projects-section">
            <h2 className="projects-section-heading">Open Projects 2026</h2>
            <div className="projects">
              {winterProjects2026.map((project) => (
                <ProjectCard {...project} key={project.title} />
              ))}
            </div>
          </div>
        )}

        {previousProjects.length > 0 && (
          <div className="projects-section">
            <h2 className="projects-section-heading">Previous Year Open Projects</h2>
            <div className="projects">
              {previousProjects.map((project) => (
                <ProjectCard {...project} key={project.title} />
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="footer">
        <Footer />
      </div>

      {registrationSuccess && (() => {
        const assignmentUrl =
          registrationSuccess.assignmentUrl ||
          getProjectAssignmentUrl(registrationSuccess.project);

        return (
          <div
            className="reg-modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reg-modal-title"
            onClick={() => setRegistrationSuccess(null)}
          >
            <div
              className="reg-modal-card"
              onClick={(event) => event.stopPropagation()}
            >
              <h2 id="reg-modal-title" className="reg-modal-title">
                Registration Completed Successfully!
              </h2>
              <p className="reg-modal-text">
                Your application for{" "}
                <strong>{registrationSuccess.project}</strong> has been
                successfully submitted.
              </p>
              <p className="reg-modal-text">
                {registrationSuccess.emailSent ? (
                  <>
                    A confirmation email has been sent to{" "}
                    <strong>{registrationSuccess.email}</strong>.
                  </>
                ) : (
                  <>
                    Your registration has been saved, though we could not send
                    a confirmation email to{" "}
                    <strong>{registrationSuccess.email}</strong> right now.
                  </>
                )}
              </p>

              <div className="reg-modal-assignment">
                <h3 className="reg-modal-assignment-title">
                  Next Step: Complete Your Mandatory Assignment
                </h3>
                <p className="reg-modal-assignment-text">
                  To proceed with your selected project, please complete the
                  mandatory assignment using the link below.
                </p>
                {assignmentUrl ? (
                  <a
                    href={assignmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-register-btn reg-modal-assignment-btn"
                  >
                    Complete Mandatory Assignment →
                  </a>
                ) : (
                  <p className="reg-modal-assignment-fallback">
                    No mandatory assignment link is currently configured for
                    this project. Please check your confirmation email or
                    contact the PaAC team.
                  </p>
                )}
              </div>

              <button
                type="button"
                className="button reg-modal-close-btn"
                onClick={() => setRegistrationSuccess(null)}
              >
                Close
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
