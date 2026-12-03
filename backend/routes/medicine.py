
from flask import Blueprint, request, jsonify, current_app
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired

from database import get_db_connection

medicine_bp = Blueprint("medicine", __name__)


def get_logged_in_user():
    token = request.headers.get("Authorization", "")

    if not token.startswith("Bearer "):
        return None

    token = token.replace("Bearer ", "", 1)

    serializer = URLSafeTimedSerializer(current_app.config["SECRET_KEY"])

    try:
        data = serializer.loads(token, max_age=86400)
        return data.get("user_id")
    except (BadSignature, SignatureExpired):
        return None


# GET: View all medicines
@medicine_bp.route("/api/medicines", methods=["GET"])
def get_medicines():
    user_id = get_logged_in_user()

    if not user_id:
        return jsonify({"message": "Please login again"}), 401

    connection = get_db_connection()

    medicines = connection.execute(
        "SELECT * FROM medicines WHERE user_id = ? ORDER BY id DESC",
        (user_id,)
    ).fetchall()

    connection.close()

    return jsonify([dict(medicine) for medicine in medicines]), 200


# POST: Add a medicine
@medicine_bp.route("/api/medicines", methods=["POST"])
def add_medicine():
    user_id = get_logged_in_user()

    if not user_id:
        return jsonify({"message": "Please login again"}), 401

    data = request.get_json(silent=True) or {}

    medicine_name = data.get("medicine_name")
    category = data.get("category", "")
    expiry_date = data.get("expiry_date")

    if not medicine_name or not expiry_date:
        return jsonify({
            "message": "Medicine name and expiry date are required"
        }), 400

    try:
        quantity = int(data.get("quantity", 0))
        price = float(data.get("price", 0))

        if quantity < 0 or price < 0:
            raise ValueError

    except (ValueError, TypeError):
        return jsonify({
            "message": "Quantity and price must be valid non-negative numbers"
        }), 400

    connection = get_db_connection()

    connection.execute("""
        INSERT INTO medicines
        (user_id, medicine_name, category, quantity, price, expiry_date)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (user_id, medicine_name, category, quantity, price, expiry_date))

    connection.commit()
    connection.close()

    return jsonify({
        "message": "Medicine added successfully!"
    }), 201


# PUT: Update a medicine
@medicine_bp.route("/api/medicines/<int:medicine_id>", methods=["PUT"])
def update_medicine(medicine_id):
    user_id = get_logged_in_user()

    if not user_id:
        return jsonify({"message": "Please login again"}), 401

    data = request.get_json(silent=True) or {}

    medicine_name = data.get("medicine_name")
    category = data.get("category", "")
    expiry_date = data.get("expiry_date")

    if not medicine_name or not expiry_date:
        return jsonify({
            "message": "Medicine name and expiry date are required"
        }), 400

    try:
        quantity = int(data.get("quantity", 0))
        price = float(data.get("price", 0))

        if quantity < 0 or price < 0:
            raise ValueError

    except (ValueError, TypeError):
        return jsonify({
            "message": "Quantity and price must be valid non-negative numbers"
        }), 400

    connection = get_db_connection()

    result = connection.execute("""
        UPDATE medicines
        SET medicine_name = ?, category = ?, quantity = ?,
            price = ?, expiry_date = ?
        WHERE id = ? AND user_id = ?
    """, (
        medicine_name, category, quantity, price,
        expiry_date, medicine_id, user_id
    ))

    connection.commit()
    connection.close()

    if result.rowcount == 0:
        return jsonify({"message": "Medicine not found"}), 404

    return jsonify({"message": "Medicine updated successfully!"}), 200


# DELETE: Delete a medicine
@medicine_bp.route("/api/medicines/<int:medicine_id>", methods=["DELETE"])
def delete_medicine(medicine_id):
    user_id = get_logged_in_user()

    if not user_id:
        return jsonify({"message": "Please login again"}), 401

    connection = get_db_connection()

    result = connection.execute(
        "DELETE FROM medicines WHERE id = ? AND user_id = ?",
        (medicine_id, user_id)
    )

    connection.commit()
    connection.close()

    if result.rowcount == 0:
        return jsonify({"message": "Medicine not found"}), 404

    return jsonify({"message": "Medicine deleted successfully!"}), 200
