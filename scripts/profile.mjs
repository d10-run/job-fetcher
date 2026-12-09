// YOUR SKILL PROFILE – edit these lists to change what the agent looks for.

export const profile = {
  // Searches sent to the job API (one search per line)
  searches: [
    ".NET Technical Lead",
    "Senior .NET Developer",
    ".NET Core Python",
    "Generative AI Developer",
    "LangChain",
  ],

  // Cities to search in India (add "" to search all India; each extra city = more API calls)
  locations: ["Hyderabad", "Bangalore"],

  // Only jobs posted in the last N days
  maxDaysOld: 14,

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
