/**
 * Repository-local project metadata.
 *
 * Only facts verified against the source repositories are recorded here.
 * GitHub supplies repository descriptions and languages at runtime when it is
 * reachable; the local summaries keep project details available as a fallback.
 */
export const PROJECT_DETAILS = Object.freeze({
  MedlineAI: Object.freeze({
    name: 'MedlineAI',
    description: 'Repository metadata is loaded from GitHub when available.',
    language: null,
    architectureSummary: 'MedlinePlus pages are scraped, cleaned, chunked, embedded with Ollama, and stored in ChromaDB. Each question retrieves eight chunks, reranks the best five with a CrossEncoder, and sends the grounded context and chat history through LangChain to the Ollama-hosted language model. FastAPI exposes the query service, Streamlit provides the interface, and Docker Compose coordinates the application services.',
    technologies: Object.freeze(['Python 3.10', 'FastAPI', 'Streamlit', 'LangChain', 'Ollama', 'ChromaDB', 'Hugging Face CrossEncoder', 'BeautifulSoup', 'Docker Compose']),
    repo: 'https://github.com/gitInfinity/MedlineAI',
    verified: true,
  }),
  FileChat: Object.freeze({
    name: 'FileChat',
    description: 'Repository metadata is loaded from GitHub when available.',
    language: null,
    architectureSummary: 'The FastAPI upload path stores each document on disk and records its metadata in SQLite before extracting text with PyMuPDF, chunking it through LangChain, embedding it with Ollama, and persisting the vectors in ChromaDB. The query path embeds the question, retrieves relevant chunks, assembles grounded context, sends it to an OpenRouter model, and returns the answer with its sources to the Streamlit interface.',
    technologies: Object.freeze(['Python 3.12', 'FastAPI', 'Streamlit', 'LangChain', 'Ollama', 'ChromaDB', 'OpenRouter', 'PyMuPDF', 'SQLite']),
    repo: 'https://github.com/gitInfinity/FileChat',
    verified: true,
  }),
  'VoiceAI-Patient-Registration': Object.freeze({
    name: 'VoiceAI-Patient-Registration',
    description: 'Repository metadata is loaded from GitHub when available.',
    language: null,
    architectureSummary: 'A caller speaks with a Vapi assistant, which handles telephony, transcription, speech synthesis, interruptions, and tool selection. Authenticated tool calls reach FastAPI, where schemas validate the request and a patient service performs search, create, or update operations through SQLAlchemy. PostgreSQL stores deployed data, SQLite supports local development, and Alembic manages schema migrations.',
    technologies: Object.freeze(['Python 3.12', 'FastAPI', 'Pydantic', 'SQLAlchemy', 'Alembic', 'PostgreSQL', 'SQLite', 'Vapi', 'Railway', 'pytest']),
    repo: 'https://github.com/gitInfinity/VoiceAI-Patient-Registration',
    verified: true,
  }),
});

export function getProjectDetail(repoName) {
  return PROJECT_DETAILS[repoName] || null;
}

export function getAllProjectNames() {
  return Object.keys(PROJECT_DETAILS);
}
