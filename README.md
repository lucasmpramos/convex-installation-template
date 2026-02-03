# Convex Installation Template

Template Convex project to be deployed per workspace/installation.

Includes:
- Contacts, Messages, Projects, Tasks, Sessions tables
- Minimal queries/mutations used by the dashboard
- `health:ping` for reachability checks

Deploy (example):

```bash
npx convex deploy --url http://127.0.0.1:3210 --admin-key <ADMIN_KEY> --yes
```
