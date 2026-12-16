# Employee FastAPI Application

## Run in VS Code

Open the `FastAPI-Employee` folder in VS Code. Start MySQL Server and run this in MySQL Workbench or the MySQL command line using an account with permission to create databases.

```sql
CREATE DATABASE IF NOT EXISTS fastapi_employee CHARACTER SET utf8mb4;
```

Open a PowerShell terminal in VS Code and run the following. Replace `root` if you use another MySQL user. The password prompt takes your MySQL account password.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:MYSQL_USER = "root"
$env:MYSQL_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "MySQL password" -AsSecureString)).Password
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

The app uses MySQL at `127.0.0.1:3306` with the `fastapi_employee` database. Set `MYSQL_HOST`, `MYSQL_PORT`, or `MYSQL_DATABASE` in the terminal if your setup differs. It connects using [PyMySQL](https://github.com/PyMySQL/PyMySQL).

## Try it in Swagger

Open [Swagger UI](http://127.0.0.1:8000/docs), expand `POST /employees/create`, then click **Try it out** and **Execute** to create the table. After that, try the other routes.

| Operation | Method and path |
| --- | --- |
| Create the employee table | `POST /employees/create` |
| Insert an employee | `POST /employees` |
| Update an employee | `PUT /employees/{eid}` |
| Get one employee | `GET /employees/{eid}` |
| Get all employees | `GET /employees` |

Paste this JSON into `POST /employees` to add a sample employee.

```json
{
  "eid": 101,
  "name": "Asha Kumar",
  "salary": "35000.00",
  "designation": "Developer",
  "dob": "2000-05-18",
  "doj": "2026-12-16",
  "companyname": "Example Company",
  "address": "12 Park Road",
  "email": "asha@example.com",
  "password": "example-password"
}
```

To update the sample employee, enter `101` in the `eid` path field and send the same JSON body with the `eid` property removed and the desired field values changed. The app stores employee passwords as Argon2 hashes and leaves them out of API responses.
