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
  Nexus: Object.freeze({
    name: 'Nexus',
    description: 'Repository metadata is loaded from GitHub when available.',
    language: null,
    architectureSummary: 'Uploaded research papers are processed in a FastAPI background task: PyMuPDF extracts the text, which is split into overlapping chunks, embedded with BGE-M3, and stored in Qdrant with paper, page, and section metadata. SQLite holds papers, sessions, and drafts. The retrieval pipeline passes the most relevant chunks to an Ollama-hosted model for cited question answering, cross-paper insight reports, and section drafting. React provides the interface, and finished papers export to DOCX or PDF.',
    technologies: Object.freeze(['Python', 'FastAPI', 'React', 'Vite', 'Qdrant', 'BGE-M3', 'Ollama', 'SQLAlchemy', 'SQLite', 'PyMuPDF', 'Docker Compose']),
    repo: 'https://github.com/gitInfinity/Nexus',
    verified: true,
  }),
});

export function getProjectDetail(repoName) {
  return PROJECT_DETAILS[repoName] || null;
}

export function getAllProjectNames() {
  return Object.keys(PROJECT_DETAILS);
}
