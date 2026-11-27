import secrets
from werkzeug.security import generate_password_hash, check_password_hash

from database import connect


def create_broker(full_name, email, password):
    full_name = full_name.strip()
    email = email.strip().lower()

    if not full_name or not email:
        raise ValueError("الاسم والبريد الإلكتروني مطلوبان.")

    if len(password) < 8:
        raise ValueError("كلمة المرور لازم تكون 8 أحرف على الأقل.")

    broker_code = "HF-B" + secrets.token_hex(4).upper()
    password_hash = generate_password_hash(password)

    try:
        with connect() as db:
            cursor = db.execute(
                """
                INSERT INTO users (
                    broker_code, full_name, email, password_hash, role
                )
                VALUES (?, ?, ?, ?, 'broker')
                """,
                (broker_code, full_name, email, password_hash),
            )
            user_id = cursor.lastrowid
    except Exception as error:
        if "UNIQUE constraint failed" in str(error):
            raise ValueError("البريد الإلكتروني مسجل بالفعل.") from error
        raise

    return {
        "id": user_id,
        "broker_code": broker_code,
        "full_name": full_name,
        "email": email,
        "role": "broker",
    }


def login_user(email, password):
    email = email.strip().lower()

    with connect() as db:
        user = db.execute(
            """
            SELECT id, broker_code, full_name, email, password_hash, role
            FROM users
            WHERE email = ? AND is_active = 1
            """,
            (email,),
        ).fetchone()

    if not user or not check_password_hash(user["password_hash"], password):
        return None

    return {
        "id": user["id"],
        "broker_code": user["broker_code"],
        "full_name": user["full_name"],
        "email": user["email"],
        "role": user["role"],
    }

def create_hr(full_name, email, password):
    full_name = full_name.strip()
    email = email.strip().lower()
    if not full_name or not email:
        raise ValueError("Name and email are required.")
    if len(password) < 8:
        raise ValueError("Password must contain at least 8 characters.")

    password_hash = generate_password_hash(password)
    try:
        with connect() as db:
            cursor = db.execute(
                "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'hr')",
                (full_name, email, password_hash),
            )
            user_id = cursor.lastrowid
    except Exception as error:
        if "UNIQUE constraint failed" in str(error):
            raise ValueError("That email address is already registered.") from error
        raise

    return {"id": user_id, "full_name": full_name, "email": email, "role": "hr"}
