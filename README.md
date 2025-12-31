# Project: Aurora Todos (React + FastAPI)

## Running backend tests

There is a small automated test to verify the add-task flow (CORS preflight + create + list verification):

- Bash: `bash backend/scripts/test_add_todo.sh`
- PowerShell: `powershell -ExecutionPolicy Bypass -File backend/scripts/test_add_todo.ps1`

See `backend/TESTS.md` for more details and troubleshooting tips.
