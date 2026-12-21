const spaceId = import.meta.env.VITE_SPACE_ID;
const accessToken = import.meta.env.VITE_ACCESS_TOKEN;

const PROJECTS_QUERY = `query {
  projectsCollection {
    items {
      title
      description
      date
      compressedLink
      duration
      image {
        url
      }
    }
  }
}`;

export const REGISTRATION_CUTOFF_DATE = "2026-12-01";

export function isProjectEligibleForRegistration(project) {
  if (!project || typeof project.date !== "string") {
    return false;
  }

  const isoDate = project.date.trim().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate >= REGISTRATION_CUTOFF_DATE;
  }

  const parsed = Date.parse(project.date);
  if (Number.isNaN(parsed)) {
    return false;
  }
  return parsed >= Date.parse(`${REGISTRATION_CUTOFF_DATE}T00:00:00Z`);
}

export function toProjectSlug(title = "") {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function fetchOpenProjects() {
  if (!spaceId || !accessToken) {
    throw new Error("Contentful configuration is missing.");
  }

  const response = await window.fetch(
    `https://graphql.contentful.com/content/v1/spaces/${spaceId}/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ query: PROJECTS_QUERY }),
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch projects (${response.status}).`);
  }

  const { data, errors } = await response.json();
  if (errors && errors.length > 0) {
    throw new Error(errors[0].message || "Failed to load projects.");
  }

  return data?.projectsCollection?.items ?? [];
}
