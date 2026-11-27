from flask import Blueprint, jsonify, request, session

from models import create_broker, login_user

from database import connect
import secrets
api = Blueprint("api", __name__, url_prefix="/api")


def get_request_data():
    return request.get_json(silent=True) or request.form


@api.post("/register")
def register():
    data = get_request_data()

    if not data.get("consent"):
        return jsonify(error="لازم الموافقة على الشروط أولًا."), 400

    try:
        user = create_broker(
            full_name=data.get("full_name", ""),
            email=data.get("email", ""),
            password=data.get("password", ""),
        )
    except ValueError as error:
        return jsonify(error=str(error)), 400

    session["user_id"] = user["id"]
    session["role"] = user["role"]

    return jsonify(user=user), 201


@api.post("/login")
def login():
    data = get_request_data()

    user = login_user(
        email=data.get("email", ""),
        password=data.get("password", ""),
    )

    if not user:
        return jsonify(error="البريد الإلكتروني أو كلمة المرور غير صحيحة."), 401

    session["user_id"] = user["id"]
    session["role"] = user["role"]

    return jsonify(user=user)


@api.get("/me")
def current_user():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify(error="سجّلي الدخول أولًا."), 401

    with connect() as db:
        user = db.execute(
            "SELECT id, broker_code, full_name, email, role FROM users WHERE id = ? AND is_active = 1",
            (user_id,),
        ).fetchone()

    if not user:
        session.clear()
        return jsonify(error="الحساب غير موجود أو غير مفعل."), 401

    return jsonify(user=dict(user))


@api.post("/logout")
def logout():
    session.clear()
    return jsonify(message="تم تسجيل الخروج.")


@api.get("/candidates")
def get_candidates():
    user_id = session.get("user_id")
    role = session.get("role")

    if not user_id:
        return jsonify(error="سجّلي الدخول أولًا."), 401

    with connect() as db:
        if role == "hr":
            rows = db.execute("""
                SELECT c.*, u.broker_code, u.email AS broker_email
                FROM candidates c
                JOIN users u ON u.id = c.broker_id
                ORDER BY c.created_at DESC
            """).fetchall()
        else:
            rows = db.execute("""
                SELECT c.*, u.broker_code, u.email AS broker_email
                FROM candidates c
                JOIN users u ON u.id = c.broker_id
                WHERE c.broker_id = ?
                ORDER BY c.created_at DESC
            """, (user_id,)).fetchall()

    return jsonify(candidates=[dict(row) for row in rows])


@api.post("/candidates")
def add_candidate():
    user_id = session.get("user_id")

    if not user_id or session.get("role") != "broker":
        return jsonify(error="دخول حساب الوسيط مطلوب."), 401

    data = request.get_json(silent=True) or {}
    name = str(data.get("full_name", "")).strip()
    phone = str(data.get("phone", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    job_title = str(data.get("job_title", "")).strip()

    if not name or not phone or not job_title:
        return jsonify(error="الاسم ورقم الهاتف والوظيفة مطلوبون."), 400

    if data.get("consent") is not True:
        return jsonify(error="لازم موافقة المرشح على مشاركة بياناته."), 400

    referral_code = "HF-C" + secrets.token_hex(4).upper()

    with connect() as db:
        db.execute("""
            INSERT INTO candidates (
                referral_code, broker_id, full_name, phone, email,
                job_title, commission, consent_confirmed
            )
            VALUES (?, ?, ?, ?, ?, ?, 1000, 1)
        """, (referral_code, user_id, name, phone, email, job_title))

    return jsonify(
        referral_code=referral_code,
        status="Submitted",
        message="تم إرسال الترشيح."
    ), 201

@api.patch("/candidates/<referral_code>/status")
def update_candidate_status(referral_code):
    if not session.get("user_id") or session.get("role") != "hr":
        return jsonify(error="HR login is required."), 403

    data = request.get_json(silent=True) or {}
    new_status = str(data.get("status", "")).strip()
    allowed_statuses = {
        "Submitted", "Screening", "English Assessment", "Interview",
        "Accepted", "Rejected", "Paid"
    }
    if new_status not in allowed_statuses:
        return jsonify(error="Invalid candidate status."), 400

    with connect() as db:
        candidate = db.execute(
            "SELECT id, status FROM candidates WHERE referral_code = ?",
            (referral_code,),
        ).fetchone()
        if not candidate:
            return jsonify(error="Candidate not found."), 404
        if new_status == "Paid" and candidate["status"] != "Accepted":
            return jsonify(error="Commission can be paid after acceptance."), 409

        is_paid = int(new_status == "Paid")
        db.execute(
            "UPDATE candidates SET status = ?, is_paid = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            (new_status, is_paid, candidate["id"]),
        )
        db.execute(
            "INSERT INTO status_history (candidate_id, changed_by, status) VALUES (?, ?, ?)",
            (candidate["id"], session["user_id"], new_status),
        )

    return jsonify(referral_code=referral_code, status=new_status, paid=bool(is_paid))
