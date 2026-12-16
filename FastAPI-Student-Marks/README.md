# Student Marks FastAPI App

This app saves student names, courses, and marks in MySQL. You can add a student, view one student or the whole list, change their marks, and delete a student. The app works out the total, average, grade, and pass or fail result for you.

## 1. Set up MySQL

You need Python, VS Code, and a running MySQL Server. Open the `FastAPI-Student-Marks` folder in VS Code. In MySQL Workbench or the MySQL command line, connect to your local server and run:

```sql
CREATE DATABASE IF NOT EXISTS fastapi_student_marks CHARACTER SET utf8mb4;
```

This makes an empty database for the app. You’ll create the students table from Swagger after starting the app.

## 2. Start the app in VS Code

In VS Code, choose **Terminal → New Terminal**. In the PowerShell terminal, run:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

The first command makes a separate Python environment for this folder. The second installs the packages the app uses.

In the same terminal, run:

```powershell
$env:MYSQL_USER = "root"
$env:MYSQL_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "MySQL password" -AsSecureString)).Password
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

Use your own MySQL username in place of `root` if it differs. Enter your MySQL password when the terminal asks for it. Leave the terminal running while you try the app. Press **Ctrl+C** when you want to stop it.

## 3. Try it in Swagger

Open [Swagger UI](http://127.0.0.1:8000/docs). Swagger lets you try the app from your browser. For each step, expand the route, click **Try it out**, fill in any fields, and click **Execute**.

1. **Create the table.** Run `POST /students/create` once. You should see `Student marks table is ready`.
2. **Add a student.** Open `POST /students` and paste the sample below into the request body. A successful request shows status `201`.
3. **View the student.** Open `GET /students/{sid}` and enter `101`. To see every student at once, use `GET /students`.
4. **Change the marks.** Open `PUT /students/{sid}`, enter `101` in the `sid` field, and paste the sample with the `"sid": 101,` line removed. Change the Python mark to `90` and run it. The new total should be `360` and the average should be `72`.
5. **Delete the sample student.** Open `DELETE /students/{sid}` and enter `101`. A successful delete shows status `204` with an empty response.

### Sample student

`sid` is the student’s unique ID. Enter whole numbers from 0 to 100 for the marks.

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

The sample gives a total of `350`, an average of `70`, grade `A`, and result `PASS`.

## How marks are worked out

The app adds the five marks for the total and divides by five for the average. It uses the average to choose a grade.

| Average | Grade |
| --- | --- |
| 70 or above | A |
| 60 to below 70 | B |
| 50 to below 60 | C |
| 40 to below 50 | D |
| Below 40 | F |

The result is `PASS` when every mark is above 35. A mark of exactly 35 gives `Fail`, even if the student has a high average.

## Where to look in the code

- `main.py` contains the routes, the MySQL queries, and the code that works out the results. Look for `calculate_result` to see how the grading works.
- `requirements.txt` lists FastAPI, Uvicorn, and PyMySQL. FastAPI handles requests, Uvicorn runs the app, and PyMySQL connects it to MySQL.

## If something goes wrong

| What you see | What to check |
| --- | --- |
| PowerShell can’t find `requirements.txt` | Open the `FastAPI-Student-Marks` folder in VS Code and start a new terminal there. |
| MySQL connection refused or access denied | Check that MySQL is running and that you entered the right username and password. The app uses `127.0.0.1:3306` by default. If needed, set `MYSQL_HOST` or `MYSQL_PORT` before starting Uvicorn. |
| The students table is missing | Run `POST /students/create` in Swagger. |
| Status `409` when adding a student | That ID is already in use. Use a different `sid` or update the existing student. |
| Status `404` when looking up a student | Check that you entered an ID that still exists. |
