# Student Marks FastAPI Application

## Run in VS Code

Open the `FastAPI-Student-Marks` folder in VS Code. Start MySQL Server and run this statement in MySQL Workbench or the MySQL command line.

```sql
CREATE DATABASE IF NOT EXISTS fastapi_student_marks CHARACTER SET utf8mb4;
```

Run these commands in the VS Code PowerShell terminal. Replace `root` if you use another MySQL account.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:MYSQL_USER = "root"
$env:MYSQL_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "MySQL password" -AsSecureString)).Password
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

The app connects to `127.0.0.1:3306`. Set `MYSQL_HOST`, `MYSQL_PORT`, or `MYSQL_DATABASE` in the terminal if your MySQL setup differs.

## Try it in Swagger

Open [Swagger UI](http://127.0.0.1:8000/docs). Run `POST /students/create` first to create the table.

| Operation | Method and path |
| --- | --- |
| Create table | `POST /students/create` |
| Add a student | `POST /students` |
| Get all students | `GET /students` |
| Get one student | `GET /students/{sid}` |
| Update a student | `PUT /students/{sid}` |
| Delete a student | `DELETE /students/{sid}` |

Use this sample body with `POST /students`.

```json
{
  "sid": 101,
  "name": "Asha Kumar",
  "courseName": "Full Stack",
  "html": 75,
  "css": 70,
  "javascript": 65,
  "python": 80,
  "react": 60
}
```

For `PUT /students/{sid}`, enter the ID in the path and send the name, course and all five marks in the body. Use whole marks from 0 to 100.

The sample returns a total of 350, an average of 70, grade A, and result `PASS`. Grades A, B, C, and D start at averages of 70, 60, 50, and 40. An average below 40 gives grade F. The result is `PASS` only when every subject mark is above 35. Otherwise it is `Fail`. The app reads the marks from MySQL and calculates these values when returning a student record.
