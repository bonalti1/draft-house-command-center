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
          // Read by hand from the roadmap of 3 December 2026 (its header date, and the commit reviewed).
          // Weeks per milestone are its §8 week table; targets are §9, §10 and §4's calendar.
          // "single" for launch is §10's 55–65 working days at five a week. Dates are counted from "start".
          "schedule": {
            "start": "2026-12-03",
            "reviewedAt": "2026-12-03T15:47:28Z",
            "milestoneWeeks": { "M1": [1, 5], "M2": [1, 2], "M3": [1, 8], "M4": [2, 3], "M5": [3, 4], "M6": [1, 6], "M7": [4, 5], "M8": [1, 8] },
            "targets": [
              { "id": "blueprint", "label": "First new blueprint", "section": 9, "parallel": [4, 5], "single": [7, 8], "note": "Once you name the new house and give its inputs in week 1." },
              { "id": "launch", "label": "Launch: your team uses it", "section": 10, "parallel": [6, 6], "single": [11, 13], "note": "About 55–65 working days, plus the outside answers." },
              { "id": "all", "label": "Whole roadmap", "section": 4, "parallel": [6, 8], "single": [17, 22], "note": "About 80–100 working days. One stream: 4–5 months." }
            ]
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
