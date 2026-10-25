import io
import base64
import pyotp
import qrcode


def generate_totp_secret():
    #makes a unique secret for an authenticator app
    return pyotp.random_base32()


def generate_totp_uri(email, secret):
    #makes the setup URI recognized by Google Authenticator
    return pyotp.TOTP(secret).provisioning_uri(
        name=email,
        issuer_name="MCD MakerSpace Lab"
    )


def generate_qr_code(uri):
    #return the setup QR code as a base64-encoded PNG
    image = qrcode.make(uri)

    buffer = io.BytesIO()
    image.save(buffer, format="PNG")

    return base64.b64encode(buffer.getvalue()).decode("utf-8")


def verify_totp_code(secret, code):
    #check a six-digit authenticator code
    if not isinstance(code, str) or not code.isdigit() or len(code) != 6:
        return False

    return pyotp.TOTP(secret).verify(code, valid_window=1)
