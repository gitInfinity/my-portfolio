/**
 * Repository-local project metadata.
 *
 * Only facts verifiable from this portfolio are recorded here. GitHub supplies
 * repository descriptions and languages at runtime when it is reachable.
 * Architecture, implementation claims, and metrics remain absent until they
 * are documented by the project owner or in the source repository.
 */
export const PROJECT_DETAILS = Object.freeze({
  MedlineAI: Object.freeze({
    name: 'MedlineAI',
    description: 'Repository metadata is loaded from GitHub when available.',
    language: null,
    problem: null,
    solution: null,
    architecture: Object.freeze([]),
    technologies: Object.freeze([]),
    results: null,
    repo: 'https://github.com/gitInfinity/MedlineAI',
    demo: 'assets/videos/2026-07-28 21-29-46.mkv',
    verification: 'Architecture and metrics have not been published in this portfolio.',
  }),
  FileChat: Object.freeze({
    name: 'FileChat',
    description: 'Repository metadata is loaded from GitHub when available.',
    language: null,
    problem: null,
    solution: null,
    architecture: Object.freeze([]),
    technologies: Object.freeze([]),
    results: null,
    repo: 'https://github.com/gitInfinity/FileChat',
    demo: null,
    verification: 'Architecture and metrics have not been published in this portfolio.',
  }),
  'VoiceAI-Patient-Registration': Object.freeze({
    name: 'VoiceAI-Patient-Registration',
    description: 'Repository metadata is loaded from GitHub when available.',
    language: null,
    problem: null,
    solution: null,
    architecture: Object.freeze([]),
    technologies: Object.freeze([]),
    results: null,
    repo: 'https://github.com/gitInfinity/VoiceAI-Patient-Registration',
    demo: null,
    verification: 'Architecture and metrics have not been published in this portfolio.',
  }),
});

export function getProjectDetail(repoName) {
  return PROJECT_DETAILS[repoName] || null;
}

export function getAllProjectNames() {
  return Object.keys(PROJECT_DETAILS);
}
