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

const ASSIGNMENT_URLS_BY_SLUG = {
  // Magnetic Funnel
  "stochastic-modelling-and-bayesian-inference-in-magnetic-granular-flow":
    "https://forms.gle/3z4PgLJXTHo3uJFK7",
  "magnetic-funnel": "https://forms.gle/3z4PgLJXTHo3uJFK7",

  // Artifact Removal from Astro Images
  "artifact-removal-in-astro-images": "https://forms.gle/E8kf7d14ntvkJszJ7",
  "artifact-removal-from-astro-images": "https://forms.gle/E8kf7d14ntvkJszJ7",

  // Virtual Radio Telescope
  "virtual-radio-telescope":
    "https://docs.google.com/forms/d/e/1FAIpQLSc2BCvlSnXx3g9QJf1Qnt8LEc9iSUvTcJLp9e7ynbMZvwU2-A/viewform",

  // Elliptic Curve Cryptography
  "design-and-implementation-of-a-custom-secure-network-protocol-with-elliptic-curve-cryptography":
    "https://docs.google.com/forms/d/e/1FAIpQLSceJ-wheO15H2CQJMxO-6oYwbk3fYl-D75LE4i7Pfycul1rqQ/viewform",
  "elliptic-curve-cryptography":
    "https://docs.google.com/forms/d/e/1FAIpQLSceJ-wheO15H2CQJMxO-6oYwbk3fYl-D75LE4i7Pfycul1rqQ/viewform",

  // Tiny Physics
  "tinyphysics-exoplanet-mass-inference-from-transit-timing-variations":
    "https://tally.so/r/OQP8GA",
  "tiny-physics": "https://tally.so/r/OQP8GA",

  // Macroscopic Quasiparticles
  "macroscopic-quasiparticles":
    "https://docs.google.com/forms/d/e/1FAIpQLSeKH51tMpS2U1vqNJwh2ehmuK3Y1h53CE7GFrDF9QwJn1ByRA/viewform?usp=publish-editor",
};

export function getProjectAssignmentUrl(projectTitle = "") {
  const slug = toProjectSlug(projectTitle);
  return ASSIGNMENT_URLS_BY_SLUG[slug] || null;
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
