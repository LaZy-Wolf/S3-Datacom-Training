import os

import pymysql
from fastapi import FastAPI, HTTPException
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, Field
from pymysql.constants import CLIENT

app = FastAPI(title="Student Marks API")


@app.get("/", include_in_schema=False)
def home():
    return RedirectResponse("/docs")


class Marks(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    courseName: str = Field(min_length=1, max_length=100)
    html: int = Field(ge=0, le=100)
    css: int = Field(ge=0, le=100)
    javascript: int = Field(ge=0, le=100)
    python: int = Field(ge=0, le=100)
    react: int = Field(ge=0, le=100)


class Student(Marks):
    sid: int = Field(gt=0, le=2147483647)


class StudentResult(Student):
    total: int
    avg: float
    grade: str
    result: str


def connect():
    return pymysql.connect(
        host=os.getenv("MYSQL_HOST", "127.0.0.1"),
        port=int(os.getenv("MYSQL_PORT", "3306")),
        user=os.getenv("MYSQL_USER", "root"),
        password=os.getenv("MYSQL_PASSWORD", ""),
        database=os.getenv("MYSQL_DATABASE", "fastapi_student_marks"),
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
        client_flag=CLIENT.FOUND_ROWS,
    )


def calculate_result(student):
    marks = [student["html"], student["css"], student["javascript"],
             student["python"], student["react"]]
    total = sum(marks)
    avg = total / len(marks)

    if avg >= 70:
        grade = "A"
    elif avg >= 60:
        grade = "B"
    elif avg >= 50:
        grade = "C"
    elif avg >= 40:
        grade = "D"
    else:
        grade = "F"

    student["total"] = total
    student["avg"] = avg
    student["grade"] = grade
    student["result"] = "PASS" if min(marks) > 35 else "Fail"
    return student


@app.post("/students/create")
def create_table():
    with connect() as db, db.cursor() as cursor:
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS students (
                sid INT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                courseName VARCHAR(100) NOT NULL,
                html TINYINT UNSIGNED NOT NULL,
                css TINYINT UNSIGNED NOT NULL,
                javascript TINYINT UNSIGNED NOT NULL,
                python TINYINT UNSIGNED NOT NULL,
                react TINYINT UNSIGNED NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        """)
        db.commit()
    return {"message": "Student marks table is ready"}


@app.post("/students", response_model=StudentResult, status_code=201)
def add_student(student: Student):
    values = student.model_dump()
    with connect() as db, db.cursor() as cursor:
        try:
            cursor.execute("""
                INSERT INTO students (sid, name, courseName, html, css, javascript, python, react)
                VALUES (%(sid)s, %(name)s, %(courseName)s, %(html)s, %(css)s,
                        %(javascript)s, %(python)s, %(react)s)
            """, values)
        except pymysql.err.IntegrityError as error:
            if error.args[0] == 1062:
                raise HTTPException(409, "Student ID already exists") from error
            raise
        db.commit()
    return calculate_result(values)


@app.get("/students", response_model=list[StudentResult])
def get_students():
    with connect() as db, db.cursor() as cursor:
        cursor.execute("SELECT * FROM students ORDER BY sid")
        students = cursor.fetchall()
    return [calculate_result(student) for student in students]


@app.get("/students/{sid}", response_model=StudentResult)
def get_student(sid: int):
    with connect() as db, db.cursor() as cursor:
        cursor.execute("SELECT * FROM students WHERE sid = %s", (sid,))
        student = cursor.fetchone()
    if student is None:
        raise HTTPException(404, "Student not found")
    return calculate_result(student)


@app.put("/students/{sid}", response_model=StudentResult)
def update_student(sid: int, marks: Marks):
    values = marks.model_dump()
    values["sid"] = sid
    with connect() as db, db.cursor() as cursor:
        cursor.execute("""
            UPDATE students
            SET name = %(name)s, courseName = %(courseName)s, html = %(html)s,
                css = %(css)s, javascript = %(javascript)s, python = %(python)s, react = %(react)s
            WHERE sid = %(sid)s
        """, values)
        if cursor.rowcount == 0:
            raise HTTPException(404, "Student not found")
        db.commit()
    return calculate_result(values)


@app.delete("/students/{sid}", status_code=204)
def delete_student(sid: int):
    with connect() as db, db.cursor() as cursor:
        cursor.execute("DELETE FROM students WHERE sid = %s", (sid,))
        if cursor.rowcount == 0:
            raise HTTPException(404, "Student not found")
        db.commit()
