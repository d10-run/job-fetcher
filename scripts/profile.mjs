// YOUR SKILL PROFILE – edit these lists to change what the agent looks for.

export const profile = {
  // ---- FREE JOB SOURCES ----

  // 1. Groq web search (uses your one free Groq key) – each line = 1 search per day
  aiSearches: [
    ".NET Core Technical Lead jobs in Hyderabad posted in the last 7 days",
    "Senior .NET developer with GenAI or LangChain jobs in Bangalore posted in the last 7 days",
    "Generative AI engineer LangChain LangGraph Python jobs in India for 12+ years experience posted this week",
    "BFSI bank .NET Core lead developer jobs Hyderabad or Bangalore posted this week",
  ],

  // 2. Remotive (free, no key, nothing to set up) – remote jobs open to India / worldwide
  remotiveSearches: [".net", "langchain", "generative ai"],

  // 3. Company career pages (free, no key). Add companies you want to watch.
  //    Greenhouse: careers URL boards.greenhouse.io/<token>  → add "<token>"
  //    Lever:      careers URL jobs.lever.co/<token>         → add "<token>"
  greenhouseCompanies: [],
  leverCompanies: [],

  // Keep jobs whose location contains one of these (for remote / company sources)
  allowedLocations: ["india", "hyderabad", "bangalore", "bengaluru", "remote", "anywhere", "worldwide", "asia", "apac"],

  // Only jobs posted in the last N days
  maxDaysOld: 21,

  // Skill groups and points per match
  coreSkills: [".net", "c#", "asp.net", "web api", "sql server", "entity framework", "python", "fastapi", "microservices"],
  aiSkills: ["langchain", "langgraph", "rag", "llm", "generative ai", "genai", "gen ai", "agentic", "openai", "prompt engineering", "vector"],
  goodTitles: ["lead", "senior", "architect", "principal", "ai engineer", "genai", "generative ai", "manager"],
  goodLocations: ["hyderabad", "bangalore", "bengaluru", "remote"],
  domainBonus: ["bank", "bfsi", "fintech", "financial", "insurance", "compliance"],

  // Jobs containing these words are pushed to the bottom
  exclude: ["fresher", "internship", "trainee", "sales executive", "telecaller", "data entry", "0-1 years", "0-2 years"],

  // Your experience in years
  experienceYears: 14,

  // Short text the AI uses to judge fit
  summary:
    "Technical Lead with 14+ years in .NET Core, ASP.NET Web API, SQL Server and BFSI. " +
    "Hands-on agentic AI: Python, FastAPI, LangChain agents and prompt templates, LangGraph, RAG. " +
    "Targets: Technical Lead, Senior Developer, GenAI / AI Engineer roles in Hyderabad, Bangalore or remote.",
};
