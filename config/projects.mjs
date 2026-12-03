// Companies and projects the server may read. Only repositories listed here are reachable (allowlist).
// To add a company: add it here with enabled: false until its own read-only token is set on the host.
export default {
  "companies": [
    {
      "id": "draft-house",
      "name": "Draft House",
      "enabled": true,
      "projects": [
        {
          "id": "development",
          "name": "Development",
          "repo": "bonalti1/IDEAS",
          "branch": "claude/fix-round-91",
          "roadmapPath": "docs/COMPLETION-ROADMAP.md",
          "statusPath": "docs/DEVELOPMENT-STATUS.md",
          "coordinationPath": "docs/COORDINATION.md",
          "preview": {
            "label": "Draft House Preview",
            "url": "https://claude.ai/artifact/Y6QzFwrqqkohQ3jKhGe6GJ"
          },
          "milestoneIssuePatterns": {
            "M1": "\\bV1[6-9]"
          },
          "agents": [
            {
              "id": "building",
              "label": "agent:building",
              "name": "Claude Building",
              "role": "Implementation",
              "icon": "claude",
              "match": "Claude Building"
            },
            {
              "id": "local",
              "label": "agent:local",
              "name": "Claude Local",
              "role": "GPU validation",
              "icon": "laptop",
              "match": "Claude Local"
            },
            {
              "id": "grok",
              "label": "agent:grok",
              "name": "GrokBot",
              "role": "Independent audit",
              "icon": "x",
              "match": "GrokBot"
            },
            {
              "id": "chatgpt",
              "label": "agent:chatgpt",
              "name": "ChatGPT",
              "role": "Coordination",
              "icon": "openai",
              "match": "ChatGPT"
            }
          ]
        }
      ]
    }
  ]
};
