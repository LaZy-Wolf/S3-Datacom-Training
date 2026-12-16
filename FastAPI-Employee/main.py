import os
from datetime import date
from decimal import Decimal

import pymysql
from fastapi import FastAPI, HTTPException
from pwdlib import PasswordHash
from pydantic import BaseModel, Field, SecretStr

app = FastAPI(title="Employee FastAPI Application")
password_hasher = PasswordHash.recommended()
employee_columns = "eid, name, salary, designation, dob, doj, companyname, address, email"


class EmployeeDetails(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    salary: Decimal = Field(ge=0, max_digits=12, decimal_places=2)
    designation: str = Field(min_length=1, max_length=100)
    dob: date
    doj: date
    companyname: str = Field(min_length=1, max_length=100)
    address: str = Field(min_length=1, max_length=255)
    email: str = Field(min_length=1, max_length=255)


class Employee(EmployeeDetails):
    eid: int = Field(gt=0, le=2147483647)


class EmployeeUpdate(EmployeeDetails):
    password: SecretStr


class EmployeeInsert(EmployeeUpdate):
    eid: int = Field(gt=0, le=2147483647)


def connect():
    return pymysql.connect(
        host=os.getenv("MYSQL_HOST", "127.0.0.1"),
        port=int(os.getenv("MYSQL_PORT", "3306")),
        user=os.getenv("MYSQL_USER", "root"),
        password=os.getenv("MYSQL_PASSWORD", ""),
        database=os.getenv("MYSQL_DATABASE", "fastapi_employee"),
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
    )


def employee_values(employee):
    password = employee.password.get_secret_value()
    if not 1 <= len(password) <= 128:
        raise HTTPException(422, "Password must be 1 to 128 characters long")
    values = employee.model_dump(exclude={"password"})
    values["password"] = password_hasher.hash(password)
    return values


@app.post("/employees/create")
def create_table():
    with connect() as db, db.cursor() as cursor:
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS employees (
                eid INT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                salary DECIMAL(12, 2) NOT NULL,
                designation VARCHAR(100) NOT NULL,
                dob DATE NOT NULL,
                doj DATE NOT NULL,
                companyname VARCHAR(100) NOT NULL,
                address VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                password VARCHAR(255) NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        """)
        db.commit()
    return {"message": "Employee table is ready"}


@app.post("/employees", response_model=Employee, status_code=201)
def insert_employee(employee: EmployeeInsert):
    values = employee_values(employee)
    with connect() as db, db.cursor() as cursor:
        try:
            cursor.execute("""
                INSERT INTO employees
                    (eid, name, salary, designation, dob, doj, companyname, address, email, password)
                VALUES
                    (%(eid)s, %(name)s, %(salary)s, %(designation)s, %(dob)s, %(doj)s,
                     %(companyname)s, %(address)s, %(email)s, %(password)s)
            """, values)
        except pymysql.err.IntegrityError as error:
            if error.args[0] == 1062:
                raise HTTPException(409, "Employee ID already exists") from error
            raise
        cursor.execute(f"SELECT {employee_columns} FROM employees WHERE eid = %s", (employee.eid,))
        row = cursor.fetchone()
        db.commit()
    return row


@app.put("/employees/{eid}", response_model=Employee)
def update_employee(eid: int, employee: EmployeeUpdate):
    values = employee_values(employee)
    values["eid"] = eid
    with connect() as db, db.cursor() as cursor:
        cursor.execute("""
            UPDATE employees
            SET name = %(name)s, salary = %(salary)s, designation = %(designation)s,
                dob = %(dob)s, doj = %(doj)s, companyname = %(companyname)s,
                address = %(address)s, email = %(email)s, password = %(password)s
            WHERE eid = %(eid)s
        """, values)
        cursor.execute(f"SELECT {employee_columns} FROM employees WHERE eid = %s", (eid,))
        row = cursor.fetchone()
        if row is None:
            raise HTTPException(404, "Employee not found")
        db.commit()
    return row


@app.get("/employees/{eid}", response_model=Employee)
def get_employee(eid: int):
    with connect() as db, db.cursor() as cursor:
        cursor.execute(f"SELECT {employee_columns} FROM employees WHERE eid = %s", (eid,))
        row = cursor.fetchone()
    if row is None:
        raise HTTPException(404, "Employee not found")
    return row


@app.get("/employees", response_model=list[Employee])
def get_all_employees():
    with connect() as db, db.cursor() as cursor:
        cursor.execute(f"SELECT {employee_columns} FROM employees ORDER BY eid")
        return cursor.fetchall()
