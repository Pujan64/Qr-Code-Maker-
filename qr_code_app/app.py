
from flask import Flask, render_template, request, send_file
import qrcode
import os
import uuid

app = Flask(__name__)

QR_FOLDER = "generated_qr"
os.makedirs(QR_FOLDER, exist_ok=True)

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/generate", methods=["POST"])
def generate_qr():
    data = request.form.get("data")
    box_size = int(request.form.get("box_size", 10))
    border = int(request.form.get("border", 4))
    fill_color = request.form.get("fill_color", "black")
    back_color = request.form.get("back_color", "white")

    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=box_size,
        border=border,
    )

    qr.add_data(data)
    qr.make(fit=True)

    img = qr.make_image(fill_color=fill_color, back_color=back_color)

    filename = f"{uuid.uuid4().hex}.png"
    filepath = os.path.join(QR_FOLDER, filename)
    img.save(filepath)

    return send_file(filepath, mimetype="image/png")

if __name__ == "__main__":
    app.run(port=3000, debug=True)
