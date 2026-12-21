import { CalendarIcon, TimerIcon } from "@radix-ui/react-icons";
import { Link } from "react-router-dom";
import { isProjectEligibleForRegistration, toProjectSlug } from "./projectsApi";

const ProjectCard = ({
  title,
  date,
  compressedLink,
  duration,
  image,
}) => {
  const isEligible = isProjectEligibleForRegistration({ date });
  const registerPath = `/open-projects/register?project=${encodeURIComponent(
    toProjectSlug(title)
  )}`;

  return (
    <div className="project-card">
      <img src={image.url} alt={title} className="project-image" />
      <h2 className="project-title">{title}</h2>
      <p className="project-date">
        <CalendarIcon /> {date.substring(0, 10)}
      </p>
      <p className="project-date">
        <TimerIcon /> {duration} weeks
      </p>

      {/* <p className="project-details">{description}</p> */}
      <div className="project-card-actions">
        <a
          href={compressedLink}
          target="_blank"
          rel="noreferrer"
          className="button"
        >
          Learn more
        </a>
        {isEligible && (
          <Link to={registerPath} className="project-register-btn">
            Register
          </Link>
        )}
      </div>
    </div>
  );
};

export default ProjectCard;
