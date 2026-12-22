import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Footer from "../Footer/Footer";
import {
  fetchOpenProjects,
  isProjectEligibleForRegistration,
  toProjectSlug,
} from "./projectsApi";
import "./ProjectRegistration.css";

const PROXY_ENDPOINT = "/.netlify/functions/register";
const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const YEAR_OPTIONS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Other"];

const INITIAL_FORM = {
  name: "",
  email: "",
  collegeOption: "",
  otherCollege: "",
  rollNumber: "",
  branch: "",
  year: "",
  project: "",
};

export default function ProjectRegistration() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState("");

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // { type: "success" | "error", message: string }

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    let active = true;
    setProjectsLoading(true);
    setProjectsError("");

    fetchOpenProjects()
      .then((items) => {
        if (!active) return;
        const eligibleItems = items.filter(isProjectEligibleForRegistration);
        setProjects(eligibleItems);

        const requestedProject = searchParams.get("project");
        if (requestedProject) {
          const normalized = requestedProject.trim().toLowerCase();
          const matched = items.find(
            (item) =>
              toProjectSlug(item.title) === normalized ||
              item.title.toLowerCase() === normalized
          );
          if (matched && isProjectEligibleForRegistration(matched)) {
            setFormData((prev) =>
              prev.project ? prev : { ...prev, project: matched.title }
            );
          } else if (matched) {
            setErrors((prev) => ({
              ...prev,
              project: `Registration is not available for "${matched.title}". Only projects published on or after 1 December 2026 are open for registration.`,
            }));
          }
        }
      })
      .catch((error) => {
        if (!active) return;
        setProjectsError(
          error.message || "Unable to load Open Projects right now."
        );
      })
      .finally(() => {
        if (active) setProjectsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchParams]);

  const isIITRoorkee = formData.collegeOption === "IIT Roorkee";
  const isOtherCollege = formData.collegeOption === "Other";

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSubmitStatus(null);
    clearFieldError(name);

    if (name === "collegeOption") {
      setFormData((prev) => ({
        ...prev,
        collegeOption: value,
        otherCollege: value === "Other" ? prev.otherCollege : "",
        rollNumber: value === "IIT Roorkee" ? prev.rollNumber : "",
      }));
      clearFieldError("college");
      clearFieldError("rollNumber");
      return;
    }

    if (name === "otherCollege") {
      clearFieldError("college");
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resolveCollegeValue = () => {
    if (formData.collegeOption === "IIT Roorkee") return "IIT Roorkee";
    if (formData.collegeOption === "Other") return formData.otherCollege.trim();
    return "";
  };

  const validate = () => {
    const nextErrors = {};
    const collegeValue = resolveCollegeValue();

    if (!formData.name.trim()) {
      nextErrors.name = "Full Name is required.";
    }

    if (!formData.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!formData.collegeOption) {
      nextErrors.college = "Please select your College / Institute.";
    } else if (isOtherCollege && !collegeValue) {
      nextErrors.college = "Please enter your College / Institute name.";
    }

    if (isIITRoorkee && !formData.rollNumber.trim()) {
      nextErrors.rollNumber =
        "Roll Number is required for IIT Roorkee students.";
    }

    if (!formData.branch.trim()) {
      nextErrors.branch = "Branch / Department is required.";
    }

    if (!formData.year) {
      nextErrors.year = "Please select your year.";
    }

    if (!formData.project) {
      nextErrors.project = "Please select a project.";
    } else {
      const selectedProject = projects.find(
        (item) => item.title === formData.project
      );
      if (
        !selectedProject ||
        !isProjectEligibleForRegistration(selectedProject)
      ) {
        nextErrors.project =
          "Selected project is not eligible for registration. Only projects published on or after 1 December 2026 are allowed.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitStatus(null);
    if (!validate()) return;

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      college: resolveCollegeValue(),
      rollNumber: isIITRoorkee ? formData.rollNumber.trim() : "",
      branch: formData.branch.trim(),
      year: formData.year,
      project: formData.project,
      projectSlug: toProjectSlug(formData.project),
    };

    setIsSubmitting(true);
    try {
      let response = await window.fetch(PROXY_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 404 && APPS_SCRIPT_URL) {
        response = await window.fetch(APPS_SCRIPT_URL, {
          method: "POST",
          headers: {
            "Content-Type": "text/plain;charset=utf-8",
          },
          body: JSON.stringify(payload),
        });
      }

      if (!response.ok) {
        let errorMessage = `Server responded with status ${response.status}.`;
        try {
          const errJson = await response.json();
          if (errJson?.error) errorMessage = errJson.error;
        } catch {
          // ignore non-JSON error body
        }
        throw new Error(errorMessage);
      }

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("Received an invalid response from the server.");
      }

      if (!result || result.ok !== true) {
        throw new Error(
          result?.error || "Registration could not be completed."
        );
      }

      setFormData(INITIAL_FORM);
      setErrors({});
      navigate("/open-projects", {
        replace: true,
        state: {
          registrationSuccess: {
            project: result.project || payload.project,
            email: payload.email,
            emailSent: result.emailSent === true,
            assignmentUrl:
              typeof result.assignmentUrl === "string"
                ? result.assignmentUrl
                : "",
            assignmentRequired: Boolean(result.assignmentRequired),
          },
        },
      });
    } catch (error) {
      setSubmitStatus({
        type: "error",
        message:
          error.message ||
          "Failed to submit registration. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="projects-container project-reg-container">
      <section className="project-reg-section">
        <div className="project-reg-header">
          <h1>Open Projects Registration</h1>
          <p className="project-reg-subtitle">
            Register to join an Open Project with Physics and Astronomy Club,
            IIT Roorkee.
          </p>
        </div>

        <div className="project-reg-card">
          <form
            className="project-reg-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="reg-field">
              <label htmlFor="reg-name">
                Full Name <span className="reg-required">*</span>
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                disabled={isSubmitting}
                required
              />
              {errors.name && <p className="reg-error">{errors.name}</p>}
            </div>

            <div className="reg-field">
              <label htmlFor="reg-email">
                Email <span className="reg-required">*</span>
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                disabled={isSubmitting}
                required
              />
              {errors.email && <p className="reg-error">{errors.email}</p>}
            </div>

            <div className="reg-field">
              <label htmlFor="reg-college">
                College / Institute <span className="reg-required">*</span>
              </label>
              <select
                id="reg-college"
                name="collegeOption"
                value={formData.collegeOption}
                onChange={handleChange}
                disabled={isSubmitting}
                required
              >
                <option value="">Select College / Institute</option>
                <option value="IIT Roorkee">IIT Roorkee</option>
                <option value="Other">Other College / Institute</option>
              </select>

              {isOtherCollege && (
                <input
                  id="reg-other-college"
                  name="otherCollege"
                  type="text"
                  className="reg-sub-input"
                  value={formData.otherCollege}
                  onChange={handleChange}
                  placeholder="Enter your college / institute name"
                  disabled={isSubmitting}
                  required
                />
              )}
              {errors.college && <p className="reg-error">{errors.college}</p>}
            </div>

            {isIITRoorkee && (
              <div className="reg-field">
                <label htmlFor="reg-roll">
                  Roll Number <span className="reg-required">*</span>
                </label>
                <input
                  id="reg-roll"
                  name="rollNumber"
                  type="text"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  placeholder="Enter your IIT Roorkee roll number"
                  disabled={isSubmitting}
                  required
                />
                {errors.rollNumber && (
                  <p className="reg-error">{errors.rollNumber}</p>
                )}
              </div>
            )}

            <div className="reg-field">
              <label htmlFor="reg-branch">
                Branch / Department <span className="reg-required">*</span>
              </label>
              <input
                id="reg-branch"
                name="branch"
                type="text"
                value={formData.branch}
                onChange={handleChange}
                placeholder="e.g., Physics, CSE, ECE"
                disabled={isSubmitting}
                required
              />
              {errors.branch && <p className="reg-error">{errors.branch}</p>}
            </div>

            <div className="reg-field">
              <label htmlFor="reg-year">
                Year <span className="reg-required">*</span>
              </label>
              <select
                id="reg-year"
                name="year"
                value={formData.year}
                onChange={handleChange}
                disabled={isSubmitting}
                required
              >
                <option value="">Select Year</option>
                {YEAR_OPTIONS.map((yearOption) => (
                  <option key={yearOption} value={yearOption}>
                    {yearOption}
                  </option>
                ))}
              </select>
              {errors.year && <p className="reg-error">{errors.year}</p>}
            </div>

            <div className="reg-field">
              <label htmlFor="reg-project">
                Project <span className="reg-required">*</span>
              </label>
              <select
                id="reg-project"
                name="project"
                value={formData.project}
                onChange={handleChange}
                disabled={isSubmitting || projectsLoading}
                required
              >
                <option value="">
                  {projectsLoading
                    ? "Loading projects..."
                    : "Select a Project"}
                </option>
                {projects.map((project) => (
                  <option key={project.title} value={project.title}>
                    {project.title}
                  </option>
                ))}
              </select>
              {projectsError && (
                <p className="reg-error">{projectsError}</p>
              )}
              {errors.project && <p className="reg-error">{errors.project}</p>}
            </div>

            {submitStatus && (
              <div
                className={`reg-status ${
                  submitStatus.type === "success"
                    ? "reg-status-success"
                    : "reg-status-error"
                }`}
                role="status"
              >
                {submitStatus.message}
              </div>
            )}

            <div className="reg-actions">
              <button
                type="submit"
                className="reg-submit-btn"
                disabled={isSubmitting || projectsLoading}
              >
                {isSubmitting ? "Submitting..." : "Register"}
              </button>
              <Link to="/open-projects" className="button reg-back-link">
                Back to Open Projects
              </Link>
            </div>
          </form>
        </div>
      </section>

      <div className="footer">
        <Footer />
      </div>
    </div>
  );
}
