# Backend Tests

This folder contains a small script to test the add-task (create todo) flow including CORS preflight.

Prerequisites:
- Backend running locally on http://localhost:8000
- bash and curl available (WSL/terminal/Git Bash on Windows)

Run the test:

```bash
bash scripts/test_add_todo.sh
```

This script will:
- Send an OPTIONS preflight request to `/api/todos`
- POST a new todo and ensure it returns HTTP 201
- Fetch the list of todos and confirm the created item exists

If you prefer, you can run the single curl commands manually as described in the script.

Windows (PowerShell) users: there's a PowerShell version of the script at `scripts/test_add_todo.ps1`. Run it in PowerShell with:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\test_add_todo.ps1
```

This is helpful if `bash` is not available on your system.
